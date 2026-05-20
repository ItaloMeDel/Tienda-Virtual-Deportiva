# 📦 Guía: Cómo Agregar Productos e Imágenes

## 🚀 Método 1: Script de Seed (Automático)

### Paso 1: Ejecutar Script
```bash
cd backend
npm run db:seed:products
```

Esto insertará 14 productos de ejemplo con imágenes de placeholder automáticamente.

**Productos que se crean:**
- 5 Zapatos (Nike, Adidas, Puma)
- 3 Prendas de Ropa
- 3 Accesorios
- 2 Equipamiento

---

## 🖼️ Método 2: Usar Imágenes Propias

### Opción A: URLs Externas (Recomendado para desarrollo)

Usa URLs de imágenes online directamente:

```javascript
// Ejemplo en seedProducts.js o SQL
mainImage: 'https://ejemplo.com/producto.jpg',
images: [
  'https://ejemplo.com/imagen1.jpg',
  'https://ejemplo.com/imagen2.jpg'
]
```

**Proveedores gratuitos:**
- [Unsplash](https://unsplash.com) - Imágenes profesionales gratuitas
- [Pexels](https://pexels.com) - Stock de fotos gratuito
- [Pixabay](https://pixabay.com) - Miles de imágenes libre
- [Placeholder.com](https://placeholder.com) - Placeholder dinámico

Ejemplo con Unsplash:
```
https://images.unsplash.com/photo-[id]?w=400
```

---

### Opción B: Upload Local con Multer

#### Paso 1: Crear Carpeta
```bash
mkdir -p backend/uploads/products
```

#### Paso 2: Configurar Multer
Edita `backend/config/multer.js`:

```javascript
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/products/')
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const name = path.basename(file.originalname, ext)
    cb(null, `${name}-${Date.now()}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true)
    } else {
      cb(new Error('Solo se permiten imágenes'))
    }
  }
})

export default upload
```

#### Paso 3: Crear Ruta de Upload
Edita `backend/routes/productRoutes.js`:

```javascript
import express from 'express'
import * as productController from '../controllers/productController.js'
import { authenticate, authorize } from '../middlewares/auth.js'
import upload from '../config/multer.js'

const router = express.Router()

// GET productos
router.get('/', productController.getAll)
router.get('/:id', productController.getById)

// POST con upload de imagen
router.post('/', 
  authenticate, 
  authorize(['admin']),
  upload.array('images', 5),  // Hasta 5 imágenes
  productController.create
)

router.put('/:id', 
  authenticate, 
  authorize(['admin']),
  upload.array('images', 5),
  productController.update
)

router.delete('/:id', authenticate, authorize(['admin']), productController.deleteProduct)

export default router
```

#### Paso 4: Actualizar Controlador
En `backend/controllers/productController.js`:

```javascript
export const create = async (req, res, next) => {
  try {
    const files = req.files || []
    const images = files.map(file => `/uploads/products/${file.filename}`)

    const product = await productService.createProduct({
      ...req.body,
      mainImage: images[0] || null,
      images: images
    })

    res.status(201).json({
      success: true,
      data: product
    })
  } catch (error) {
    next(error)
  }
}
```

---

## 🗄️ Método 3: Insertar Directamente en BD

### SQL Manual
```sql
-- Insertar producto
INSERT INTO products (name, description, price, discount, categoryId, brandId, sku, stock, featured, mainImage)
VALUES (
  'Nike Air Max 90',
  'Icónica zapatilla con tecnología Air Max',
  129.99,
  10,
  'UUID-CATEGORY',
  'UUID-BRAND',
  'NIKE-AIR-MAX-90',
  50,
  true,
  'https://via.placeholder.com/400'
);

-- Insertar imágenes del producto (copiar el UUID del producto anterior)
INSERT INTO product_images (productId, imageUrl, altText, "order")
VALUES 
  ('UUID-PRODUCT', 'https://via.placeholder.com/400?text=Image+1', 'Imagen 1', 0),
  ('UUID-PRODUCT', 'https://via.placeholder.com/400?text=Image+2', 'Imagen 2', 1);
```

### Con Node.js
```javascript
// En un script personalizado
import { Product, ProductImage } from '../models/index.js'

const producto = await Product.create({
  name: 'Mi Producto',
  description: 'Descripción',
  price: 99.99,
  categoryId: 'uuid-categoria',
  brandId: 'uuid-marca',
  sku: 'SKU-001',
  stock: 50,
  mainImage: 'https://link-imagen.com/imagen.jpg'
})

// Agregar imágenes adicionales
await ProductImage.create({
  productId: producto.id,
  imageUrl: 'https://link-imagen.com/imagen2.jpg',
  altText: 'Segunda imagen',
  order: 1
})
```

---

## 🎨 Mejores Prácticas

### Tamaños Recomendados
- **Imagen Principal**: 400x400px mínimo
- **Galería**: 200x200px mínimo
- **Miniatura**: 100x100px mínimo

### Formato
- JPEG para fotografías
- PNG para transparencia
- WebP para optimización

### Optimización
```javascript
// Reducir tamaño con Sharp (opcional)
import sharp from 'sharp'

router.post('/upload', async (req, res) => {
  const buffer = await sharp(req.file.buffer)
    .resize(400, 400, { fit: 'inside' })
    .toFormat('webp')
    .toBuffer()
  // ... guardar buffer
})
```

---

## 🔧 Carga Manual desde Interfaz (Futuro)

Para implementar interfaz de admin con upload:

```javascript
// components/ProductForm.jsx
const [images, setImages] = useState([])

const handleImageUpload = (e) => {
  setImages([...images, ...e.target.files])
}

const handleSubmit = async (e) => {
  e.preventDefault()
  const formData = new FormData()
  
  formData.append('name', productName)
  formData.append('price', price)
  
  images.forEach(img => {
    formData.append('images', img)
  })

  const res = await axios.post('/api/products', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

return (
  <form onSubmit={handleSubmit}>
    <input type="file" multiple onChange={handleImageUpload} />
    <button type="submit">Crear Producto</button>
  </form>
)
```

---

## 📝 Resumen Rápido

### Para Empezar Ahora
```bash
# 1. Ejecutar seed automático
npm run db:seed:products

# 2. Reiniciar frontend
npm run dev
```

### Para Agregar Productos Propios
1. Edita `backend/scripts/seedProducts.js`
2. Busca URLs de imágenes en Unsplash/Pexels
3. Añade nuevos objetos al array `productsData`
4. Ejecuta `npm run db:seed:products`

### Para Upload en Producción
1. Configura Multer (ya hecho arriba)
2. Crea endpoint `/api/products/upload`
3. Crea interfaz de admin
4. Usa `/uploads/products/` como ruta base

---

## ✅ Verificación

```bash
# 1. Abre el catálogo
http://localhost:5173/catalog

# 2. Deberías ver productos con imágenes
# 3. Busca en DevTools → Network
# 4. Las imágenes deben cargar sin errores 404
```

---

**¿Listo para empezar?**

```bash
npm run db:seed:products
```

Luego abre `http://localhost:5173/catalog` y verás 14 productos con imágenes.
