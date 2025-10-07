# DESCRIPCIÓN DETALLADA DE LA PÁGINA WEB BARBERCONNECT

## 1. Página de Inicio (Bienvenida)

**Objetivo:**
Dar una primera impresión profesional, moderna y simple, presentando el negocio y dirigiendo rápidamente al usuario hacia el inicio de sesión o la agenda de citas.

**Contenido visual:**
- Fondo con fotografía de la barbería o imagen profesional del local
- Logo de Cavalheiro Club for Men y nombre del sistema: BarberConnect
- Mensaje de bienvenida: "Bienvenido a BarberConnect — Tu cita, tu estilo, tu tiempo."

**Botones principales:**
- Iniciar sesión
- Registrarse
- Agendar cita como invitado (opcional)

**Pie de página con:**
- Dirección del local
- Horario de atención
- Enlaces a redes sociales
- Política de privacidad y términos de uso

## 2. Página de Registro

**Objetivo:** Permitir el registro de clientes nuevos y la creación de perfiles de personal por parte del administrador.

**Campos requeridos:**
- Nombre completo
- Documento de identidad
- Correo electrónico
- Teléfono
- Contraseña (mínimo 8 caracteres)
- Confirmar contraseña

**Características técnicas:**
- Validación en tiempo real de campos
- Almacenamiento en base de datos con contraseña cifrada (hash)
- Rol asignado automáticamente como Cliente al registrarse
- Confirmación por correo electrónico al finalizar el registro

## 3. Página de Inicio de Sesión

**Objetivo:** Permitir el acceso a la plataforma según el rol del usuario.

**Campos:**
- Correo electrónico
- Contraseña

**Funciones:**
- Validación de credenciales con JWT
- Recuperar contraseña (enlace al correo)
- Recordar sesión (opcional)
- Redirección automática según rol:
  - Cliente → Panel de cliente
  - Barbero → Panel de barbero
  - Administrador → Panel de administración

## 4. Panel de Cliente

**Objetivo:** Que el cliente pueda gestionar sus citas, ver su historial y actualizar su información personal.

**Secciones:**

### Agendar cita
- Selector de fecha y hora
- Lista de barberos disponibles
- Tipos de servicio (corte, barba, facial, etc.)
- Botón "Confirmar cita"
- Envío automático de correo con confirmación

### Mis citas
- Vista de próximas y pasadas citas
- Opción de cancelar cita (mínimo 2 horas antes)
- Estado de cada cita: pendiente, confirmada, cancelada, realizada

### Historial de servicios
- Listado de cortes o servicios previos con fechas
- Comentarios o calificación opcional

### Perfil
- Editar datos personales
- Cambiar contraseña

## 5. Panel de Barbero

**Objetivo:** Permitir que cada barbero consulte sus citas, confirme servicios realizados y reporte uso de insumos.

**Secciones:**

### Agenda del día
- Lista de citas asignadas con hora, cliente y servicio
- Botones de estado: "Pendiente", "En curso", "Finalizado"

### Gestión de servicios
- Registrar qué servicio se realizó
- Marcar asistencia del cliente
- Notificar incidencias (cliente ausente o retraso)

### Inventario de uso
- Registrar insumos utilizados (por ejemplo, productos capilares)
- Ver alerta de bajo stock

### Perfil personal
- Actualizar datos básicos y disponibilidad semanal

## 6. Panel de Administrador

**Objetivo:** Ofrecer control total sobre la operación diaria, los usuarios, las finanzas y el inventario.

**Secciones principales:**

### Dashboard general
- Estadísticas rápidas:
  - Citas del día
  - Servicios realizados
  - Ventas totales
  - Productos con bajo stock
- Gráficos visuales (opcional con Chart.js)

### Gestión de usuarios
- Listado completo de usuarios (clientes, barberos, administradores)
- Crear, editar o eliminar usuarios
- Asignar o modificar roles

### Control de citas
- Visualización completa de todas las citas
- Filtrar por fecha, barbero o estado
- Reprogramar o cancelar citas desde la administración

### Inventario
- Registro de productos (nombre, cantidad, proveedor, stock mínimo)
- Entrada y salida de productos
- Alertas automáticas por bajo inventario
- Generación de reportes en PDF o Excel

### Facturación y pagos
- Registro manual de pagos (efectivo, transferencia, QR)
- Generar facturas electrónicas básicas (PDF)
- Exportar reportes diarios o mensuales

### Reportes
- Citas por día, semana o mes
- Ventas totales y rendimiento de barberos
- Listado de productos más utilizados o vendidos

### Configuración del sistema
- Cambiar logo, colores o nombre del negocio
- Gestionar respaldo de base de datos
- Configurar correos automáticos y recordatorios

## 7. Sección Pública (sin iniciar sesión)

**Objetivo:** Servir como vitrina del negocio para nuevos clientes.

**Contenido:**
- Información del local, servicios y precios
- Fotos o galería de trabajos
- Opiniones o reseñas destacadas
- Mapa de ubicación (Google Maps embebido)
- Botón "Agendar cita ahora"
- Enlace a redes sociales

## 8. Sistema de Notificaciones y Correos

**Funcionalidad interna del sistema:**
- Envío de correo automático de confirmación al agendar
- Correo recordatorio 24 h antes de la cita
- Correo de agradecimiento tras el servicio (opcional)
- Notificación al administrador cuando hay cita cancelada o nueva reserva
- (Se usará un servicio gratuito como Nodemailer o Gmail SMTP para evitar costos de API)

## 9. Seguridad y Roles

**Control de acceso:**
- Cada usuario tiene un rol asignado
- El sistema muestra menús y permisos distintos según el rol
- Autenticación por token JWT
- Cifrado de contraseñas con bcrypt
- Bloqueo de cuenta tras 3 intentos fallidos (seguridad básica)

## 10. Pie de página (footer) universal

**Presente en todas las vistas:**
- © 2025 BarberConnect – Cavalheiro Club for Men
- Política de privacidad
- Contacto: correo, teléfono y dirección
- Enlaces rápidos: Inicio, Servicios, Soporte, Ingresar

## 11. Cierre de sesión

**Cuando el usuario selecciona "Cerrar sesión":**
- Se elimina el token JWT
- Se muestra pantalla final con mensaje: "Gracias por usar BarberConnect. ¡Te esperamos en tu próxima cita!"
- Botón para volver al inicio

## 12. Experiencia final

**El sistema debe ser:**
- **Ligero:** carga total inferior a 3 segundos
- **Accesible:** funciona en cualquier navegador moderno
- **Autónomo:** sin dependencia de terceros de pago
- **Escalable:** preparado para añadir nuevas sucursales