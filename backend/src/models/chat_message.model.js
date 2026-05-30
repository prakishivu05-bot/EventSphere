import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatMessage = sequelize.define('ChatMessage', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  eventId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'event_id',
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id',
  },
  text: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  isAnnouncement: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_announcement',
  },
  isPinned: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_pinned',
  },
}, {
  tableName: 'chat_messages',
  underscored: true,
});

export default ChatMessage;
