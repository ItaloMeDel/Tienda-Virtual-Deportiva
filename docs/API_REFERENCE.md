# 📚 API Reference

## Base URL
```
http://localhost:5000/api
```

## Headers Requeridos
```
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>  (para endpoints protegidos)
```

---

## 🔐 Autenticación

### Register
```
POST /auth/register
Content-Type: application/json

{
  "firstName": "Juan",
  "lastName": "Pérez",
  "email": "juan@example.com",
  "password": "Password123"
}

Response 201:
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "juan@example.com",
      "firstName": "Juan",
      "lastName": "Pérez",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "admin@sportstore.com",
  "password": "Admin123*"
}

Response 200:
{
  "success": true,
  "data": {
    "user": {...},
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### Get Current User
```
GET /auth/me
Authorization: Bearer <TOKEN>

Response 200:
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "Juan",
    "role": "user"
  }
}
```

---

## 📦 Productos

### List Products
```
GET /products
GET /products?page=1&limit=12
GET /products?search=nike
GET /products?minPrice=50&maxPrice=200
GET /products?category=zapatillas
GET /products?brand=nike
GET /products?sort=-price
GET /products?sort=rating

Response 200:
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "uuid",
        "name": "Nike Air Max",
        "price": 129.99,
        "discount": 10,
        "stock": 50,
        "rating": 4.5,
        "featured": true,
        "Category": { "name": "Zapatos" },
        "Brand": { "name": "Nike" },
        "ProductImages": [...]
      }
    ],
    "pagination": {
      "total": 100,
      "page": 1,
      "limit": 12,
      "pages": 9
    }
  }
}
```

### Get Product by ID
```
GET /products/:id

Response 200:
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Nike Air Max",
    "description": "...",
    "price": 129.99,
    "discount": 10,
    "stock": 50,
    "rating": 4.5,
    "ratingCount": 120,
    "Category": {...},
    "Brand": {...},
    "ProductImages": [...],
    "Reviews": [...]
  }
}
```

### Create Product (Admin Only)
```
POST /products
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "name": "Zapatilla Nueva",
  "description": "Descripción...",
  "price": 149.99,
  "discount": 5,
  "categoryId": "uuid",
  "brandId": "uuid",
  "sku": "PROD-001",
  "stock": 100,
  "featured": true,
  "mainImage": "/uploads/products/image.jpg",
  "images": ["/uploads/products/img1.jpg", "..."]
}

Response 201:
{
  "success": true,
  "data": {...}
}
```

### Update Product (Admin Only)
```
PUT /products/:id
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "name": "Zapatilla Actualizada",
  "price": 139.99,
  "stock": 80,
  ...
}

Response 200:
{
  "success": true,
  "data": {...}
}
```

### Delete Product (Admin Only)
```
DELETE /products/:id
Authorization: Bearer <ADMIN_TOKEN>

Response 200:
{
  "success": true,
  "message": "Producto eliminado"
}
```

---

## 🛒 Carrito

### Get Cart
```
GET /cart
Authorization: Bearer <TOKEN>

Response 200:
{
  "success": true,
  "data": {
    "id": "uuid",
    "userId": "uuid",
    "status": "active",
    "CartItems": [
      {
        "id": "uuid",
        "productId": "uuid",
        "quantity": 2,
        "size": "M",
        "color": "Negro",
        "price": 129.99,
        "Product": {...}
      }
    ]
  }
}
```

### Add to Cart
```
POST /cart/items
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "productId": "uuid",
  "quantity": 1,
  "size": "M",
  "color": "Negro"
}

Response 201:
{
  "success": true,
  "data": {...}
}
```

### Update Cart Item
```
PATCH /cart/items/:itemId
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "quantity": 3
}

Response 200:
{
  "success": true,
  "data": {...}
}
```

### Remove from Cart
```
DELETE /cart/items/:itemId
Authorization: Bearer <TOKEN>

Response 200:
{
  "success": true,
  "message": "Item eliminado del carrito"
}
```

### Get Cart Total
```
GET /cart/total?coupon=DESCUENTO20
Authorization: Bearer <TOKEN>

