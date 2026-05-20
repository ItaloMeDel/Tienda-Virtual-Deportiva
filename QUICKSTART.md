# 🚀 GUÍA DE INICIO RÁPIDO

## ¡Bienvenido a SportStore!

Esta es una tienda deportiva virtual completa, profesional y lista para producción.

## ⚡ Inicio en 5 Minutos

### Requisitos Previos
- Node.js (v16+)
- PostgreSQL (v12+)
- Git

### Paso 1: Clonar/Descargar

```bash
cd /c/UCSM/Semestre\ 9/Negocios\ Electrónicos/Tienda\ Virtual\ Deportiva
```

### Paso 2: Backend (Terminal 1)

```bash
cd backend

# Instalar
npm install

# Base de datos (Asegúrate que PostgreSQL esté corriendo)
npm run db:init

# Iniciar
npm run dev

# Esperado:
# ✓ Backend corriendo en puerto 5000
# ✓ Base de datos conectada
```

**Verificar**: Abre navegador → `http://localhost:5000/health`

### Paso 3: Frontend (Terminal 2)

```bash
cd ../frontend

# Instalar
npm install

# Iniciar
npm run dev

# Esperado:
# VITE v5... ready in XXX ms
# ➜  Local: http://localhost:5173
```

**Abrir**: `http://localhost:5173`

## 🧪 Pruebas Iniciales

### Test 1: Home Page
```
1. Abre http://localhost:5173
2. Deberías ver Hero Section con animaciones
3. Productos destacados visibles
```

### Test 2: Catálogo
```
1. Click en "Catálogo"
2. Grid de productos visible
3. Filtros funcionan
4. Búsqueda funciona
```

### Test 3: Login Admin
```
Email: admin@sportstore.com
Password: Admin123*

1. Click en icono usuario
2. Ingresa credenciales
3. Debería redirigir a dashboard
```

### Test 4: Agregar Carrito
```
1. En cualquier producto
2. Click "Añadir al Carrito"
3. Badge en navbar debe actualizar
4. Click en carrito para ver items
```

## 📝 Archivos Importantes

```
Tienda Virtual Deportiva/
├── README.md                    # Documentación principal
├── .env (existente)             # Variables de entorno
├── database/
│   └── schema.sql               # Esquema PostgreSQL completo
├── docs/
│   ├── INSTALLATION.md          # Instalación detallada
│   ├── ARCHITECTURE.md          # Arquitectura MVC
│   ├── BEST_PRACTICES.md        # Buenas prácticas
│   └── CHECKLIST.md             # Verificaciones finales
├── backend/
│   ├── index.js                 # Servidor principal
│   ├── .env                     # Config backend
│   ├── package.json             # Dependencias
│   ├── models/                  # Modelos DB
│   ├── controllers/             # Lógica de requests
│   ├── routes/                  # Rutas API
│   ├── services/                # Lógica de negocio
│   ├── middlewares/             # Auth, validación, errores
│   └── scripts/
│       ├── initDB.js            # Crear BD y admin
│       └── seed.js              # Datos de prueba
└── frontend/
    ├── index.html               # HTML principal
    ├── vite.config.js           # Config Vite
    ├── tailwind.config.js       # Config Tailwind
    └── src/
        ├── App.jsx              # Componente raíz
        ├── main.jsx             # Entry point
        ├── components/          # Componentes reutilizables
        ├── pages/               # Páginas principales
        ├── hooks/               # Custom hooks
        ├── services/            # API client
        └── store/               # Zustand store
```

## 🔑 Credenciales

### Admin
```
Email: admin@sportstore.com
Password: Admin123*
```

## 🗄️ Base de Datos

### Crear Base de Datos Manualmente
```bash
psql -U postgres

CREATE DATABASE sportstore;
\connect sportstore
\i path/to/database/schema.sql
```

### O usar el script automático
```bash
cd backend
npm run db:init    # Crea BD + admin
npm run db:seed    # Carga datos de prueba
```

## 🌐 URLs Importantes

```
Frontend:     http://localhost:5173
Backend:      http://localhost:5000
API Health:   http://localhost:5000/health
API Products: http://localhost:5000/api/products
```

