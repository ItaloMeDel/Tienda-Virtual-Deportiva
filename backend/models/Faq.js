import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Faq = sequelize.define('Faq', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  question: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  answer: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  topic: {
    type: DataTypes.STRING(80),
    allowNull: false
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  tableName: 'faqs',
  indexes: [
    { fields: ['topic'] },
    { fields: ['active'] }
  ]
});

export default Faq;
