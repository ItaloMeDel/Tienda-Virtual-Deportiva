import { QueryTypes } from 'sequelize';
import sequelize from '../config/database.js';
import { validateSafeSelect } from './sqlSafeValidator.js';

const STORE_POLICIES = [
  {
    topic: 'envios',
    answer: 'Realizamos envios segun la direccion registrada en la orden. El costo de envio se calcula durante el checkout.'
  },
  {
    topic: 'ordenes',
    answer: 'Puedes consultar tus ordenes iniciando sesion y revisando el historial de compras.'
  },
  {
    topic: 'pagos',
    answer: 'La tienda procesa pagos de forma segura. Nunca compartas datos sensibles por el chat.'
  },
  {
    topic: 'devoluciones',
    answer: 'Para cambios o devoluciones, conserva el comprobante y contacta a soporte con el numero de orden.'
  }
];

const intentPatterns = {
  products: /(producto|productos|zapat|camiseta|short|pantal|balon|guante|mochila|stock|precio|talla|color|marca|categoria|disponible|oferta)/i,
  categories: /(categoria|categorias|tipo|tipos)/i,
  brands: /(marca|marcas|nike|adidas|puma|under armour)/i,
  promotions: /(promocion|promociones|cupon|cupones|descuento|oferta)/i,
  orders: /(orden|ordenes|pedido|pedidos|envio|tracking|seguimiento)/i,
  policies: /(politica|devolucion|cambio|garantia|envio|pago|soporte|faq|pregunta frecuente|ayuda)/i
};

