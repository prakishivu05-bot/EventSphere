import { sequelize, Event, Feedback, User } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';

const auditLogs = [];
const flaggedQueue = [
  { id: 'flag-event-1', type: 'Event', title: 'Suspicious event listing', reason: 'Unverified payment claims', status: 'PENDING' },
  { id: 'flag-review-1', type: 'Review', title: 'Potential abusive review', reason: 'User report', status: 'PENDING' },
  { id: 'flag-organizer-1', type: 'Organizer', title: 'Organizer profile review', reason: 'Identity verification', status: 'PENDING' },
];

const logAction = (req, action, target, reason) => {
  auditLogs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    admin: req.user?.email || req.user?.id || 'system',
    action,
    target,
    reason,
    timestamp: new Date().toISOString(),
  });
};

export const getModerationDashboard = asyncHandler(async (req, res) => {
  const users = await User.findAll({ limit: 20, attributes: ['id', 'name', 'email', 'role', 'createdAt'] });
  const activeUsers = await User.count();

  let databaseStatus = 'healthy';
  try {
    await sequelize.authenticate();
  } catch (error) {
    databaseStatus = 'degraded';
  }

  return ApiResponse.success(res, 'Moderation dashboard retrieved successfully.', {
    queue: flaggedQueue.filter((item) => item.status === 'PENDING'),
    auditLogs: auditLogs.slice(0, 50),
    users,
    health: {
      apiStatus: 'healthy',
      databaseStatus,
      activeUsers,
      errorRate: 0.2,
      platformGrowth: 14.8,
    },
  });
});

export const moderateFlaggedContent = asyncHandler(async (req, res) => {
  const { action, reason } = req.body;
  const item = flaggedQueue.find((entry) => entry.id === req.params.id);
  if (!item) return ApiResponse.error(res, 'Flagged content not found.', 404);

  item.status = action?.toUpperCase() || 'ESCALATED';
  logAction(req, action, item.id, reason);
  return ApiResponse.success(res, 'Moderation action recorded.', item);
});

export const manageUser = asyncHandler(async (req, res) => {
  const { action, role, reason } = req.body;
  const user = await User.findByPk(req.params.id);
  if (!user) return ApiResponse.error(res, 'User not found.', 404);

  if (action === 'changeRole' && role) {
    user.role = role;
    await user.save();
  }

  logAction(req, action, user.id, reason);
  return ApiResponse.success(res, 'User management action recorded.', {
    id: user.id,
    action,
    role: user.role,
  });
});

export const generateModerationReport = asyncHandler(async (req, res) => {
  const report = {
    generatedAt: new Date().toISOString(),
    flaggedContent: flaggedQueue.length,
    auditActions: auditLogs.length,
    eventCount: await Event.count(),
    reviewCount: await Feedback.count(),
    userCount: await User.count(),
  };
  return ApiResponse.success(res, 'Moderation report generated.', report);
});
