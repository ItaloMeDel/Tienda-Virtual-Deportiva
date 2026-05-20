import * as cartService from '../services/cartService.js';
import { AppError } from '../middlewares/errorHandler.js';

export const getCart = async (req, res, next) => {
  try {
    const cart = await cartService.getOrCreateCart(req.user.id);

    res.status(200).json({
      success: true,
      data: cart
    });
  } catch (error) {
    next(error);
  }
};

export const addItem = async (req, res, next) => {
  try {
    const { productId, quantity, size, color } = req.body;

    if (!productId || !quantity) {
      throw new AppError('productId y quantity son requeridos', 400);
    }

    const cartItem = await cartService.addToCart(
      req.user.id,
      productId,
      quantity,
      size,
      color
    );

    res.status(201).json({
      success: true,
      message: 'Producto añadido al carrito',
      data: cartItem
    });
  } catch (error) {
    next(error);
  }
};

export const removeItem = async (req, res, next) => {
  try {
    const result = await cartService.removeFromCart(req.params.itemId);

    res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    next(error);
  }
};

export const updateItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      throw new AppError('Quantity debe ser mayor a 0', 400);
    }

    const cartItem = await cartService.updateCartItem(req.params.itemId, quantity);

    res.status(200).json({
      success: true,
      message: 'Item actualizado',
      data: cartItem
    });
  } catch (error) {
    next(error);
  }
};

export const getTotal = async (req, res, next) => {
  try {
    const cart = await cartService.getOrCreateCart(req.user.id);
    const total = await cartService.getCartTotal(cart.id, req.query.coupon);

    res.status(200).json({
      success: true,
      data: total
    });
  } catch (error) {
    next(error);
  }
};
