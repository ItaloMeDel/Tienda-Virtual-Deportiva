import sqlParser from 'node-sql-parser';

const { Parser } = sqlParser;
const parser = new Parser();
const blockedKeywords = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|EXEC|EXECUTE|MERGE|GRANT|REVOKE|CALL|COPY|VACUUM|ANALYZE|LOCK|COMMENT)\b/i;
const allowedTables = new Set([
  'products',
  'categories',
  'brands',
  'coupons',
  'orders',
  'order_items',
  'faqs'
]);

const collectFromTables = (node, tables = []) => {
  if (!node || typeof node !== 'object') return tables;
  if (Array.isArray(node)) {
    node.forEach((item) => collectFromTables(item, tables));
    return tables;
  }
  if (node.from) {
    node.from.forEach((item) => {
      if (item.table) tables.push(String(item.table).toLowerCase());
      if (item.expr) collectFromTables(item.expr, tables);
    });
  }
  if (node.with) collectFromTables(node.with, tables);
  return tables;
};

export const getReferencedTables = (sql) => {
  let ast;
  try {
    ast = parser.astify(String(sql || '').trim(), { database: 'Postgresql' });
  } catch (error) {
    return [];
  }

  return [...new Set(collectFromTables(ast).filter(Boolean))];
};

export const validateSafeSelect = (sql) => {
  const normalized = String(sql || '').trim();

  if (!/^select\b/i.test(normalized)) {
    throw new Error('Solo se permiten consultas SELECT.');
  }

  if (blockedKeywords.test(normalized) || normalized.includes(';')) {
    throw new Error('Consulta bloqueada por seguridad.');
  }

  let ast;
  try {
    ast = parser.astify(normalized, { database: 'Postgresql' });
  } catch (error) {
    throw new Error('Consulta SQL invalida.');
  }

  const statements = Array.isArray(ast) ? ast : [ast];
  if (statements.some((statement) => statement.type !== 'select')) {
    throw new Error('La consulta debe ser exclusivamente SELECT.');
  }

  const tables = collectFromTables(ast).filter(Boolean);
  if (!tables.length) {
    throw new Error('La consulta debe leer al menos una tabla permitida.');
  }

  const unsafeTable = tables.find((table) => !allowedTables.has(table));
  if (unsafeTable) {
    throw new Error('Tabla no permitida para el asistente.');
  }

  return true;
};
