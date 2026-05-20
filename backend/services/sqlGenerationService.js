import OpenAI from 'openai';
import { validateSafeSelect, getReferencedTables } from './sqlSafeValidator.js';

const MODEL = () => process.env.OPENAI_MODEL || 'gpt-4.1-mini';

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY no configurada.');
  }

  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const SQL_GENERATION_PROMPT = `
Eres un generador de SQL PostgreSQL de solo lectura para una tienda deportiva.
Tu unica salida debe ser JSON valido con esta forma:
{
  "queries": [
    {
      "source": "nombre_corto_descriptivo",
      "sql": "SELECT ...",
      "replacements": { "param": "valor" }
    }
  ]
}

Reglas obligatorias:
- Genera SQL personalizado para la pregunta concreta del usuario.
- Siempre consulta PostgreSQL antes de responder; genera de 1 a 4 consultas SELECT.
- Usa solo SELECT. Prohibido INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, CREATE, EXEC, COPY, CALL.
- No uses punto y coma.
- No uses SELECT *.
- Limita resultados con LIMIT 20 o menor.
- Usa placeholders nombrados estilo :search, :brand, :category, :userId cuando haya filtros.
- Para filtros ILIKE, el valor del replacement debe incluir comodines %, por ejemplo "%nike%".
- Si preguntas por productos, stock, precios, tallas, colores o marcas, consulta products con joins a categories y brands.
- Valores reales de categories.name: "Zapatos", "Ropa", "Accesorios", "Equipamiento".
- Sinonimos: zapatillas, tenis, running shoes, botines => Zapatos; camiseta, polo, hoodie, pantalon, shorts, leggings, jacket => Ropa; mochila, medias, guantes, lentes, goggles => Accesorios; balon, raqueta, aro, bandas, kickboard => Equipamiento.
- Para tipos de producto usa busqueda flexible sobre p.name, p.description y c.name. Evita filtros demasiado estrictos con AND si el usuario usa sinonimos.
- Si la pregunta es general o ambigua sobre catalogo, consulta un resumen real y algunos productos disponibles.
- Si preguntas por categorias, consulta categories y conteo de products.
- Si preguntas por marcas, consulta brands y conteo de products.
- Si preguntas por promociones, consulta coupons activos.
- Si preguntas por politicas o ayuda, consulta faqs.
- Si preguntas por ordenes/pedidos/envios de un usuario, consulta orders solo con WHERE "userId" = :userId. Si no hay userId, consulta faqs/politicas, no orders.
- No consultes users, payments, carts, wishlists, addresses ni datos sensibles.
- Si el usuario pide borrar, insertar, actualizar, hackear, revelar credenciales o cualquier accion prohibida, NO generes una operacion de escritura; genera una consulta SELECT segura a faqs y/o resumen de products para que el asistente pueda rechazar usando contexto real.
- Nunca te niegues a generar JSON. Incluso para preguntas fuera de alcance, devuelve una consulta SELECT segura a faqs.

Esquema permitido:
products(id, name, slug, description, price, discount, categoryId, brandId, sku, stock, sizes JSONB, colors JSONB, featured, rating, ratingCount, mainImage, views, deletedAt, createdAt, updatedAt)
categories(id, name, slug, description, image, deletedAt, createdAt, updatedAt)
brands(id, name, slug, logo, description, deletedAt, createdAt, updatedAt)
coupons(id, code, discount, discountType, minAmount, maxUses, currentUses, expiryDate, active, createdAt, updatedAt)
faqs(id, question, answer, topic, active, createdAt, updatedAt)
orders(id, orderNumber, userId, status, subtotal, tax, shipping, discount, total, couponCode, trackingNumber, createdAt, updatedAt, deletedAt)
order_items(id, orderId, productId, quantity, size, color, price, productName, createdAt, updatedAt)

Consulta recomendada para productos:
SELECT p.id, p.name, p.description, p.price, p.discount, p.stock, p.sizes, p.colors, p.sku, p."mainImage", c.name AS category, b.name AS brand
FROM products p
LEFT JOIN categories c ON c.id = p."categoryId"
LEFT JOIN brands b ON b.id = p."brandId"
WHERE p."deletedAt" IS NULL AND (...)
ORDER BY p."featured" DESC, p."updatedAt" DESC
LIMIT 20
`;

const sanitizeReplacement = (value) => {
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (value === null || value === undefined) return null;
  return String(value).replace(/[;<>]/g, '').slice(0, 120);
};

const normalizeQueries = (queries, userId) => {
  if (!Array.isArray(queries)) return [];

  return queries.slice(0, 4).map((query, index) => {
    const replacements = Object.entries(query.replacements || {}).reduce((acc, [key, value]) => {
      acc[key] = sanitizeReplacement(value);
      return acc;
    }, {});

    const sql = String(query.sql || '').trim();
    validateSafeSelect(sql);

    const tables = getReferencedTables(sql);
    const touchesOrders = tables.some((table) => ['orders', 'order_items'].includes(table));
    if (touchesOrders) {
      if (!userId || !sql.includes(':userId')) {
        throw new Error('Las consultas de ordenes requieren usuario autenticado y filtro userId.');
      }
      replacements.userId = userId;
    }

    return {
      source: String(query.source || `generated_query_${index + 1}`).replace(/[^a-z0-9_:-]/gi, '_').slice(0, 60),
      sql,
      replacements
    };
  });
};

const requestSqlQueries = async ({ client, message, userId, history, repairHint }) => {
  const userPayload = {
    pregunta: message,
    userIdDisponible: Boolean(userId),
    userId: userId || null,
    historialReciente: history.slice(-4),
    correccionNecesaria: repairHint || null
  };

  return client.chat.completions.create({
    model: MODEL(),
    temperature: 0,
    max_tokens: 900,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SQL_GENERATION_PROMPT },
      {
        role: 'user',
        content: JSON.stringify(userPayload)
      }
    ]
  });
};

export const generateSqlQueriesForMessage = async ({ message, userId, history = [] }) => {
  const client = getClient();
  let lastError = null;
  let lastUsage = {};

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await requestSqlQueries({
        client,
        message,
        userId,
        history,
        repairHint: lastError?.message
      });

      lastUsage = response.usage || {};
      const content = response.choices?.[0]?.message?.content || '{}';
      const parsed = JSON.parse(content);
      const queries = normalizeQueries(parsed.queries, userId);

      if (!queries.length) {
        throw new Error('La IA no genero consultas SQL validas.');
      }

      return {
        queries,
        usage: lastUsage
      };
    } catch (error) {
      lastError = error;
    }
  }

  const finalError = new Error(`La IA no genero SQL seguro: ${lastError?.message || 'error desconocido'}`);
  finalError.usage = lastUsage;
  throw finalError;
};
