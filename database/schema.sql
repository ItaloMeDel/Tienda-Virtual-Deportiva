-- Crear extensiones
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla: users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  verified BOOLEAN DEFAULT false,
  verificationToken VARCHAR(255),
  resetToken VARCHAR(255),
  resetTokenExpiry TIMESTAMP,
  profileImage VARCHAR(500),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- Tabla: categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE,
  description TEXT,
  image VARCHAR(500),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP,
  INDEX idx_slug (slug)
);

-- Tabla: brands
CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100),
  logo VARCHAR(500),
  description TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP,
  INDEX idx_slug (slug)
);

-- Tabla: products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(5, 2) DEFAULT 0,
  categoryId UUID NOT NULL,
  brandId UUID NOT NULL,
  sku VARCHAR(50) UNIQUE,
  stock INTEGER DEFAULT 0,
  sizes JSONB DEFAULT '[]'::jsonb,
  colors JSONB DEFAULT '[]'::jsonb,
  featured BOOLEAN DEFAULT false,
  rating DECIMAL(3, 2) DEFAULT 0,
  ratingCount INTEGER DEFAULT 0,
  mainImage VARCHAR(500),
  views INTEGER DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP,
  FOREIGN KEY (categoryId) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (brandId) REFERENCES brands(id) ON DELETE SET NULL,
  INDEX idx_categoryId (categoryId),
  INDEX idx_brandId (brandId),
  INDEX idx_slug (slug),
  INDEX idx_featured (featured)
);

-- Tabla: product_images
CREATE TABLE product_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  productId UUID NOT NULL,
  imageUrl VARCHAR(500) NOT NULL,
  altText VARCHAR(255),
  "order" INTEGER DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_productId (productId)
);

-- Tabla: carts
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  userId UUID NOT NULL,
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'abandoned')),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_status (status)
);

-- Tabla: cart_items
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cartId UUID NOT NULL,
  productId UUID NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  size VARCHAR(50),
  color VARCHAR(50),
  price DECIMAL(10, 2) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cartId) REFERENCES carts(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id),
  INDEX idx_cartId (cartId),
  INDEX idx_productId (productId)
);

-- Tabla: orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  orderNumber VARCHAR(50) UNIQUE,
  userId UUID NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal DECIMAL(10, 2) NOT NULL,
  tax DECIMAL(10, 2) DEFAULT 0,
  shipping DECIMAL(10, 2) DEFAULT 0,
  discount DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  couponCode VARCHAR(50),
  shippingAddress JSONB,
  billingAddress JSONB,
  paymentMethod VARCHAR(50),
  trackingNumber VARCHAR(100),
  notes TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_status (status),
  INDEX idx_orderNumber (orderNumber)
);

-- Tabla: order_items
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  orderId UUID NOT NULL,
  productId UUID NOT NULL,
  quantity INTEGER NOT NULL,
  size VARCHAR(50),
  color VARCHAR(50),
  price DECIMAL(10, 2) NOT NULL,
  productName VARCHAR(255),
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id),
  INDEX idx_orderId (orderId),
  INDEX idx_productId (productId)
);

-- Tabla: payments
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  orderId UUID NOT NULL,
  userId UUID NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  method VARCHAR(50) DEFAULT 'stripe' CHECK (method IN ('stripe', 'paypal', 'bank_transfer')),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  transactionId VARCHAR(255),
  stripePaymentIntentId VARCHAR(255),
  metadata JSONB,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id),
  INDEX idx_orderId (orderId),
  INDEX idx_status (status)
);

-- Tabla: reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  productId UUID NOT NULL,
  userId UUID NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title VARCHAR(255) NOT NULL,
  comment TEXT,
  helpful INTEGER DEFAULT 0,
  verified BOOLEAN DEFAULT false,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deletedAt TIMESTAMP,
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_productId (productId),
  INDEX idx_userId (userId)
);

