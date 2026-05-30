import sequelize from '../config/database.js';
import User from './user.model.js';
import Venue from './venue.model.js';
import Event from './event.model.js';
import Registration from './registration.model.js';
import Attendance from './attendance.model.js';
import Certificate from './certificate.model.js';
import Payment from './payment.model.js';
import Volunteer from './volunteer.model.js';
import Supplier from './supplier.model.js';
import EventSupplier from './event_supplier.model.js';
import Notification from './notification.model.js';
import Feedback from './feedback.model.js';
import RefreshToken from './refresh_token.model.js';
import Follower from './follower.model.js';
import ChatMessage from './chat_message.model.js';
import Activity from './activity.model.js';

// ========================================================
// DATABASE ASSOCIATIONS
// ========================================================

// 1. User Associations
User.hasMany(Event, { foreignKey: 'organizer_id', as: 'organizedEvents', onDelete: 'CASCADE' });
User.hasMany(Registration, { foreignKey: 'attendee_id', as: 'registrations', onDelete: 'CASCADE' });
User.hasMany(Volunteer, { foreignKey: 'user_id', as: 'volunteerRoles', onDelete: 'CASCADE' });
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications', onDelete: 'CASCADE' });
User.hasMany(Feedback, { foreignKey: 'attendee_id', as: 'feedbacks', onDelete: 'CASCADE' });
User.hasMany(RefreshToken, { foreignKey: 'user_id', as: 'refreshTokens', onDelete: 'CASCADE' });

// 1.2 Follower Associations
User.belongsToMany(User, { through: Follower, as: 'Followers', foreignKey: 'organizer_id', otherKey: 'follower_id' });
User.belongsToMany(User, { through: Follower, as: 'Following', foreignKey: 'follower_id', otherKey: 'organizer_id' });

// 1.5 RefreshToken Associations
RefreshToken.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// 2. Venue Associations
Venue.hasMany(Event, { foreignKey: 'venue_id', as: 'events', onDelete: 'SET NULL' });

// 3. Event Associations
Event.belongsTo(Venue, { foreignKey: 'venue_id', as: 'venue' });
Event.belongsTo(User, { foreignKey: 'organizer_id', as: 'organizer' });
Event.hasMany(Registration, { foreignKey: 'event_id', as: 'registrations', onDelete: 'CASCADE' });
Event.hasMany(Volunteer, { foreignKey: 'event_id', as: 'volunteers', onDelete: 'CASCADE' });
Event.hasMany(Feedback, { foreignKey: 'event_id', as: 'feedbacks', onDelete: 'CASCADE' });
Event.belongsToMany(Supplier, { through: EventSupplier, foreignKey: 'event_id', otherKey: 'supplier_id', as: 'suppliers' });

// 4. Registration Associations
Registration.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Registration.belongsTo(User, { foreignKey: 'attendee_id', as: 'attendee' });
Registration.hasOne(Attendance, { foreignKey: 'registration_id', as: 'attendance', onDelete: 'CASCADE' });
Registration.hasOne(Certificate, { foreignKey: 'registration_id', as: 'certificate', onDelete: 'CASCADE' });
Registration.hasOne(Payment, { foreignKey: 'registration_id', as: 'payment', onDelete: 'CASCADE' });

// 5. Attendance Associations
Attendance.belongsTo(Registration, { foreignKey: 'registration_id', as: 'registration' });

// 6. Certificate Associations
Certificate.belongsTo(Registration, { foreignKey: 'registration_id', as: 'registration' });

// 7. Payment Associations
Payment.belongsTo(Registration, { foreignKey: 'registration_id', as: 'registration' });

// 8. Volunteer Associations
Volunteer.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Volunteer.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });

// 9. Supplier Associations
Supplier.belongsToMany(Event, { through: EventSupplier, foreignKey: 'supplier_id', otherKey: 'event_id', as: 'events' });

// 10. Notification Associations
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// 11. Feedback Associations
Feedback.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
Feedback.belongsTo(User, { foreignKey: 'attendee_id', as: 'attendee' });

// 12. ChatMessage Associations
ChatMessage.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
ChatMessage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Event.hasMany(ChatMessage, { foreignKey: 'event_id', as: 'chatMessages', onDelete: 'CASCADE' });
User.hasMany(ChatMessage, { foreignKey: 'user_id', as: 'chatMessages', onDelete: 'CASCADE' });

// 13. Activity Associations
Activity.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Activity.belongsTo(User, { foreignKey: 'target_user_id', as: 'targetUser' });
Activity.belongsTo(Event, { foreignKey: 'event_id', as: 'event' });
User.hasMany(Activity, { foreignKey: 'user_id', as: 'activities', onDelete: 'CASCADE' });

const db = {
  sequelize,
  User,
  Venue,
  Event,
  Registration,
  Attendance,
  Certificate,
  Payment,
  Volunteer,
  Supplier,
  EventSupplier,
  Notification,
  Feedback,
  RefreshToken,
  Follower,
  ChatMessage,
  Activity,
};

export {
  sequelize,
  User,
  Venue,
  Event,
  Registration,
  Attendance,
  Certificate,
  Payment,
  Volunteer,
  Supplier,
  EventSupplier,
  Notification,
  Feedback,
  RefreshToken,
  Follower,
  ChatMessage,
  Activity,
};

export default db;