Response 200:
{
  "success": true,
  "data": {
    "subtotal": 259.98,
    "tax": 26.00,
    "shipping": 10.00,
    "discount": 0,
    "total": 295.98
  }
}
```

---

## 📋 Órdenes

### Create Order
```
POST /orders
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "cartId": "uuid",
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "USA"
  },
  "billingAddress": {
    "street": "456 Oak Ave",
    ...
  },
  "paymentMethod": "stripe"
}

Response 201:
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "ORD-1234567890-123",
    "status": "pending",
    "subtotal": 259.98,
    "tax": 26.00,
    "shipping": 10.00,
    "total": 295.98
  }
}
```

### Get Order by ID
```
GET /orders/:id
Authorization: Bearer <TOKEN>

Response 200:
{
  "success": true,
  "data": {
    "id": "uuid",
    "orderNumber": "ORD-...",
    "userId": "uuid",
    "status": "pending",
    "total": 295.98,
    "OrderItems": [...],
    "shippingAddress": {...}
  }
}
```

### Get User Orders
```
GET /orders/user?page=1&limit=10
Authorization: Bearer <TOKEN>

Response 200:
{
  "success": true,
  "data": {
    "orders": [...],
    "pagination": {
      "total": 5,
      "page": 1,
      "limit": 10,
      "pages": 1
    }
  }
}
```

### Update Order Status (Admin Only)
```
PATCH /orders/:id/status
Authorization: Bearer <ADMIN_TOKEN>
Content-Type: application/json

{
  "status": "shipped"
}

Response 200:
{
  "success": true,
  "data": {...}
}
```

---

## 💳 Pagos

*(Endpoints internos, se llaman desde /orders)*

```
POST /payments        # Crear pago
GET  /payments/:id    # Obtener pago
```

---

## 📊 Response Formats

### Success Response (200, 201)
```json
{
  "success": true,
  "data": {...},
  "message": "Optional message"
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "status": 400,
  "message": "Descripción del error",
  "errors": [
    {
      "field": "email",
      "message": "Email inválido"
    }
  ]
}
```

---

## 🔒 Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Solicitud exitosa |
| 201 | CREATED - Recurso creado |
| 400 | BAD REQUEST - Datos inválidos |
| 401 | UNAUTHORIZED - Token faltante/inválido |
| 403 | FORBIDDEN - No tienes permiso |
| 404 | NOT FOUND - Recurso no existe |
| 500 | SERVER ERROR - Error del servidor |

---

## 🧪 Ejemplos de uso con cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Pérez",
    "email": "juan@example.com",
    "password": "Password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@sportstore.com",
    "password": "Admin123*"
  }'
```

### Get Products
```bash
curl http://localhost:5000/api/products?limit=10
```

### Get Product by ID
```bash
curl http://localhost:5000/api/products/uuid-here
```

### Get Authenticated Endpoint
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/cart
```

---

## 🔑 Roles

### user (Default)
- Ver productos
- Agregar a carrito
- Crear órdenes
- Ver sus órdenes
- Crear reseñas

### admin
- Todo lo del user +
- Crear/Editar/Eliminar productos
- Actualizar estado de órdenes
- Ver todos los usuarios
- Acceso a dashboard

---

## ⚙️ Query Parameters Comunes

```
?page=1              # Página (default: 1)
?limit=10            # Items por página (default: 10, max: 100)
?sort=price          # Ordenar por campo (default: -createdAt)
?sort=-price         # Descendente (con -)
?search=nike         # Búsqueda de texto
?category=uuid       # Filtrar por categoría
?brand=uuid          # Filtrar por marca
?minPrice=50         # Precio mínimo
?maxPrice=200        # Precio máximo
```

---

## 🛠️ Testing

Recomendamos usar:
- **Postman**: https://www.postman.com/
- **Insomnia**: https://insomnia.rest/
- **Thunder Client**: VS Code Extension
- **cURL**: Comando de terminal

---

**Última Actualización**: 2024  
**Versión**: 1.0.0
