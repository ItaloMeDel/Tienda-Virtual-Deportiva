# 🎯 Buenas Prácticas

## Código

### Backend (Node.js + Express)

#### Naming Conventions
```javascript
// ✅ Good
const getUserById = async (id) => { ... }
const validateEmail = (email) => { ... }
const ProductModel = sequelize.define('Product', {...})

// ❌ Bad
const get_user_by_id = async (id) => { ... }
const validate = (email) => { ... }
const product = sequelize.define('product', {...})
```

#### Error Handling
```javascript
// ✅ Good
try {
  const user = await User.findByPk(id)
  if (!user) throw new AppError('Usuario no encontrado', 404)
  return user
} catch (error) {
  next(error)
}

// ❌ Bad
User.findByPk(id).then(user => {
  if (!user) res.status(404).send('Not found')
})
```

#### Async/Await
```javascript
// ✅ Good
const getProduct = async (req, res, next) => {
  try {
    const product = await productService.getById(req.params.id)
    res.json(product)
  } catch (error) {
    next(error)
  }
}

// ❌ Bad
const getProduct = (req, res) => {
  productService.getById(req.params.id)
    .then(product => res.json(product))
    .catch(err => res.status(500).json(err))
}
```

### Frontend (React)

#### Component Structure
```javascript
// ✅ Good
const ProductCard = ({ product, onAddToCart }) => {
  return (
    <div className="card">
      <img src={product.image} alt={product.name} />
      <h3>{product.name}</h3>
    </div>
  )
}

// ❌ Bad
const ProductCard = (props) => {
  const { product, onAddToCart, ...rest } = props
  return (
    <div>
      <img src={product.image} />
    </div>
  )
}
```

#### Hooks Usage
```javascript
// ✅ Good
const useProductFetch = (id) => {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProduct()
  }, [id])

  return { product, loading }
}

// ❌ Bad
const ProductDetail = () => {
  const [product, setProduct] = useState(null)
  useEffect(() => {
    // Múltiple lógica mixta
  }, [])
}
```

#### Conditional Rendering
```javascript
// ✅ Good
{isLoading ? <Loader /> : <ProductList products={products} />}

// ❌ Bad
{isLoading && <Loader />}
{!isLoading && <ProductList products={products} />}
```

## API REST

### Endpoints
```
GET     /api/products              List with pagination
GET     /api/products?limit=20     Custom limit
GET     /api/products?sort=-price  Sort by price DESC
GET     /api/products/:id          Get by ID
POST    /api/products              Create (admin)
PUT     /api/products/:id          Update (admin)
DELETE  /api/products/:id          Delete (admin)
```

### Response Format
```javascript
// ✅ Good - Éxito
{
  "success": true,
  "data": {...},
  "message": "Success"
}

// ✅ Good - Error
{
  "success": false,
  "status": 400,
  "message": "Invalid input",
  "errors": [...]
}

// ❌ Bad
{
  "error": "something went wrong"
}
```

### Status Codes
```
200 OK                   Éxito
201 CREATED              Recurso creado
400 BAD REQUEST          Solicitud inválida
401 UNAUTHORIZED         No autenticado
403 FORBIDDEN            No autorizado
404 NOT FOUND            No encontrado
500 SERVER ERROR         Error del servidor
```

## Base de Datos

### Queries
```sql
-- ✅ Good - Con índice
SELECT * FROM products WHERE id = $1;

-- ✅ Good - Con JOIN
SELECT p.*, c.name as category
FROM products p
LEFT JOIN categories c ON p.categoryId = c.id;

-- ❌ Bad - N+1 problem
SELECT * FROM products;
products.forEach(p => {
  SELECT * FROM categories WHERE id = p.categoryId;
})
```

### Índices
```sql
-- ✅ Crear índices en campos frecuentemente consultados
CREATE INDEX idx_products_categoryId ON products(categoryId);
CREATE INDEX idx_orders_userId ON orders(userId);
CREATE INDEX idx_users_email ON users(email);
```

## Seguridad

### Validación
```javascript
// ✅ Good
const schema = {
  email: { required: true, type: 'email' },
  password: { required: true, minLength: 6 }
}

// ❌ Bad
const data = req.body // Sin validar
```

### Autenticación
```javascript
// ✅ Good
const token = jwt.sign({ id, role }, SECRET, { expiresIn: '7d' })

// ❌ Bad
const token = jwt.sign({ id, role }, SECRET) // Sin expiración
```

### Contraseñas
```javascript
// ✅ Good
const hashedPassword = await bcryptjs.hash(password, 10)

// ❌ Bad
const hashedPassword = md5(password) // Débil
// ❌ Bad
const password = password // Sin hash
```

## Performance

### Frontend
```javascript
// ✅ Good - Lazy loading
const ProductDetail = React.lazy(() => import('./ProductDetail'))

// ✅ Good - Memoization
const ProductCard = React.memo(({ product }) => {...})

// ❌ Bad - Re-render innecesario
const App = () => {
  const handleClick = () => {...}  // Nueva función cada render
  return <Child onClick={handleClick} />
}
```

### Backend
```javascript
// ✅ Good - Query optimization
Product.findAll({
  attributes: ['id', 'name', 'price'],
  where: { featured: true },
  limit: 10
})

// ❌ Bad - Traer todo
Product.findAll()
```

## Testing

### Backend
```bash
# ✅ Good test coverage
npm test

# Casos de prueba
- Authentication flow
- Product CRUD
- Cart operations
- Order creation
```

### Frontend
```javascript
// ✅ Good
test('ProductCard should add to cart', () => {
  render(<ProductCard product={mockProduct} />)
  fireEvent.click(screen.getByText('Añadir'))
  expect(mockAddToCart).toHaveBeenCalled()
})
```

## Documentación

### Comments
```javascript
// ✅ Good - Comenta el por qué
// Obtener solo productos destacados para la homepage
const featuredProducts = await Product.findAll({ where: { featured: true } })

// ❌ Bad - Obvia
// Obtener productos
const products = await Product.findAll()
```

### README
```markdown
# ✅ Good
- Feature list
- Installation steps
- Configuration
- API documentation
- Examples
- Troubleshooting

# ❌ Bad
# Mi Proyecto (Sin detalles)
```

## Git Workflow

### Commits
```bash
# ✅ Good
git commit -m "Add product filter functionality"
git commit -m "Fix cart item deletion bug"
git commit -m "Update database schema for addresses"

# ❌ Bad
git commit -m "fixes"
git commit -m "WIP"
git commit -m "asdf"
```

### Branches
```bash
# ✅ Good naming
git checkout -b feature/shopping-cart
git checkout -b fix/user-authentication
git checkout -b refactor/api-structure

# ❌ Bad
git checkout -b test
git checkout -b my-branch
git checkout -b fix1
```

## Environment Variables

```bash
# ✅ Good
NODE_ENV=production
DATABASE_URL=postgres://user:pass@host/db
JWT_SECRET=long-random-secret-string
API_RATE_LIMIT=100

# ❌ Bad
DATABASE_URL=postgres://root:root@localhost/db # Local
JWT_SECRET=secret # Débil
```

---

Seguir estas prácticas asegura:
- ✅ Código limpio y mantenible
- ✅ Mejor performance
- ✅ Seguridad robusta
- ✅ Fácil scalabilidad
- ✅ Mejor experiencia de desarrollo
