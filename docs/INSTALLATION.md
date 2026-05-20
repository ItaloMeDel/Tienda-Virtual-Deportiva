# 📖 Guía de Instalación - SportStore

## ⚙️ Configuración Inicial

### Paso 1: Preparar PostgreSQL

```bash
# Abrir PostgreSQL
psql -U postgres

# Crear base de datos
CREATE DATABASE sportstore;

# Salir
\q
```

### Paso 2: Backend Setup

```bash
cd backend

# Instalar dependencias
npm install

# Crear archivo .env (ya incluido, verificar valores)
cat .env

# Inicializar base de datos
npm run db:init

# Cargar datos de prueba (opcional)
npm run db:seed

# Iniciar servidor
npm run dev
```

El backend estará disponible en: `http://localhost:5000`

### Paso 3: Frontend Setup

```bash
cd ../frontend

# Instalar dependencias
npm install

# Iniciar dev server
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## ✅ Verificación

### Backend Funcionando
```bash
curl http://localhost:5000/health
# Respuesta: {"status":"OK"}
```

### Obtener productos
```bash
curl http://localhost:5000/api/products
```

### Login Admin
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"admin@sportstore.com",
    "password":"Admin123*"
  }'
```

## 🗂️ Estructura del Proyecto

```
tienda-virtual-deportiva/
├── backend/
│   ├── config/         # Configuraciones
│   ├── controllers/    # Controladores
│   ├── middlewares/    # Middlewares
│   ├── models/         # Modelos Sequelize
│   ├── routes/         # Rutas API
│   ├── services/       # Lógica de negocio
│   ├── utils/          # Utilidades
│   ├── uploads/        # Archivos subidos
│   ├── scripts/        # Scripts de setup
│   ├── index.js        # Servidor principal
│   ├── .env            # Variables de entorno
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/ # Componentes React
│   │   ├── pages/      # Páginas
│   │   ├── hooks/      # Custom hooks
│   │   ├── services/   # Servicios API
│   │   ├── store/      # Zustand store
│   │   ├── utils/      # Funciones útiles
│   │   ├── styles/     # CSS global
│   │   ├── App.jsx     # Componente raíz
│   │   └── main.jsx    # Entry point
│   ├── index.html      # HTML principal
│   ├── .env            # Variables de entorno
│   ├── vite.config.js  # Config Vite
│   ├── tailwind.config.js
│   └── package.json
│
├── database/
│   └── schema.sql      # Esquema PostgreSQL
│
├── docs/               # Documentación
└── README.md
```

## 🐛 Troubleshooting

### Error: EADDRINUSE :::5000
```bash
# El puerto 5000 está en uso, cambiar en .env
PORT=5001
```

### Error: PostgreSQL connection failed
```bash
# Verificar credenciales en .env
# Verificar que PostgreSQL esté corriendo
psql -U postgres -d sportstore
```

### Error: Module not found
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Frontend no se conecta al backend
```bash
# Verificar VITE_API_URL en frontend/.env
# Debe apuntar a http://localhost:5000/api
```

## 🚀 Deploy

### Opción 1: Heroku
```bash
cd backend
git init
heroku login
heroku create nombre-app
heroku config:set NODE_ENV=production
git push heroku main
```

### Opción 2: Railway
1. Crear cuenta en railway.app
2. Conectar repositorio
3. Set environment variables
4. Deploy

### Opción 3: Vercel (Frontend)
```bash
cd frontend
npm install -g vercel
vercel
```

## 📚 Recursos Útiles

- [Express.js](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Sequelize ORM](https://sequelize.org/)
- [Zustand](https://zustand-demo.vercel.app/)

## 💡 Tips

1. **Desarrollo**: Usa `npm run dev` en ambas carpetas para hot reload
2. **Database**: Backup frecuentes con `pg_dump`
3. **API**: Testa endpoints con Postman o Insomnia
4. **Frontend**: Abre DevTools (F12) para debugging

---

¿Problemas? Revisa el README.md o crea un issue en GitHub.
