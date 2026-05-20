# 🏗️ Arquitectura del Proyecto

## MVC Architecture

```
Backend - Modelo Vista Controlador (MVC)

┌─────────────┐
│   Cliente   │ (Frontend React)
└──────┬──────┘
       │ HTTP/JSON
       ▼
┌─────────────────────────────────────┐
│         Express Server              │
│  ┌─────────────────────────────────┐│
│  │     Routes & Middlewares        ││
│  │  - auth.js                      ││
│  │  - productRoutes.js             ││
│  │  - cartRoutes.js                ││
│  └─────────────────────────────────┘│
└──────────┬──────────────────────────┘
           │
    ┌──────┼──────┐
    ▼      ▼      ▼
┌────────┬──────┬─────────┐
│Control │Model │Services │
│llers   │      │         │
├────────┼──────┼─────────┤
│- Auth  │Users │- Auth   │
│- Prods │Products│- Orders│
│- Cart  │Orders  │- Cart  │
│- Orders│Payments│- Payment│
└────────┴──────┴─────────┘
           │
           ▼
    ┌─────────────────┐
    │   PostgreSQL    │
    │   Database      │
    └─────────────────┘
```

## Capas de la Aplicación

### 1. **Presentación (Frontend)**
- React Components
- React Router (Navigation)
- Zustand (State Management)
- Axios (HTTP Client)

### 2. **API REST (Backend)**
- Express Routes
- Controllers
- Middlewares (Auth, Validation, Error)

### 3. **Lógica de Negocio (Services)**
- Auth Service
- Product Service
- Order Service
- Cart Service
- Payment Service

### 4. **Modelos (Database)**
- User
- Product
- Order
- Cart
- Payment
- Review
- Coupon
- Wishlist
- Address

### 5. **Persistencia (PostgreSQL)**
- Sequelize ORM
- Migrations & Seeds
- Índices & Constraints

## Flujo de Datos

### Compra de Producto

```
Usuario Click "Agregar Carrito"
    ↓
Frontend dispatches addToCart action
    ↓
LocalStorage update + Zustand state
    ↓
Navbar show cart count
    ↓
Usuario Click "Checkout"
    ↓
GET /api/cart (fetcha items)
    ↓
POST /api/orders (crea orden)
    ↓
Backend crea Order + OrderItems
    ↓
POST /api/payments (procesa pago)
    ↓
Stripe Integration
    ↓
Update Payment status
    ↓
Orden Confirmada ✓
```

### Autenticación

```
Usuario escribe credenciales
    ↓
POST /api/auth/login
    ↓
Backend validates contra BD
    ↓
Genera JWT Token
    ↓
Retorna token al frontend
    ↓
Frontend guarda en localStorage
    ↓
Frontend incluye token en Authorization header
    ↓
Cada request validado por middleware
    ↓
Usuario puede acceder recursos protegidos
```

## Patrones de Diseño

### 1. **MVC Pattern**
- Models: Definición de datos
- Controllers: Lógica de request/response
- Views: Presentación (React components)

### 2. **Service Layer Pattern**
- Separación de lógica de negocio
- Reutilización de código
- Fácil testing

### 3. **Repository Pattern** (vía Sequelize)
- Abstracción de base de datos
- Consistencia en acceso a datos

### 4. **Middleware Pattern**
- Authentication
- Error handling
- Validation

### 5. **Observer Pattern** (Zustand)
- State management
- Reactive updates

## Seguridad

### Frontend
```
┌─────────────────────────────────┐
│  HTTPS (en producción)          │
│  Token stored in localStorage   │
│  XSS protection (React)         │
│  CSRF token validation          │
└─────────────────────────────────┘
```

### Backend
```
┌─────────────────────────────────┐
│  JWT token verification         │
│  Password hashing (bcryptjs)    │
│  Rate limiting                  │
│  Helmet (HTTP headers)          │
│  CORS configuration             │
│  Input validation & sanitization│
│  SQL injection prevention       │
│  Environment variables          │
└─────────────────────────────────┘
```

## Performance Optimization

### Frontend
- Code splitting (React.lazy)
- Image optimization
- Caching estratégico
- Lazy loading componentes

### Backend
- Database indexes
- Query optimization
- Connection pooling
- Response compression
- Caching (Redis optional)

## Escalabilidad

### Horizontal Scaling
```
Load Balancer
    ├── Backend Instance 1
    ├── Backend Instance 2
    └── Backend Instance 3
         ↓
    PostgreSQL (shared)
```

### Caché
- Redis para sesiones
- Redis para datos frecuentes
- HTTP caching headers

## Monitoreo y Logging

### Backend Logs
```
Morgan: Request logging
Winston: Application logging
Sentry: Error tracking
```

### Metrics
- Response time
- Error rate
- Database queries
- Memory usage

## CI/CD Pipeline (Recomendado)

```
Git Push
    ↓
Tests (jest, mocha)
    ↓
Linting (eslint)
    ↓
Build
    ↓
Deploy to staging
    ↓
E2E tests
    ↓
Deploy to production
```

---

Esta arquitectura garantiza:
- ✅ Escalabilidad
- ✅ Mantenibilidad
- ✅ Seguridad
- ✅ Performance
- ✅ Testability
