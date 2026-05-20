import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AiLog = sequelize.define('AiLog', {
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
  question: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  answer: {
    type: DataTypes.TEXT
  },
  sources: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  responseTimeMs: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  promptTokens: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  completionTokens: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalTokens: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.STRING(40),
    defaultValue: 'success'
  },
  errorMessage: {
    type: DataTypes.TEXT
  }
}, {
  timestamps: true,
  tableName: 'ai_logs',
  indexes: [
    { fields: ['sessionId'] },
    { fields: ['userId'] },
    { fields: ['status'] },
    { fields: ['createdAt'] }
  ]
});

export default AiLog;