const normalize = (value) => String(value || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');

const extractCatalogTerms = (message) => {
  const normalized = normalize(message);
  const terms = [
    'nike', 'adidas', 'puma', 'under armour', 'reebok', 'asics', 'new balance',
    'wilson', 'spalding', 'speedo', 'zapatilla', 'zapatillas', 'zapatos',
    'ropa', 'camiseta', 'short', 'pantalon', 'hoodie', 'casaca', 'mochila',
    'medias', 'guantes', 'balon', 'basketball', 'tennis', 'natacion',
    'lentes', 'raqueta', 'mancuerna', 'equipamiento', 'accesorio',
    'negro', 'blanco', 'azul', 'rojo', 'gris', 'verde', 'amarillo',
    'xs', 'xl', 'xxl', '39', '40', '41', '42', '43', '44'
  ];

  const found = terms.filter((term) => normalized.includes(term));
  return found.slice(0, 6);
};

export const buildReadOnlyQueries = (message, userId = null) => {
  const terms = extractCatalogTerms(message);
  const productSearch = terms.length ? `%${terms[0]}%` : '%';
  const queries = [
    {
      source: 'catalog_summary',
      sql: `
        SELECT
          COUNT(*)::int AS product_count,
          COUNT(DISTINCT p."brandId")::int AS brand_count,
          COUNT(DISTINCT p."categoryId")::int AS category_count,
          COALESCE(SUM(p.stock), 0)::int AS total_stock,
          MIN(p.price)::numeric(10,2) AS min_price,
          MAX(p.price)::numeric(10,2) AS max_price
        FROM products p
        WHERE p."deletedAt" IS NULL
      `,
      replacements: {}
    },
    {
      source: 'featured_products',
      sql: `
        SELECT p.id, p.name, p.description, p.price, p.discount, p.stock, p.sizes, p.colors, p.sku,
               p."mainImage", c.name AS category, b.name AS brand
        FROM products p
        LEFT JOIN categories c ON c.id = p."categoryId"
        LEFT JOIN brands b ON b.id = p."brandId"
        WHERE p."deletedAt" IS NULL
        ORDER BY p."featured" DESC, p."updatedAt" DESC
        LIMIT 12
      `,
      replacements: {}
    }
  ];

  if (intentPatterns.products.test(message)) {
    queries.push({
      source: 'products',
      sql: `
        SELECT p.id, p.name, p.description, p.price, p.discount, p.stock, p.sizes, p.colors, p.sku,
               p."mainImage", c.name AS category, b.name AS brand
        FROM products p
        LEFT JOIN categories c ON c.id = p."categoryId"
        LEFT JOIN brands b ON b.id = p."brandId"
        WHERE p."deletedAt" IS NULL
          AND (
            p.name ILIKE :search OR p.description ILIKE :search OR
            c.name ILIKE :search OR b.name ILIKE :search OR p.sku ILIKE :search OR
            p.sizes::text ILIKE :search OR p.colors::text ILIKE :search
          )
        ORDER BY p."featured" DESC, p."updatedAt" DESC
        LIMIT 12
      `,
      replacements: { search: productSearch }
    });
  }

  if (intentPatterns.categories.test(message) || queries.length === 0) {
    queries.push({
      source: 'categories',
      sql: `
        SELECT c.id, c.name, c.description, COUNT(p.id)::int AS product_count
        FROM categories c
        LEFT JOIN products p ON p."categoryId" = c.id AND p."deletedAt" IS NULL
        WHERE c."deletedAt" IS NULL
        GROUP BY c.id, c.name, c.description
        ORDER BY c.name ASC
        LIMIT 12
      `,
      replacements: {}
    });
  }

  if (intentPatterns.brands.test(message)) {
    queries.push({
      source: 'brands',
      sql: `
        SELECT b.id, b.name, b.description, COUNT(p.id)::int AS product_count
        FROM brands b
        LEFT JOIN products p ON p."brandId" = b.id AND p."deletedAt" IS NULL
        WHERE :search = '%' OR b.name ILIKE :search OR b.description ILIKE :search
        GROUP BY b.id, b.name, b.description
        ORDER BY b.name ASC
        LIMIT 10
      `,
      replacements: { search: productSearch }
    });
  }

  if (intentPatterns.promotions.test(message)) {
    queries.push({
      source: 'promotions',
      sql: `
        SELECT code, discount, "discountType", "minAmount", "expiryDate", active
        FROM coupons
        WHERE active = true AND ("expiryDate" IS NULL OR "expiryDate" > NOW())
        ORDER BY "createdAt" DESC
        LIMIT 8
      `,
      replacements: {}
    });
  }

  if (intentPatterns.policies.test(message) || queries.length === 0) {
    queries.push({
      source: 'faqs',
      sql: `
        SELECT topic, question, answer
        FROM faqs
        WHERE active = true
          AND (:search = '%' OR topic ILIKE :search OR question ILIKE :search OR answer ILIKE :search)
        ORDER BY "updatedAt" DESC
        LIMIT 8
      `,
      replacements: { search: productSearch }
    });
  }

  if (intentPatterns.orders.test(message) && userId) {
    queries.push({
      source: 'orders',
      sql: `
        SELECT "orderNumber", status, total, "trackingNumber", "createdAt"
        FROM orders
        WHERE "userId" = :userId
        ORDER BY "createdAt" DESC
        LIMIT 5
      `,
      replacements: { userId }
    });
  }

  return queries.slice(0, 7);
};

export const executeReadOnlyQueries = async (queries) => {
  const results = [];

  for (const query of queries) {
    validateSafeSelect(query.sql);
    const rows = await sequelize.query(query.sql, {
      type: QueryTypes.SELECT,
      replacements: query.replacements,
      raw: true
    });
    results.push({
      source: query.source,
      rows: rows.slice(0, 10)
    });
  }

  return results;
};

export const getPolicyContext = (message) => {
  return STORE_POLICIES.filter((policy) => message.toLowerCase().includes(policy.topic));
};

const formatPrice = (value) => `$${Number(value || 0).toFixed(2)}`;

export const buildDatabaseFallbackAnswer = (dbContext, policyContext = []) => {
  const summary = dbContext.find((item) => item.source === 'catalog_summary')?.rows?.[0];
  const productRows = [
    ...(dbContext.find((item) => item.source === 'products')?.rows || []),
    ...(dbContext.find((item) => item.source === 'featured_products')?.rows || [])
  ];
  const uniqueProducts = Array.from(new Map(productRows.map((product) => [product.id, product])).values()).slice(0, 8);
  const categoryRows = dbContext.find((item) => item.source === 'categories')?.rows || [];
  const brandRows = dbContext.find((item) => item.source === 'brands')?.rows || [];
  const faqRows = dbContext.find((item) => item.source === 'faqs')?.rows || [];

  const parts = [];

  if (summary) {
    parts.push(`En la tienda hay ${summary.product_count} productos, ${summary.brand_count} marcas y ${summary.category_count} categorias. El stock total registrado es ${summary.total_stock} unidades, con precios entre ${formatPrice(summary.min_price)} y ${formatPrice(summary.max_price)}.`);
  }

  if (uniqueProducts.length) {
    const productText = uniqueProducts
      .map((product) => {
        const discount = Number(product.discount || 0);
        const finalPrice = Number(product.price) * (1 - discount / 100);
        const sizes = Array.isArray(product.sizes) ? product.sizes.join('/') : 'segun disponibilidad';
        const colors = Array.isArray(product.colors) ? product.colors.join('/') : 'segun disponibilidad';
        return `${product.name} (${product.brand}, ${product.category}): ${formatPrice(finalPrice)}, stock ${product.stock}, tallas ${sizes}, colores ${colors}`;
      })
      .join('; ');
    parts.push(`Productos relevantes: ${productText}.`);
  }

  if (categoryRows.length) {
    parts.push(`Categorias disponibles: ${categoryRows.map((category) => `${category.name} (${category.product_count})`).join(', ')}.`);
  }

  if (brandRows.length) {
    parts.push(`Marcas encontradas: ${brandRows.map((brand) => `${brand.name} (${brand.product_count})`).join(', ')}.`);
  }

  if (faqRows.length || policyContext.length) {
    const faqText = [
      ...faqRows.map((faq) => `${faq.question}: ${faq.answer}`),
      ...policyContext.map((policy) => policy.answer)
    ].slice(0, 4).join(' ');
    parts.push(faqText);
  }

  return parts.length
    ? parts.join(' ')
    : 'No encontre datos suficientes en la base de datos para esa consulta. Puedo ayudarte con productos, stock, precios, categorias, tallas, colores, marcas, promociones, pedidos y envios.';
};
