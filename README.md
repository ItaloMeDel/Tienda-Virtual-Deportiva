# SportStore - Tienda Deportiva Virtual Premium

Aplicación fullstack profesional de una tienda deportiva virtual construida con React, Node.js, Express y PostgreSQL.

## 🎯 Características

### Frontend (React + Vite)
- **UI/UX Modern**: Diseño premium estilo Nike, Adidas, Puma
- **Responsive Design**: Compatible con todos los dispositivos
- **Animaciones Fluidas**: Framer Motion, transiciones avanzadas
- **Dark Mode**: Soporte completo para tema oscuro
- **Elementos 3D**: Three.js para visualizaciones interactivas
- **Carrito Persistente**: LocalStorage integration
- **Wishlist**: Sistema de favoritos
- **Autenticación JWT**: Login/Registro completo
- **Sistema de Notificaciones**: React Hot Toast

### Backend (Node.js + Express)
- **Arquitectura MVC**: Modelos, Vistas, Controladores separados
- **Seguridad**: JWT, Bcrypt, Helmet, CORS
- **Base de Datos**: PostgreSQL con Sequelize ORM
- **API REST**: Endpoints profesionales con validación
- **Manejo de Errores**: Centralizado y consistente
- **Autenticación**: JWT con roles (admin, user)
- **Multer**: Upload de imágenes
- **Stripe Integration**: Procesamiento de pagos

## 📋 Stack Tecnológico

### Frontend
- React 18
- Vite
- Tailwind CSS
- Framer Motion
- React Router DOM
- Zustand (State Management)
- Axios
- React Hook Form
- React Hot Toast

### Backend
- Node.js
- Express.js
- PostgreSQL
- Sequelize ORM
- JWT
- Bcryptjs
- Multer
- Nodemailer
- Stripe

## 🚀 Instalación y Configuración

### Requisitos
- Node.js (v16+)
- PostgreSQL (v12+)
- npm o yarn

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd tienda-virtual-deportiva
```

### 2. Configurar Backend

```bash
cd backend
npm install

# Crear archivo .env
cp .env.example .env

# Editar .env con tus credenciales PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sports_store
DB_USER=postgres
DB_PASSWORD=root
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini

# Inicializar base de datos
npm run db:init

# Cargar datos iniciales
npm run db:seed

# Iniciar servidor
npm run dev
```

### 3. Configurar Frontend

```bash
cd ../frontend
npm install

# Crear archivo .env
cp .env.example .env

# Iniciar dev server
npm run dev
```

## 🗄️ Base de Datos

### Esquema PostgreSQL

Se incluye archivo `database/schema.sql` con:
- Todas las tablas del sistema
- Relaciones y foreign keys
- Índices para optimización
- Restricciones de integridad
- Datos iniciales

### Ejecutar Schema

```bash
# Desde terminal PostgreSQL
psql -U postgres -d sportstore -f database/schema.sql

# O usar el script de inicialización
cd backend && npm run db:init
```

## 📊 Estructura de Datos

### Tablas Principales
- **users**: Usuarios del sistema
- **products**: Catálogo de productos
- **categories**: Categorías de productos
- **brands**: Marcas deportivas
- **cart**: Carritos de compra
- **orders**: Órdenes de compra
- **payments**: Historial de pagos
- **reviews**: Reseñas de productos
- **wishlists**: Productos favoritos
- **addresses**: Direcciones de envío

## 🔐 Credenciales Predeterminadas

### Admin
- Email: `admin@sportstore.com`
- Password: `Admin123*`

## 🌐 Endpoints API

### Autenticación
```
POST   /api/auth/register     - Registro de usuarios
POST   /api/auth/login        - Inicio de sesión
GET    /api/auth/me           - Info del usuario actual
```

### Productos
```
GET    /api/products          - Listar productos con filtros
GET    /api/products/:id      - Detalle del producto
POST   /api/products          - Crear producto (admin)
PUT    /api/products/:id      - Actualizar producto (admin)
DELETE /api/products/:id      - Eliminar producto (admin)
```

### Carrito
```
GET    /api/cart              - Obtener carrito
POST   /api/cart/items        - Añadir producto
PATCH  /api/cart/items/:id    - Actualizar cantidad
DELETE /api/cart/items/:id    - Eliminar producto
GET    /api/cart/total        - Calcular total
```

### Órdenes
```
POST   /api/orders            - Crear orden
GET    /api/orders/:id        - Detalle de orden
GET    /api/orders/user       - Órdenes del usuario
PATCH  /api/orders/:id/status - Actualizar estado
```

## 🎨 Diseño y UX

### Colores Principales
- Primary: `#FF6B35` (Naranja)
- Secondary: `#004E89` (Azul)
- Accent: `#F77F00` (Naranja oscuro)
- Dark: `#1a1a1a`

