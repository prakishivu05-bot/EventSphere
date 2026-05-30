import { User, Follower, Activity, Event, Feedback } from '../models/index.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

const parseInterests = (interests) => {
  if (!interests) return [];
  if (Array.isArray(interests)) return interests;
  try {
    const parsed = JSON.parse(interests);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fall through to comma-separated parsing.
  }
  return String(interests).split(',').map(item => item.trim()).filter(Boolean);
};

const serializeInterests = (interests) => {
  if (interests === undefined) return undefined;
  if (Array.isArray(interests)) return interests.join(', ');
  return interests;
};

// Follow a user (organizer or attendee)
export const followUser = asyncHandler(async (req, res) => {
  const followerId = req.user.id;
  const followingId = req.params.id;

  if (followerId === followingId) {
    return ApiResponse.error(res, 'You cannot follow yourself.', 400);
  }

  const targetUser = await User.findByPk(followingId);
  if (!targetUser) {
    return ApiResponse.error(res, 'Target user not found.', 404);
  }

  // Check if already following
  const existingFollow = await Follower.findOne({
    where: { followerId, organizerId: followingId }
  });

  if (existingFollow) {
    return ApiResponse.error(res, 'You are already following this user.', 400);
  }

  await Follower.create({
    followerId,
    organizerId: followingId
  });

  // Log activity
  const followerUser = await User.findByPk(followerId);
  const text = `${followerUser.name} followed ${targetUser.name}`;
  await Activity.create({
    userId: followerId,
    type: 'FOLLOW',
    text,
    targetUserId: followingId
  });

  return ApiResponse.success(res, `Successfully followed ${targetUser.name}.`, null, 200);
});

// Unfollow a user
export const unfollowUser = asyncHandler(async (req, res) => {
  const followerId = req.user.id;
  const followingId = req.params.id;

  const targetUser = await User.findByPk(followingId);
  if (!targetUser) {
    return ApiResponse.error(res, 'Target user not found.', 404);
  }

  const deleteCount = await Follower.destroy({
    where: { followerId, organizerId: followingId }
  });

  if (deleteCount === 0) {
    return ApiResponse.error(res, 'You are not following this user.', 400);
  }

  return ApiResponse.success(res, `Successfully unfollowed ${targetUser.name}.`, null, 200);
});

// Get followers list
export const getFollowers = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const targetUser = await User.findByPk(userId);
  if (!targetUser) {
    return ApiResponse.error(res, 'User not found.', 404);
  }

  const followers = await User.findAll({
    include: [{
      model: User,
      as: 'Following', // users followed by this user is 'Following', but followers of this user have targetUser as 'organizer_id'
      where: { id: userId },
      attributes: []
    }],
    attributes: ['id', 'name', 'email', 'avatarUrl', 'bio', 'role']
  });

  return ApiResponse.success(res, 'Followers retrieved successfully.', followers);
});

// Get following list
export const getFollowing = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const targetUser = await User.findByPk(userId);
  if (!targetUser) {
    return ApiResponse.error(res, 'User not found.', 404);
  }

  const following = await User.findAll({
    include: [{
      model: User,
      as: 'Followers',
      where: { id: userId },
      attributes: []
    }],
    attributes: ['id', 'name', 'email', 'avatarUrl', 'bio', 'role']
  });

  return ApiResponse.success(res, 'Following list retrieved successfully.', following);
});