-- Tabla: coupons
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(50) UNIQUE NOT NULL,
  discount DECIMAL(10, 2) NOT NULL,
  discountType VARCHAR(50) DEFAULT 'percentage' CHECK (discountType IN ('fixed', 'percentage')),
  minAmount DECIMAL(10, 2) DEFAULT 0,
  maxUses INTEGER,
  currentUses INTEGER DEFAULT 0,
  expiryDate TIMESTAMP,
  active BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_active (active)
);

-- Tabla: wishlists
CREATE TABLE wishlists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  userId UUID NOT NULL,
  productId UUID NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_userId (userId),
  INDEX idx_productId (productId),
  UNIQUE(userId, productId)
);

-- Tabla: addresses
CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  userId UUID NOT NULL,
  type VARCHAR(50) DEFAULT 'both' CHECK (type IN ('shipping', 'billing', 'both')),
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postalCode VARCHAR(20) NOT NULL,
  country VARCHAR(100) NOT NULL,
  isDefault BOOLEAN DEFAULT false,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId (userId)
);

-- Insertar datos iniciales
INSERT INTO categories (name, slug, description) VALUES
('Zapatos', 'zapatos', 'Zapatos deportivos de todas las marcas'),
('Ropa', 'ropa', 'Ropa deportiva para entrenamiento'),
('Accesorios', 'accesorios', 'Accesorios deportivos variados'),
('Equipamiento', 'equipamiento', 'Equipamiento general de entrenamiento');

INSERT INTO brands (name, slug, logo) VALUES
('Nike', 'nike', '/uploads/brands/nike.png'),
('Adidas', 'adidas', '/uploads/brands/adidas.png'),
('Puma', 'puma', '/uploads/brands/puma.png'),
('Under Armour', 'under-armour', '/uploads/brands/ua.png');

-- Tabla: chat_history
CREATE TABLE chat_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sessionId VARCHAR(120) NOT NULL,
  userId UUID,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
  message TEXT NOT NULL,
  sources JSONB DEFAULT '[]'::jsonb,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_chat_history_sessionId ON chat_history(sessionId);
CREATE INDEX idx_chat_history_userId ON chat_history(userId);
CREATE INDEX idx_chat_history_createdAt ON chat_history(createdAt);

-- Tabla: ai_logs
CREATE TABLE ai_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sessionId VARCHAR(120) NOT NULL,
  userId UUID,
  question TEXT NOT NULL,
  answer TEXT,
  sources JSONB DEFAULT '[]'::jsonb,
  responseTimeMs INTEGER DEFAULT 0,
  promptTokens INTEGER DEFAULT 0,
  completionTokens INTEGER DEFAULT 0,
  totalTokens INTEGER DEFAULT 0,
  status VARCHAR(40) DEFAULT 'success',
  errorMessage TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX idx_ai_logs_sessionId ON ai_logs(sessionId);
CREATE INDEX idx_ai_logs_userId ON ai_logs(userId);
CREATE INDEX idx_ai_logs_status ON ai_logs(status);
CREATE INDEX idx_ai_logs_createdAt ON ai_logs(createdAt);

-- Tabla: faqs
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  topic VARCHAR(80) NOT NULL,
  active BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_faqs_topic ON faqs(topic);
CREATE INDEX idx_faqs_active ON faqs(active);

INSERT INTO faqs (topic, question, answer) VALUES
('envios', 'Como funcionan los envios?', 'El costo de envio se calcula durante el checkout segun la direccion registrada.'),
('pagos', 'Que medios de pago acepta la tienda?', 'La tienda procesa pagos de forma segura durante el checkout. No compartas datos sensibles por chat.'),
('devoluciones', 'Puedo cambiar o devolver un producto?', 'Para cambios o devoluciones, conserva el comprobante y contacta a soporte con el numero de orden.'),
('ordenes', 'Como consulto mi pedido?', 'Inicia sesion y revisa tu historial de compras para ver el estado de tus ordenes.');
