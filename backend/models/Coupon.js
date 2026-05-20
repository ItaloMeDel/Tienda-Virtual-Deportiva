import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Coupon = sequelize.define('Coupon', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  code: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  discount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  discountType: {
    type: DataTypes.ENUM('fixed', 'percentage'),
    defaultValue: 'percentage'
  },
  minAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  maxUses: {
    type: DataTypes.INTEGER,
    defaultValue: null
  },
  currentUses: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  expiryDate: DataTypes.DATE,
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  tableName: 'coupons'
});

export default Coupon;
