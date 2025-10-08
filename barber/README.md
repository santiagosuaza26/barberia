# BarberConnect - Frontend

Este es el frontend de BarberConnect, una aplicación web vanilla HTML/CSS/JavaScript para la gestión de citas de barbería.

## 🚀 Inicio Rápido

### 1. Configuración del Backend

Asegúrate de que el backend esté funcionando correctamente:

```bash
cd backend
cp .env.example .env
# Editar .env con tus configuraciones
docker-compose up -d
```

### 2. Configuración del Frontend

Los archivos de configuración ya están incluidos. Solo necesitas:

1. **Abrir el navegador** y navegar a `index.html`
2. **O usar un servidor local**:

```bash
# Opción 1: Python
python -m http.server 3000

# Opción 2: Node.js
npx serve .

# Opción 3: Live Server (VS Code extension)
# Click derecho en index.html -> "Open with Live Server"
```

## 📁 Estructura de Archivos

```
barber/
├── index.html              # Página principal
├── login.html              # Página de login
├── register.html           # Página de registro
├── client-dashboard.html   # Dashboard del cliente
├── barber-dashboard.html   # Dashboard del barbero
├── admin-dashboard.html    # Dashboard del admin
├── css/
│   ├── styles.css          # Estilos principales
│   ├── auth.css            # Estilos de autenticación
│   ├── dashboard.css       # Estilos del dashboard
│   └── api.css             # Estilos para integración API
└── js/
    ├── config.js           # Configuración de la aplicación
    ├── api.js              # Cliente API para backend
    ├── main.js             # Funcionalidades principales
    ├── auth.js             # Funcionalidades de autenticación
    └── appointments.js      # Gestión de citas
```

## 🔧 Configuración

### Variables de Entorno

Crea un archivo `.env` en el directorio `barber/` (opcional):

```bash
# Frontend Configuration
VITE_API_URL=http://localhost:3001/api/v1
API_TIMEOUT=10000
DEBUG=true
```

### Configuración de la API

El archivo `js/config.js` contiene toda la configuración necesaria:

```javascript
const AppConfig = {
    API: {
        BASE_URL: 'http://localhost:3001/api/v1',
        TIMEOUT: 10000,
        RETRY_ATTEMPTS: 3
    },
    // ... más configuración
};
```

## 🔌 Integración con la API

### Autenticación

```javascript
// Login
const response = await api.login({
    email: 'usuario@email.com',
    password: 'contraseña'
});

// Registro
const response = await api.register({
    firstName: 'Juan',
    lastName: 'Pérez',
    email: 'juan@email.com',
    password: 'contraseña',
    // ... más datos
});
```

### Gestión de Citas

```javascript
// Crear cita
const appointment = await api.createAppointment({
    serviceId: 'service-id',
    dateTime: '2024-01-15T10:00:00Z',
    barberId: 'barber-id', // opcional
    notes: 'Notas adicionales'
});

// Obtener citas del usuario
const appointments = await api.getUserAppointments({
    status: 'PENDING',
    dateFrom: '2024-01-01',
    dateTo: '2024-12-31'
});
```

### Gestión de Servicios

```javascript
// Obtener servicios disponibles
const services = await api.getServices({
    isActive: true
});

// Obtener servicio específico
const service = await api.getService('service-id');
```

## 🎨 Personalización

### Colores y Estilos

Edita las variables CSS en `css/styles.css`:

```css
:root {
    --primary-color: #3B82F6;
    --secondary-color: #1E40AF;
    --accent-color: #F59E0B;
    /* ... más variables */
}
```

### Configuración de Funcionalidades

Modifica `js/config.js` para ajustar:

- Tiempos de timeout
- Cantidad de reintentos
- Paginación
- Estados de la aplicación

## 🔒 Seguridad

### Autenticación

- Los tokens JWT se almacenan en localStorage
- Se incluyen automáticamente en todas las requests
- Renovación automática de tokens

### Protección CSRF

- Headers de seguridad incluidos
- Validación de origen de requests

## 📱 Responsive Design

El frontend está optimizado para:

- **Móvil** (320px+)
- **Tablet** (768px+)
- **Desktop** (1024px+)

## 🛠️ Funcionalidades Implementadas

### ✅ Completadas

- [x] Sistema de autenticación completo
- [x] Gestión de citas (CRUD)
- [x] Integración con API REST
- [x] Manejo de errores robusto
- [x] Notificaciones en tiempo real
- [x] Diseño responsive
- [x] Estados de carga y feedback visual
- [x] Validación de formularios
- [x] Protección de rutas

### 🚧 En Desarrollo

- [ ] Notificaciones push
- [ ] PWA (Progressive Web App)
- [ ] Temas oscuro/claro
- [ ] Internacionalización
- [ ] Analytics

## 🔍 Debugging

### Consola del Navegador

```javascript
// Verificar configuración
console.log(AppConfig);

// Verificar estado de API
console.log('API Base URL:', api.baseURL);
console.log('Is Authenticated:', api.isAuthenticated());

// Ver citas cargadas
console.log('Appointments:', appointmentManager.appointments);
```

### Network Tab

Revisa las requests HTTP en las herramientas de desarrollador:

- **API Calls**: `http://localhost:3001/api/v1/*`
- **Authentication**: Headers con Bearer token
- **Responses**: JSON con datos o errores

## 🚀 Despliegue

### Desarrollo

```bash
# Servidor simple
python -m http.server 3000

# Servidor con auto-reload
npx live-server
```

### Producción

```bash
# Construir para producción (si usas build tools)
npm run build

# Servir archivos estáticos
npx serve -s dist -p 3000
```

## 🔧 Solución de Problemas

### Error de CORS

Asegúrate de que en el backend `.env`:

```bash
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

### Error de Conexión API

1. Verifica que el backend esté corriendo
2. Comprueba la URL de la API en `js/config.js`
3. Revisa los logs del backend

### Error de Autenticación

1. Limpia localStorage: `localStorage.clear()`
2. Verifica credenciales
3. Comprueba que el backend tenga usuarios

## 📞 Soporte

Para problemas o preguntas:

1. Revisa los logs del navegador (F12)
2. Verifica la configuración en `js/config.js`
3. Comprueba que el backend esté funcionando
4. Revisa la documentación del backend

## 🔄 Actualizaciones

Para actualizar el frontend:

1. **Hacer pull** de los últimos cambios
2. **Limpiar cache** del navegador si hay problemas
3. **Verificar** que todos los archivos estén actualizados
4. **Probar** funcionalidades principales

---

**¡Disfruta usando BarberConnect! 💇‍♂️**