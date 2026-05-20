import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Category = sequelize.define('Category', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  slug: {
    type: DataTypes.STRING,
    unique: true
  },
  description: DataTypes.TEXT,
  image: DataTypes.STRING,
  deletedAt: DataTypes.DATE
}, {
  timestamps: true,
  paranoid: true,
  tableName: 'categories'
});

export default Category;