## 🛠️ Comandos Útiles

### Backend
```bash
npm run dev       # Modo desarrollo
npm start         # Producción
npm run db:init   # Inicializar BD
npm run db:seed   # Datos de prueba
npm run db:reset  # Limpiar BD
```

### Frontend
```bash
npm run dev       # Modo desarrollo
npm run build     # Build producción
npm run preview   # Ver build
npm run lint      # Linter
npm run format    # Formatear código
```

## 🐛 Troubleshooting

### Error: "Port 5000 already in use"
```bash
# Cambiar puerto en backend/.env
PORT=5001

# O matar el proceso
lsof -ti:5000 | xargs kill -9
```

### Error: "PostgreSQL connection failed"
```bash
# Verificar PostgreSQL corriendo
psql -U postgres

# Verificar credenciales en .env
DB_USER=postgres
DB_PASSWORD=root
DB_HOST=localhost
```

### Error: "Cannot find module"
```bash
# Reinstalar dependencias
rm -rf node_modules
npm install
```

### Frontend no ve backend
```bash
# Verificar VITE_API_URL en frontend/.env
VITE_API_URL=http://localhost:5000/api

# Asegúrate que backend esté corriendo
curl http://localhost:5000/health
```

## 📊 Estructura de Datos

### Tablas Principales
- **users**: Usuarios del sistema
- **products**: Catálogo de productos
- **categories**: Categorías
- **brands**: Marcas deportivas
- **cart**: Carritos de compra
- **orders**: Órdenes de compra
- **cart_items**: Items en carrito
- **order_items**: Items en orden
- **payments**: Pagos
- **reviews**: Reseñas
- **wishlists**: Favoritos
- **addresses**: Direcciones

## 🎯 Funcionalidades Implementadas

✅ **Autenticación**
- Registro de usuarios
- Login con JWT
- Logout
- Recuperación de contraseña (estructura)

✅ **Productos**
- Listado con paginación
- Filtros (categoría, precio, marca)
- Búsqueda
- Ordenamiento
- Detalle del producto
- Productos relacionados

✅ **Carrito**
- Agregar/Remover items
- Actualizar cantidad
- Persistencia en localStorage
- Cálculo automático de totales

✅ **Checkout**
- Formulario de dirección
- Selección de método de pago
- Resumen de compra
- Creación de órdenes

✅ **Usuario**
- Perfil
- Historial de compras
- Favoritos (Wishlist)
- Direcciones guardadas

✅ **Admin** (Estructura)
- CRUD de productos
- CRUD de categorías
- Gestión de órdenes
- Estadísticas

## 🎨 Diseño

- **Colores**: Naranja (#FF6B35), Azul (#004E89), Accent (#F77F00)
- **Tipografía**: Inter
- **Animaciones**: Framer Motion
- **UI**: Glassmorphism, Gradientes modernos
- **Responsividad**: Mobile-first

## 📚 Documentación Adicional

- `docs/INSTALLATION.md` - Guía de instalación detallada
- `docs/ARCHITECTURE.md` - Arquitectura MVC explicada
- `docs/BEST_PRACTICES.md` - Estándares de código
- `docs/CHECKLIST.md` - Verificaciones finales

## 🚀 Próximos Pasos

1. **Explorar**: Navega por la aplicación
2. **Probar**: Login como admin
3. **Experimentar**: Añade productos al carrito
4. **Desarrollar**: Lee la documentación para entender la arquitectura
5. **Producir**: Sigue `docs/CHECKLIST.md` para deploy

## 💡 Tips

- Abre DevTools (F12) en frontend para debugging
- Usa Postman/Insomnia para probar API
- Check logs en terminal para errores
- Revisa `docs/BEST_PRACTICES.md` antes de cambiar código

## 📞 Soporte

Si algo no funciona:
1. Revisa `docs/INSTALLATION.md`
2. Revisa la sección "Troubleshooting" arriba
3. Verifica que todos los requisitos estén instalados
4. Check que PostgreSQL esté corriendo

---

**¡Disfruta tu tienda deportiva! 🎉**

Versión: 1.0.0  
Estado: ✅ Production Ready
