import { Order, OrderItem, CartItem, Product, Payment } from '../models/index.js';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../middlewares/errorHandler.js';

const generateOrderNumber = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${timestamp}-${random}`;
};

export const createOrder = async (userId, orderData) => {
  const { cartId, shippingAddress, billingAddress, paymentMethod } = orderData;

  const cartItems = await CartItem.findAll({
    where: { cartId },
    include: [{ model: Product }]
  });

  if (cartItems.length === 0) {
    throw new AppError('El carrito está vacío', 400);
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const shipping = 10;
  const total = subtotal + tax + shipping;

  const order = await Order.create({
    userId,
    orderNumber: generateOrderNumber(),
    subtotal,
    tax,
    shipping,
    total,
    status: 'pending',
    shippingAddress,
    billingAddress,
    paymentMethod
  });

  const orderItems = cartItems.map(item => ({
    orderId: order.id,
    productId: item.productId,
    quantity: item.quantity,
    size: item.size,
    color: item.color,
    price: item.price,
    productName: item.Product.name
  }));

  await OrderItem.bulkCreate(orderItems);

  await Payment.create({
    orderId: order.id,
    userId,
    amount: total,
    status: 'pending'
  });

  return order;
};

export const getOrderById = async (orderId) => {
  const order = await Order.findByPk(orderId, {
    include: [{ model: OrderItem, include: [{ model: Product }] }]
  });

  if (!order) {
    throw new AppError('Orden no encontrada', 404);
  }

  return order;
};

export const getUserOrders = async (userId, page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  const { rows, count } = await Order.findAndCountAll({
    where: { userId },
    include: [{ model: OrderItem }],
    order: [['createdAt', 'DESC']],
    limit,
    offset
  });

  return {
    orders: rows,
    pagination: { total: count, page, limit, pages: Math.ceil(count / limit) }
  };
};

export const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findByPk(orderId);

  if (!order) {
    throw new AppError('Orden no encontrada', 404);
  }

  order.status = status;
  await order.save();

  return order;
};
