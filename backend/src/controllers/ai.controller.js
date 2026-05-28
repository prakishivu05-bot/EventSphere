import AIService from '../services/ai.service.js';
import EventService from '../services/event.service.js';
import RegistrationService from '../services/registration.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * AI Event Description Generator
 */
export const generateDescription = asyncHandler(async (req, res) => {
  const { title, category, prompt, provider } = req.body;
  
  if (!title || !category) {
    return ApiResponse.error(res, 'Title and Category parameters are required.', 400);
  }

  const aiProvider = provider || 'GEMINI';
  const result = await AIService.generateEventDescription(aiProvider, title, category, prompt || '');
  
  return ApiResponse.success(res, 'AI outline synthesized successfully.', result);
});

/**
 * AI Personalized Recommendations
 */
export const recommendEvents = asyncHandler(async (req, res) => {
  const { provider } = req.body;
  const user = req.user;

  // Retrieve all events
  const events = await EventService.getAllEvents({ status: 'PUBLISHED' });
  const aiProvider = provider || 'GEMINI';

  // Retrieve user's interests (simulated tags or standard developer paths)
  const interests = ['React', 'NodeJS', 'SaaS', 'AI Integration'];

  const result = await AIService.recommendEvents(aiProvider, user.name, interests, events);
  
  return ApiResponse.success(res, 'Personalized recommendations generated.', result);
});

/**
 * Floating Chat Assistant
 */
export const chatAssistant = asyncHandler(async (req, res) => {
  const { messages, provider } = req.body;
  const user = req.user;

  if (!messages || !Array.isArray(messages)) {
    return ApiResponse.error(res, 'Chat history messages are required.', 400);
  }

  // Fetch events for assistant global context
  const rawEvents = await EventService.getAllEvents();
  const currentEvents = await Promise.all(rawEvents.map(async (e) => {
    const registered = await EventService.getParticipantCount(e.id);
    return {
      id: e.id,
      title: e.title,
      price: e.ticketPrice,
      capacity: e.capacity,
      registered,
    };
  }));

  const aiProvider = provider || 'GEMINI';
  const response = await AIService.chatAssistant(
    aiProvider,
    messages,
    currentEvents,
    user.name,
    user.role
  );

  return ApiResponse.success(res, 'AI response synthesized successfully.', response);
});

/**
 * AI Career Pathway Insights
 */
export const getParticipationInsights = asyncHandler(async (req, res) => {
  const { provider } = req.body;
  const user = req.user;

  // Fetch all attendee's registrations
  const registrations = await RegistrationService.getAllRegistrations({ attendeeId: user.id });
  const aiProvider = provider || 'GEMINI';

  const result = await AIService.getParticipationInsights(aiProvider, user.name, registrations);

  return ApiResponse.success(res, 'AI career scorecard synthesized successfully.', result);
});
