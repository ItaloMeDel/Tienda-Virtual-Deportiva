import fs from 'fs/promises';
import path from 'path';
import sequelize from '../config/database.js';
import { Product, Category, Brand, ProductImage, Faq } from '../models/index.js';

const uploadDir = path.resolve('uploads', 'products');

const slugify = (value) => value
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '');

const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const makeProductSvg = ({ name, brand, category, colors, variant = 0 }) => {
  const palette = colors.length ? colors : ['#0f172a', '#06b6d4', '#f8fafc'];
  const bg = ['#f8fafc', '#ecfeff', '#f1f5f9'][variant % 3];
  const primary = palette[variant % palette.length];
  const secondary = palette[(variant + 1) % palette.length] || '#0f172a';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="0 0 900 900" role="img" aria-label="${escapeXml(name)}">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="${bg}"/>
      <stop offset="1" stop-color="#dbeafe"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="24" stdDeviation="20" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="900" height="900" fill="url(#g)"/>
  <circle cx="710" cy="150" r="92" fill="${primary}" opacity="0.16"/>
  <circle cx="160" cy="740" r="120" fill="${secondary}" opacity="0.12"/>
  <g filter="url(#shadow)">
    <rect x="155" y="210" width="590" height="430" rx="34" fill="#ffffff"/>
    <path d="M230 515 C310 430 360 442 438 478 C535 523 626 512 690 456 L708 505 C655 578 554 604 445 558 C366 525 319 524 254 590 Z" fill="${primary}"/>
    <path d="M262 590 L710 590 L690 638 L220 638 Z" fill="#111827"/>
    <path d="M322 420 L410 320 L472 354 L382 462 Z" fill="${secondary}" opacity="0.9"/>
    <circle cx="555" cy="406" r="42" fill="#e2e8f0"/>
    <circle cx="555" cy="406" r="18" fill="${primary}"/>
  </g>
  <text x="450" y="90" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#0f172a">${escapeXml(brand)}</text>
  <text x="450" y="735" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="800" fill="#0f172a">${escapeXml(name)}</text>
  <text x="450" y="782" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#475569">${escapeXml(category)}</text>
</svg>`;
};

const ensureImageSet = async (product, data) => {
  await fs.mkdir(uploadDir, { recursive: true });
  const imageUrls = [];

  for (let index = 0; index < 3; index += 1) {
    const fileName = `${data.slug}-${index + 1}.svg`;
    const filePath = path.join(uploadDir, fileName);
    await fs.writeFile(filePath, makeProductSvg({
      name: data.name,
      brand: data.brand,
      category: data.category,
      colors: data.colorHex,
      variant: index
    }), 'utf8');
    imageUrls.push(`/uploads/products/${fileName}`);
  }

  await product.update({ mainImage: imageUrls[0] });
  await ProductImage.destroy({ where: { productId: product.id } });

  await ProductImage.bulkCreate(imageUrls.map((imageUrl, index) => ({
    productId: product.id,
    imageUrl,
    altText: `${data.name} imagen ${index + 1}`,
    order: index
  })));
};

const categorySeed = [
  { name: 'Zapatos', slug: 'zapatos', description: 'Zapatos deportivos para running, training y uso diario' },
  { name: 'Ropa', slug: 'ropa', description: 'Ropa deportiva para entrenamiento y competencia' },
  { name: 'Accesorios', slug: 'accesorios', description: 'Accesorios deportivos para completar tu equipo' },
  { name: 'Equipamiento', slug: 'equipamiento', description: 'Equipamiento general para gimnasio, cancha y piscina' }
];

const brandSeed = [
  { name: 'Nike', slug: 'nike' },
  { name: 'Adidas', slug: 'adidas' },
  { name: 'Puma', slug: 'puma' },
  { name: 'Under Armour', slug: 'under-armour' },
  { name: 'Reebok', slug: 'reebok' },
  { name: 'Asics', slug: 'asics' },
  { name: 'New Balance', slug: 'new-balance' },
  { name: 'Wilson', slug: 'wilson' },
  { name: 'Spalding', slug: 'spalding' },
  { name: 'Speedo', slug: 'speedo' }
];

const products = [
  ['Nike Air Zoom Pegasus 41', 'Zapatos', 'Nike', 129.9, 10, 46, ['39', '40', '41', '42', '43', '44'], ['Negro', 'Blanco', 'Azul'], ['#111827', '#f8fafc', '#2563eb'], true],
  ['Nike Metcon 9 Training', 'Zapatos', 'Nike', 139.9, 8, 32, ['40', '41', '42', '43', '44'], ['Gris', 'Naranja'], ['#64748b', '#f97316'], true],
  ['Nike Dri-FIT Trail Tee', 'Ropa', 'Nike', 44.9, 5, 90, ['S', 'M', 'L', 'XL'], ['Verde', 'Negro'], ['#16a34a', '#111827'], false],
  ['Nike Brasilia 9.5 Backpack', 'Accesorios', 'Nike', 59.9, 12, 38, ['Unica'], ['Negro', 'Azul'], ['#111827', '#2563eb'], true],
  ['Adidas Ultraboost Light', 'Zapatos', 'Adidas', 159.9, 15, 28, ['39', '40', '41', '42', '43'], ['Blanco', 'Negro'], ['#f8fafc', '#111827'], true],
  ['Adidas Predator Club FG', 'Zapatos', 'Adidas', 89.9, 10, 41, ['38', '39', '40', '41', '42', '43'], ['Rojo', 'Negro'], ['#dc2626', '#111827'], false],
  ['Adidas Essentials Hoodie', 'Ropa', 'Adidas', 64.9, 20, 64, ['S', 'M', 'L', 'XL', 'XXL'], ['Azul', 'Gris'], ['#1d4ed8', '#64748b'], true],
  ['Adidas Performance Socks 3 Pack', 'Accesorios', 'Adidas', 22.9, 0, 180, ['S', 'M', 'L'], ['Blanco', 'Negro'], ['#f8fafc', '#111827'], false],
  ['Puma Velocity Nitro 3', 'Zapatos', 'Puma', 119.9, 12, 36, ['39', '40', '41', '42', '43', '44'], ['Amarillo', 'Negro'], ['#facc15', '#111827'], true],
  ['Puma TeamFinal Jersey', 'Ropa', 'Puma', 39.9, 7, 74, ['S', 'M', 'L', 'XL'], ['Rojo', 'Blanco'], ['#dc2626', '#f8fafc'], false],
  ['Puma Training Leggings', 'Ropa', 'Puma', 54.9, 9, 58, ['XS', 'S', 'M', 'L'], ['Negro', 'Morado'], ['#111827', '#7c3aed'], false],
  ['Puma Challenger Duffel Bag', 'Accesorios', 'Puma', 49.9, 10, 27, ['Unica'], ['Negro', 'Verde'], ['#111827', '#16a34a'], false],
  ['Under Armour HOVR Sonic 6', 'Zapatos', 'Under Armour', 109.9, 8, 33, ['40', '41', '42', '43', '44'], ['Negro', 'Lima'], ['#111827', '#84cc16'], true],
  ['Under Armour Tech 2.0 Tee', 'Ropa', 'Under Armour', 34.9, 0, 120, ['S', 'M', 'L', 'XL'], ['Azul', 'Negro', 'Rojo'], ['#2563eb', '#111827', '#dc2626'], false],
  ['Under Armour Rival Fleece Pants', 'Ropa', 'Under Armour', 59.9, 14, 52, ['S', 'M', 'L', 'XL'], ['Gris', 'Negro'], ['#64748b', '#111827'], false],
  ['Under Armour Undeniable Gloves', 'Accesorios', 'Under Armour', 29.9, 5, 76, ['S', 'M', 'L'], ['Negro'], ['#111827'], false],
  ['Reebok Nano X4', 'Zapatos', 'Reebok', 134.9, 11, 25, ['39', '40', '41', '42', '43'], ['Blanco', 'Azul'], ['#f8fafc', '#2563eb'], true],
  ['Reebok Training Tank', 'Ropa', 'Reebok', 29.9, 6, 85, ['XS', 'S', 'M', 'L'], ['Rosa', 'Negro'], ['#ec4899', '#111827'], false],
  ['Reebok Resistance Bands Set', 'Equipamiento', 'Reebok', 24.9, 0, 96, ['Unica'], ['Multicolor'], ['#22c55e', '#f97316', '#2563eb'], false],
  ['Asics Gel Nimbus 26', 'Zapatos', 'Asics', 169.9, 10, 24, ['39', '40', '41', '42', '43'], ['Azul', 'Blanco'], ['#2563eb', '#f8fafc'], true],
  ['Asics Core Running Shorts', 'Ropa', 'Asics', 36.9, 5, 67, ['S', 'M', 'L', 'XL'], ['Negro', 'Verde'], ['#111827', '#16a34a'], false],
  ['New Balance Fresh Foam 1080', 'Zapatos', 'New Balance', 154.9, 13, 29, ['39', '40', '41', '42', '43', '44'], ['Gris', 'Azul'], ['#64748b', '#2563eb'], true],
  ['New Balance Athletics Jacket', 'Ropa', 'New Balance', 79.9, 16, 44, ['S', 'M', 'L', 'XL'], ['Azul Marino', 'Blanco'], ['#172554', '#f8fafc'], true],
  ['Wilson Pro Staff Tennis Racket', 'Equipamiento', 'Wilson', 149.9, 9, 18, ['Grip 2', 'Grip 3', 'Grip 4'], ['Negro', 'Rojo'], ['#111827', '#dc2626'], true],
  ['Wilson Championship Tennis Balls', 'Accesorios', 'Wilson', 12.9, 0, 150, ['Pack 3'], ['Amarillo'], ['#facc15'], false],
  ['Spalding TF-250 Basketball', 'Equipamiento', 'Spalding', 39.9, 7, 60, ['7', '6', '5'], ['Naranja'], ['#f97316'], false],
  ['Spalding NBA Portable Hoop', 'Equipamiento', 'Spalding', 249.9, 12, 10, ['Unica'], ['Negro', 'Transparente'], ['#111827', '#bae6fd'], true],
  ['Speedo Biofuse Swim Goggles', 'Accesorios', 'Speedo', 27.9, 5, 72, ['Unica'], ['Azul', 'Transparente'], ['#2563eb', '#e0f2fe'], false],
  ['Speedo Endurance Swim Jammer', 'Ropa', 'Speedo', 42.9, 8, 49, ['S', 'M', 'L', 'XL'], ['Negro', 'Azul'], ['#111827', '#2563eb'], false],
  ['Speedo Training Kickboard', 'Equipamiento', 'Speedo', 19.9, 0, 88, ['Unica'], ['Azul', 'Amarillo'], ['#2563eb', '#facc15'], false]
];

const faqSeed = [
  ['productos', 'Las tallas y colores son reales?', 'Cada producto muestra las tallas y colores disponibles registrados en la base de datos.'],
  ['stock', 'Como se consulta el stock?', 'El stock visible corresponde a las unidades disponibles registradas para cada producto.'],
  ['promociones', 'Los descuentos se aplican automaticamente?', 'Los productos con descuento muestran el precio rebajado en catalogo y detalle.']
];

const seedProducts = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    const categoryMap = {};
    for (const category of categorySeed) {
      const [record] = await Category.findOrCreate({
        where: { slug: category.slug },
        defaults: category
      });
      await record.update(category);
      categoryMap[category.name] = record;
    }

    const brandMap = {};
    for (const brand of brandSeed) {
      const [record] = await Brand.findOrCreate({
        where: { slug: brand.slug },
        defaults: brand
      });
      await record.update(brand);
      brandMap[brand.name] = record;
    }

    for (const [name, category, brand, price, discount, stock, sizes, colors, colorHex, featured] of products) {
      const slug = slugify(name);
      const data = {
        name,
        slug,
        description: `${name} de ${brand}, ideal para entrenamiento deportivo. Disponible en tallas ${sizes.join(', ')} y colores ${colors.join(', ')}.`,
        price,
        discount,
        categoryId: categoryMap[category].id,
        brandId: brandMap[brand].id,
        sku: slug.toUpperCase().replace(/-/g, '-').slice(0, 42),
        stock,
        sizes,
        colors,
        featured,
        rating: (4 + ((stock % 10) / 10)).toFixed(2),
        ratingCount: 12 + (stock % 47),
        brand,
        category,
        colorHex
      };
      const { brand: brandName, category: categoryName, colorHex: palette, ...productPayload } = data;

      const [product] = await Product.findOrCreate({
        where: { sku: productPayload.sku },
        defaults: productPayload
      });

      await product.update(productPayload);
      await ensureImageSet(product, data);
      console.log(`Producto listo: ${name}`);
    }

    for (const [topic, question, answer] of faqSeed) {
      const [faq] = await Faq.findOrCreate({
        where: { question },
        defaults: { topic, question, answer, active: true }
      });
      await faq.update({ topic, answer, active: true });
    }

    const count = await Product.count();
    console.log(`Catalogo actualizado. Productos en base de datos: ${count}`);
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error cargando productos:', error);
    await sequelize.close().catch(() => null);
    process.exit(1);
  }
};

seedProducts();