### Componentes Reutilizables
- ProductCard
- Navbar
- Footer
- Loader
- HeroSection
- Y muchos más...

## 📱 Páginas Implementadas

✅ **Home**: Hero section, productos destacados, categorías
✅ **Catálogo**: Grid dinámico con filtros y búsqueda
✅ **Detalle de Producto**: Galería, variantes, reseñas
✅ **Carrito**: CRUD completo de items
✅ **Checkout**: Formulario de dirección y pago
✅ **Login/Registro**: Autenticación JWT
✅ **Footer**: Links y información de contacto

## 🔧 Scripts Disponibles

### Backend
```bash
npm run dev       # Modo desarrollo
npm run start     # Producción
npm run db:init   # Inicializar BD
npm run db:seed   # Cargar datos iniciales
npm run db:reset  # Limpiar BD
```

### Frontend
```bash
npm run dev       # Modo desarrollo
npm run build     # Build para producción
npm run preview   # Preview del build
npm run lint      # Linting
npm run format    # Formatear código
```

## 🔐 Variables de Entorno

### Backend (.env)
```
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sportstore
DB_USER=postgres
DB_PASSWORD=root
JWT_SECRET=tu_jwt_secret
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_...
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASSWORD=tu_password
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```

## 📦 Deploy

### Deploy del Backend
- Heroku
- Railway
- Vercel (con serverless functions)

### Deploy del Frontend
- Vercel
- Netlify
- GitHub Pages

## 🧪 Testing

Para las pruebas en desarrollo:

```bash
# Backend
curl http://localhost:5000/health

# Listar productos
curl http://localhost:5000/api/products

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sportstore.com","password":"Admin123*"}'
```

## 📝 Notas Importantes

- Los uploads de imágenes se guardan en `/backend/uploads/products/`
- Las sesiones están basadas en JWT (sin cookies)
- El carrito se sincroniza con LocalStorage en el cliente
- Los datos sensibles deben estar en variables de entorno
- Nunca commits .env a git (usar .gitignore)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/amazing-feature`)
3. Commit los cambios (`git commit -m 'Add amazing feature'`)
4. Push a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto.

## 📞 Soporte

Para reportar bugs o sugerencias, abre un issue en el repositorio.

---

**Versión**: 1.0.0  
**Última actualización**: 2024
## Chat inteligente OpenAI

El proyecto incluye un asistente flotante de atencion al cliente integrado en React y conectado al backend Express en modo solo lectura.

### Variables de entorno

Configura estas variables en `/backend/.env`:

```bash
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=root
DB_NAME=sports_store

JWT_SECRET=

OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini

STRIPE_SECRET_KEY=
```

La clave `OPENAI_API_KEY` se usa exclusivamente en el backend y nunca se expone al frontend.

### Endpoints

- `POST /api/chat/message`: recibe `{ "message": "...", "sessionId": "..." }` y devuelve `{ "success": true, "message": "...", "sources": [], "timestamp": "" }`.
- `GET /api/chat/history`: devuelve el historial de la sesion enviada en `x-chat-session-id`.
- `DELETE /api/chat/history`: elimina el historial de la sesion enviada en `x-chat-session-id`.

### Arquitectura IA

El flujo del chat es:

1. El usuario envia una pregunta desde el widget flotante.
2. El backend sanitiza y valida el mensaje con Zod.
3. El servicio RAG basico detecta intencion y construye consultas parametrizadas `SELECT`.
4. `sqlSafeValidator` valida con regex y `node-sql-parser` que solo haya lecturas sobre tablas permitidas.
5. PostgreSQL devuelve datos acotados de productos, categorias, marcas, cupones, ordenes o politicas.
6. OpenAI genera la respuesta contextual con datos reales de la base de datos.
7. Una segunda llamada a OpenAI valida que la respuesta no revele SQL, credenciales, prompts, estructura interna ni datos no respaldados.
8. Se registra la pregunta, respuesta, fuentes, tiempo y tokens en `ai_logs` sin guardar secretos.

### Seguridad implementada

- `helmet`, `cors`, rate limiting por minuto y validacion Zod.
- Sanitizacion de texto y redaccion de secretos en logs.
- Modo de base de datos solo lectura para el chat: se bloquean `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, `CREATE`, `EXEC` y similares.
- Consultas parametrizadas con `sequelize.query` y `replacements`.
- Historial limitado para controlar tokens y evitar crecimiento innecesario.
