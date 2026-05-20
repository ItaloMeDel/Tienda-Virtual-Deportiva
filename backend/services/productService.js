import { Product, ProductImage, Category, Brand, Review, User } from '../models/index.js';
import { Op } from 'sequelize';
import { AppError } from '../middlewares/errorHandler.js';

export const getAllProducts = async (filters = {}) => {
  const {
    page = 1,
    limit = 60,
    category,
    brand,
    minPrice,
    maxPrice,
    search,
    sort = '-createdAt'
  } = filters;

  const where = {};
  const offset = (page - 1) * limit;

  if (category) where.categoryId = category;
  if (brand) where.brandId = brand;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price[Op.gte] = minPrice;
    if (maxPrice) where.price[Op.lte] = maxPrice;
  }
  if (search) {
    where[Op.or] = [
      { name: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } }
    ];
  }

  const order = sort.startsWith('-') ? [[sort.substring(1), 'DESC']] : [[sort, 'ASC']];

  const { rows, count } = await Product.findAndCountAll({
    where,
    distinct: true,
    include: [
      { model: Category, attributes: ['id', 'name', 'slug'] },
      { model: Brand, attributes: ['id', 'name', 'slug'] },
      { model: ProductImage, attributes: ['imageUrl'] }
    ],
    order,
    limit,
    offset
  });

  return {
    products: rows,
    pagination: {
      total: count,
      page,
      limit,
      pages: Math.ceil(count / limit)
    }
  };
};

export const getProductById = async (id) => {
  const product = await Product.findByPk(id, {
    include: [
      { model: Category, attributes: ['id', 'name', 'slug'] },
      { model: Brand, attributes: ['id', 'name', 'slug'] },
      { model: ProductImage, order: [['order', 'ASC']] },
      { model: Review, include: [{ model: User, attributes: ['firstName', 'lastName'] }] }
    ]
  });

  if (!product) {
    throw new AppError('Producto no encontrado', 404);
  }

  await product.increment('views');

  return product;
};

export const createProduct = async (productData) => {
  const { images, ...data } = productData;

  const product = await Product.create(data);

  if (images && images.length > 0) {
    const imageRecords = images.map((img, index) => ({
      productId: product.id,
      imageUrl: img,
      order: index
    }));
    await ProductImage.bulkCreate(imageRecords);
  }

  return product;
};

export const updateProduct = async (id, productData) => {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new AppError('Producto no encontrado', 404);
  }

  const { images, ...data } = productData;

  await product.update(data);

  if (images) {
    await ProductImage.destroy({ where: { productId: id } });
    const imageRecords = images.map((img, index) => ({
      productId: id,
      imageUrl: img,
      order: index
    }));
    await ProductImage.bulkCreate(imageRecords);
  }

  return product;
};

export const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);

  if (!product) {
    throw new AppError('Producto no encontrado', 404);
  }

  await product.destroy();
  return { message: 'Producto eliminado' };
};
