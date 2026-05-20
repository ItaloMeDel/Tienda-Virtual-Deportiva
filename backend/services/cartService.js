import { Cart, CartItem, Product } from '../models/index.js';
import { AppError } from '../middlewares/errorHandler.js';

export const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({
    where: { userId, status: 'active' },
    include: [{ model: CartItem, include: [{ model: Product }] }]
  });

  if (!cart) {
    cart = await Cart.create({ userId, status: 'active' });
  }

  return cart;
};

export const addToCart = async (userId, productId, quantity, size, color) => {
  const product = await Product.findByPk(productId);

  if (!product) {
    throw new AppError('Producto no encontrado', 404);
  }

  if (product.stock < quantity) {
    throw new AppError('Stock insuficiente', 400);
  }

  let cart = await getOrCreateCart(userId);

  let cartItem = await CartItem.findOne({
    where: { cartId: cart.id, productId, size, color }
  });

  if (cartItem) {
    cartItem.quantity += quantity;
    await cartItem.save();
  } else {
    cartItem = await CartItem.create({
      cartId: cart.id,
      productId,
      quantity,
      size,
      color,
      price: product.price
    });
  }

  return cartItem;
};

export const removeFromCart = async (cartItemId) => {
  const cartItem = await CartItem.findByPk(cartItemId);

  if (!cartItem) {
    throw new AppError('Item del carrito no encontrado', 404);
  }

  await cartItem.destroy();

  return { message: 'Item eliminado del carrito' };
};

export const updateCartItem = async (cartItemId, quantity) => {
  const cartItem = await CartItem.findByPk(cartItemId);

  if (!cartItem) {
    throw new AppError('Item del carrito no encontrado', 404);
  }

  cartItem.quantity = quantity;
  await cartItem.save();

  return cartItem;
};

export const getCartTotal = async (cartId, couponCode = null) => {
  const cartItems = await CartItem.findAll({
    where: { cartId },
    include: [{ model: Product }]
  });

  let subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discount = 0;

  if (couponCode) {
    // Aplicar lógica de cupón aquí
  }

  const tax = subtotal * 0.1; // 10% tax
  const shipping = subtotal > 100 ? 0 : 10;
  const total = subtotal + tax + shipping - discount;

  return { subtotal, tax, shipping, discount, total };
};