// Get profile details (organizer or attendee)
export const getUserProfile = asyncHandler(async (req, res) => {
  const userId = req.params.id;
  const loggedInUserId = req.user.id;

  const profile = await User.findByPk(userId, {
    attributes: ['id', 'name', 'email', 'avatarUrl', 'bio', 'interests', 'bannerUrl', 'socialLinks', 'role']
  });

  if (!profile) {
    return ApiResponse.error(res, 'User profile not found.', 404);
  }

  const followersCount = await Follower.count({ where: { organizerId: userId } });
  const followingCount = await Follower.count({ where: { followerId: userId } });
  
  // Check if current user is following this profile
  const isFollowing = await Follower.findOne({
    where: { followerId: loggedInUserId, organizerId: userId }
  });

  let averageRating = 4.5; // default fallback

  // If organizer, calculate average ratings from feedbacks
  let upcomingEvents = [];
  let pastEvents = [];
  if (profile.role === 'ORGANIZER') {
    const organizerEvents = await Event.findAll({
      where: { organizerId: userId },
      attributes: ['id', 'title', 'date', 'description', 'ticketPrice', 'capacity', 'availableSeats', 'status']
    });

    if (organizerEvents.length > 0) {
      const eventIds = organizerEvents.map(e => e.id);
      const reviews = await Feedback.findAll({
        where: { eventId: eventIds },
        attributes: ['rating']
      });

      if (reviews.length > 0) {
        const sum = reviews.reduce((total, r) => total + r.rating, 0);
        averageRating = parseFloat((sum / reviews.length).toFixed(1));
      }
    }

    const now = new Date();
    const serializeEvent = (event) => ({
      id: event.id,
      title: event.title,
      date: event.date,
      description: event.description,
      ticketPrice: event.ticketPrice,
      capacity: event.capacity,
      availableSeats: event.availableSeats,
      status: event.status
    });
    upcomingEvents = organizerEvents.filter(event => new Date(event.date) >= now).map(serializeEvent);
    pastEvents = organizerEvents.filter(event => new Date(event.date) < now).map(serializeEvent);
  }

  const result = {
    ...profile.toJSON(),
    interests: parseInterests(profile.interests),
    followersCount,
    followingCount,
    isFollowing: !!isFollowing,
    rating: averageRating,
    upcomingEvents,
    pastEvents
  };

  return ApiResponse.success(res, 'Profile details retrieved successfully.', result);
});

// Get community activity feed
export const getActivityFeed = asyncHandler(async (req, res) => {
  const activities = await Activity.findAll({
    limit: 20,
    order: [['createdAt', 'DESC']],
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'avatarUrl']
    }]
  });

  // Map to frontend-expected format
  const formattedActivities = activities.map(act => {
    // Calculate simple relative time diff (mocked as simple string like "10m ago" or actual short text)
    const diffMs = new Date() - new Date(act.createdAt);
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    
    let timeStr = 'Just now';
    if (diffMins > 0 && diffMins < 60) {
      timeStr = `${diffMins}m ago`;
    } else if (diffHours > 0 && diffHours < 24) {
      timeStr = `${diffHours}h ago`;
    } else if (diffHours >= 24) {
      timeStr = `${Math.floor(diffHours / 24)}d ago`;
    }

    return {
      id: act.id,
      text: act.text,
      time: timeStr,
      user: act.user
    };
  });

  return ApiResponse.success(res, 'Activity feed retrieved successfully.', formattedActivities);
});

// Update Profile settings (for user dashboard settings tab)
export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { name, bio, interests, avatarUrl, bannerUrl, socialLinks } = req.body;

  const user = await User.findByPk(userId);
  if (!user) {
    return ApiResponse.error(res, 'User not found.', 404);
  }

  await user.update({
    name: name !== undefined ? name : user.name,
    bio: bio !== undefined ? bio : user.bio,
    interests: interests !== undefined ? serializeInterests(interests) : user.interests,
    avatarUrl: avatarUrl !== undefined ? avatarUrl : user.avatarUrl,
    bannerUrl: bannerUrl !== undefined ? bannerUrl : user.bannerUrl,
    socialLinks: socialLinks !== undefined ? socialLinks : user.socialLinks,
  });

  return ApiResponse.success(res, 'Profile updated successfully.', {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    interests: parseInterests(user.interests),
    bannerUrl: user.bannerUrl,
    socialLinks: user.socialLinks,
    role: user.role
  });
});
