import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const ChatHistory = sequelize.define('ChatHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  sessionId: {
    type: DataTypes.STRING(120),
    allowNull: false
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true
  },
  role: {
    type: DataTypes.ENUM('user', 'assistant'),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  sources: {
    type: DataTypes.JSONB,
    defaultValue: []
  }
}, {
  timestamps: true,
  tableName: 'chat_history',
  indexes: [
    { fields: ['sessionId'] },
    { fields: ['userId'] },
    { fields: ['createdAt'] }
  ]
});

export default ChatHistory;
