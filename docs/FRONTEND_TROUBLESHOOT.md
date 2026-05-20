# 🚨 TROUBLESHOOTING FRONTEND

## Problema: Página blanca después de cargar

### Soluciones Aplicadas
✅ Zustand store - Sin acceso directo a localStorage  
✅ Home page - Manejo de errores robusto  
✅ App.jsx - Gestión adecuada de dark mode  
✅ API interceptors - Con try-catch  

### Si Aún Falla

**1. Revisa Console (F12 → Console)**
```javascript
// Si ves error relacionado a:
// - "Cannot read property of undefined" → Error en componente
// - "404 Not Found" → API no responde
// - "Zustand" → Problema con store
```

**2. Borra Cache del Navegador**
```
Ctrl+Shift+Delete → Borrar todo → Reload
```

**3. Reinstala Dependencias**
```bash
rm -rf node_modules
npm install
npm run dev
```

**4. Revisa Backend**
```bash
curl http://localhost:5000/health
# Debe retornar: {"status":"OK"}
```

**5. Variables de Entorno**
Verifica `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLIC_KEY=pk_test_51234567890
```

### Checklist

- [ ] Backend corriendo en puerto 5000
- [ ] Frontend corriendo en puerto 5173
- [ ] Console del navegador sin errores
- [ ] DevTools Network muestra requests exitosas
- [ ] localStorage no tiene datos corruptos
- [ ] npm run dev ejecutado sin errores

### Comandos Útiles

```bash
# Resetear todo
rm -rf node_modules frontend/dist frontend/.vite package-lock.json
npm install
npm run dev

# Limpiar cache de npm
npm cache clean --force

# Verificar backend
curl -i http://localhost:5000/health
```

---

**Si persiste el problema**, proporciona el error exacto de Console (F12).
