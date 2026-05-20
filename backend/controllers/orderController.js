import * as orderService from '../services/orderService.js';
import { AppError } from '../middlewares/errorHandler.js';

export const create = async (req, res, next) => {
  try {
    const { cartId, shippingAddress, billingAddress, paymentMethod } = req.body;

    if (!cartId || !shippingAddress) {
      throw new AppError('cartId y shippingAddress son requeridos', 400);
    }

    const order = await orderService.createOrder(req.user.id, {
      cartId,
      shippingAddress,
      billingAddress,
      paymentMethod
    });

    res.status(201).json({
      success: true,
      message: 'Orden creada',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const getById = async (req, res, next) => {
  try {
    const order = await orderService.getOrderById(req.params.id);

    res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await orderService.getUserOrders(req.user.id, page, limit);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status) {
      throw new AppError('status es requerido', 400);
    }

    const order = await orderService.updateOrderStatus(req.params.id, status);

    res.status(200).json({
      success: true,
      message: 'Estado actualizado',
      data: order
    });
  } catch (error) {
    next(error);
  }
};
