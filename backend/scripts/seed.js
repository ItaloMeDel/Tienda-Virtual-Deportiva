import sequelize from '../config/database.js';
import { Category, Brand, Product, ProductImage } from '../models/index.js';

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✓ Conexión a DB exitosa');

    // Categorías
    const categories = await Category.bulkCreate([
      { name: 'Zapatos', slug: 'zapatos', description: 'Zapatos deportivos' },
      { name: 'Ropa', slug: 'ropa', description: 'Ropa deportiva' },
      { name: 'Accesorios', slug: 'accesorios', description: 'Accesorios deportivos' },
      { name: 'Equipamiento', slug: 'equipamiento', description: 'Equipamiento general' }
    ]);

    // Marcas
    const brands = await Brand.bulkCreate([
      { name: 'Nike', slug: 'nike' },
      { name: 'Adidas', slug: 'adidas' },
      { name: 'Puma', slug: 'puma' },
      { name: 'Under Armour', slug: 'under-armour' }
    ]);

    // Productos de ejemplo
    const products = await Product.bulkCreate([
      {
        name: 'Zapatilla Nike Air Max',
        slug: 'nike-air-max',
        description: 'Zapatilla deportiva de alto rendimiento',
        price: 129.99,
        discount: 10,
        categoryId: categories[0].id,
        brandId: brands[0].id,
        sku: 'NIKE-AIR-MAX-001',
        stock: 50,
        featured: true,
        mainImage: '/uploads/products/nike-air-max.jpg'
      },
      {
        name: 'Zapatilla Adidas Ultra Boost',
        slug: 'adidas-ultra-boost',
        description: 'Tecnología Ultra Boost para máximo confort',
        price: 139.99,
        discount: 5,
        categoryId: categories[0].id,
        brandId: brands[1].id,
        sku: 'ADIDAS-UB-001',
        stock: 40,
        featured: true,
        mainImage: '/uploads/products/adidas-ub.jpg'
      },
      {
        name: 'Remera Puma Sport',
        slug: 'puma-sport-shirt',
        description: 'Remera deportiva transpirable',
        price: 39.99,
        discount: 0,
        categoryId: categories[1].id,
        brandId: brands[2].id,
        sku: 'PUMA-SHIRT-001',
        stock: 100,
        featured: false,
        mainImage: '/uploads/products/puma-shirt.jpg'
      },
      {
        name: 'Mochila Under Armour',
        slug: 'under-armour-backpack',
        description: 'Mochila resistente para entrenamientos',
        price: 79.99,
        discount: 15,
        categoryId: categories[2].id,
        brandId: brands[3].id,
        sku: 'UA-BACKPACK-001',
        stock: 30,
        featured: true,
        mainImage: '/uploads/products/ua-backpack.jpg'
      }
    ]);

    console.log('✓ Datos iniciales cargados');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding BD:', error);
    process.exit(1);
  }
};

seed();
