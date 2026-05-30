import { ChatMessage, User, Event, Registration } from '../models/index.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// In-memory typing tracker (since websocket isn't strictly required, we use short polling typing indicators)
const typingRegistry = new Map(); // eventId -> Map(userId -> { name, timestamp })

export const getActiveTypingUsers = (eventId) => {
  const eventMap = typingRegistry.get(eventId);
  if (!eventMap) return [];
  const now = Date.now();
  const active = [];
  for (const [userId, data] of eventMap.entries()) {
    if (now - data.timestamp < 3500) {
      active.push(data.name);
    } else {
      eventMap.delete(userId);
    }
  }
  return active;
};

export const updateTypingIndicator = (eventId, userId, name, isTyping) => {
  if (!typingRegistry.has(eventId)) {
    typingRegistry.set(eventId, new Map());
  }
  const eventMap = typingRegistry.get(eventId);
  if (isTyping) {
    eventMap.set(userId, { name, timestamp: Date.now() });
  } else {
    eventMap.delete(userId);
  }
};

// Retrieve event chat logs
export const getChatHistory = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;

  const event = await Event.findByPk(eventId);
  if (!event) {
    return ApiResponse.error(res, 'Event not found.', 404);
  }

  // Authorize: user must be admin, organizer, or registered attendee
  const isRegistered = await Registration.findOne({
    where: { eventId, attendeeId: userId, status: 'CONFIRMED' }
  });

  const isOrganizer = event.organizerId === userId;
  const isAdmin = req.user.role === 'ADMIN';

  if (!isRegistered && !isOrganizer && !isAdmin) {
    return ApiResponse.error(res, 'You must acquire a ticket to access this event space channel.', 403);
  }

  // Get messages
  const messages = await ChatMessage.findAll({
    where: { eventId },
    order: [['createdAt', 'ASC']],
    limit: 100,
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'avatarUrl', 'role']
    }]
  });

  const pinned = await ChatMessage.findAll({
    where: { eventId, isPinned: true },
    order: [['createdAt', 'DESC']],
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'avatarUrl', 'role']
    }]
  });

  const typing = getActiveTypingUsers(eventId);

  const formattedMessages = messages.map(msg => ({
    id: msg.id,
    sender: msg.user.name,
    senderId: msg.user.id,
    avatar: msg.user.avatarUrl || msg.user.name.slice(0, 2).toUpperCase(),
    text: msg.text,
    time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isMe: msg.userId === userId,
    isAnnouncement: msg.isAnnouncement,
    isPinned: msg.isPinned,
    role: msg.user.role
  }));

  const formattedPinned = pinned.map(msg => ({
    id: msg.id,
    sender: msg.user.name,
    avatar: msg.user.avatarUrl || msg.user.name.slice(0, 2).toUpperCase(),
    text: msg.text,
    isAnnouncement: msg.isAnnouncement
  }));

  return ApiResponse.success(res, 'Chat logs retrieved successfully.', {
    messages: formattedMessages,
    pinned: formattedPinned,
    typing
  });
});

// Post a chat message
export const sendChatMessage = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;
  const { text, isAnnouncement } = req.body;

  if (!text || !text.trim()) {
    return ApiResponse.error(res, 'Message text cannot be empty.', 400);
  }

  const event = await Event.findByPk(eventId);
  if (!event) {
    return ApiResponse.error(res, 'Event not found.', 404);
  }

  // Authorize: user must be admin, organizer, or registered attendee
  const isRegistered = await Registration.findOne({
    where: { eventId, attendeeId: userId, status: 'CONFIRMED' }
  });

  const isOrganizer = event.organizerId === userId;
  const isAdmin = req.user.role === 'ADMIN';

  if (!isRegistered && !isOrganizer && !isAdmin) {
    return ApiResponse.error(res, 'You must be registered to send messages.', 403);
  }

  // Announcement verification
  let isAnn = false;
  if (isAnnouncement) {
    if (!isOrganizer && !isAdmin) {
      return ApiResponse.error(res, 'Only the host or admin can broadcast announcements.', 403);
    }
    isAnn = true;
  }

  const newMessage = await ChatMessage.create({
    eventId,
    userId,
    text,
    isAnnouncement: isAnn
  });

  // Load user data for return value
  const user = await User.findByPk(userId);

  // Clear typing status once sent
  updateTypingIndicator(eventId, userId, user.name, false);

  const formattedMessage = {
    id: newMessage.id,
    sender: user.name,
    senderId: user.id,
    avatar: user.avatarUrl || user.name.slice(0, 2).toUpperCase(),
    text: newMessage.text,
    time: new Date(newMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isMe: true,
    isAnnouncement: newMessage.isAnnouncement,
    isPinned: newMessage.isPinned,
    role: user.role
  };

  return ApiResponse.success(res, 'Message sent successfully.', formattedMessage, 201);
});

// Update typing indicator
export const sendTypingStatus = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const userId = req.user.id;
  const { isTyping } = req.body;

  const user = await User.findByPk(userId);
  if (!user) {
    return ApiResponse.error(res, 'User not found.', 404);
  }

  updateTypingIndicator(eventId, userId, user.name, !!isTyping);
  return ApiResponse.success(res, 'Typing heartbeat processed.', { typing: getActiveTypingUsers(eventId) });
});

// Pin or unpin a message
export const toggleMessagePin = asyncHandler(async (req, res) => {
  const { eventId, messageId } = req.params;
  const userId = req.user.id;

  const event = await Event.findByPk(eventId);
  if (!event) {
    return ApiResponse.error(res, 'Event not found.', 404);
  }

  const isOrganizer = event.organizerId === userId;
  const isAdmin = req.user.role === 'ADMIN';

  if (!isOrganizer && !isAdmin) {
    return ApiResponse.error(res, 'Only the host or admin can pin messages.', 403);
  }

  const message = await ChatMessage.findOne({
    where: { id: messageId, eventId }
  });

  if (!message) {
    return ApiResponse.error(res, 'Message not found in this chat room.', 404);
  }

  await message.update({
    isPinned: !message.isPinned
  });

  return ApiResponse.success(res, `Message successfully ${message.isPinned ? 'pinned' : 'unpinned'}.`, {
    messageId: message.id,
    isPinned: message.isPinned
  });
});
