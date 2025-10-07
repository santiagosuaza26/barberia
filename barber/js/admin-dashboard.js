// BarberConnect - Admin Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidades del dashboard administrativo
    initAdminDashboard();

    // Inicializar navegación móvil
    initMobileNavigation();

    // Inicializar navegación del sidebar
    initSidebarNavigation();

    // Inicializar gestión de métricas
    initMetricsManagement();

    // Inicializar gestión de usuarios
    initUsersManagement();

    // Inicializar control de citas
    initAppointmentsControl();

    // Inicializar gestión de inventario
    initInventoryAdminManagement();

    // Inicializar facturación
    initBillingManagement();

    // Inicializar reportes
    initReportsManagement();

    // Inicializar configuración del sistema
    initSystemSettings();

    // Inicializar navegación administrativa
    initAdminUserNavigation();
});

// Inicializar dashboard administrativo
function initAdminDashboard() {
    // Cargar métricas principales
    loadMainMetrics();

    // Cargar gráficos
    loadCharts();

    // Cargar alertas del sistema
    loadSystemAlerts();

    // Inicializar filtros de fecha
    initDateFilters();
}

// Navegación móvil
function initMobileNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const sidebar = document.querySelector('.dashboard-sidebar');

    if (hamburger) {
        hamburger.addEventListener('click', function() {
            sidebar.classList.toggle('active');
            // Crear overlay para móvil
            let overlay = document.querySelector('.mobile-sidebar-toggle');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.className = 'mobile-sidebar-toggle';
                overlay.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100vh;
                    background: rgba(0, 0, 0, 0.5);
                    z-index: 998;
                    display: none;
                `;
                document.body.appendChild(overlay);
            }
            overlay.style.display = sidebar.classList.contains('active') ? 'block' : 'none';
        });
    }

    // Cerrar sidebar al hacer clic en overlay
    document.addEventListener('click', function(e) {
        const sidebar = document.querySelector('.dashboard-sidebar');
        const overlay = document.querySelector('.mobile-sidebar-toggle');
        const hamburger = document.querySelector('.hamburger');

        if (window.innerWidth <= 768 &&
            !sidebar.contains(e.target) &&
            !hamburger.contains(e.target) &&
            overlay && overlay.style.display === 'block') {
            sidebar.classList.remove('active');
            overlay.style.display = 'none';
        }
    });
}

// Navegación del sidebar
function initSidebarNavigation() {
    const sidebarLinks = document.querySelectorAll('.sidebar-link');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            const targetSection = this.getAttribute('id').replace('nav-', '') + '-section';

            // Ocultar todas las secciones
            document.querySelectorAll('.dashboard-section').forEach(section => {
                section.classList.remove('active');
            });

            // Mostrar sección objetivo
            const target = document.getElementById(targetSection);
            if (target) {
                target.classList.add('active');
            }

            // Actualizar estado activo del enlace
            sidebarLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');

            // Cerrar sidebar en móvil
            if (window.innerWidth <= 768) {
                document.querySelector('.dashboard-sidebar').classList.remove('active');
                document.querySelector('.mobile-sidebar-toggle').style.display = 'none';
            }
        });
    });
}

// Gestión de métricas
function initMetricsManagement() {
    // Selector de rango de fecha
    document.getElementById('date-range')?.addEventListener('change', function() {
        loadMainMetrics(this.value);
    });
}

// Cargar métricas principales
function loadMainMetrics(range = 'month') {
    // Simular datos de métricas
    const metrics = {
        today: {
            appointments: 12,
            revenue: 180000,
            clients: 8,
            barbers: 6
        },
        week: {
            appointments: 67,
            revenue: 890000,
            clients: 45,
            barbers: 6
        },
        month: {
            appointments: 147,
            revenue: 2450000,
            clients: 89,
            barbers: 6
        },
        year: {
            appointments: 1850,
            revenue: 28400000,
            clients: 340,
            barbers: 6
        }
    };

    const data = metrics[range];

    // Actualizar métricas en la interfaz
    document.getElementById('total-appointments').textContent = data.appointments;
    document.getElementById('total-revenue').textContent = `$${data.revenue.toLocaleString()}`;
    document.getElementById('active-clients').textContent = data.clients;
    document.getElementById('active-barbers').textContent = data.barbers;

    // Actualizar cambios porcentuales
    updateMetricChanges(data, range);
}

// Actualizar cambios porcentuales
function updateMetricChanges(currentData, range) {
    // Simular cambios porcentuales (en producción, calcular con datos reales)
    const changes = {
        appointments: '+12%',
        revenue: '+8%',
        clients: '+5 nuevos',
        barbers: 'Sin cambios'
    };

    // Aplicar colores según el tipo de cambio
    Object.keys(changes).forEach(metric => {
        const element = document.querySelector(`[data-metric="${metric}"]`);
        if (element) {
            element.textContent = changes[metric];
            element.className = `metric-change ${changes[metric].includes('+') ? 'positive' : 'neutral'}`;
        }
    });
}

// Gestión de usuarios
function initUsersManagement() {
    // Buscador de usuarios
    document.getElementById('users-search')?.addEventListener('input', function(e) {
        filterUsers(e.target.value);
    });

    // Filtros de usuarios
    document.getElementById('user-role-filter')?.addEventListener('change', filterUsersByRole);
    document.getElementById('user-status-filter')?.addEventListener('change', filterUsersByStatus);

    // Botón agregar usuario
    document.getElementById('add-user-btn')?.addEventListener('click', showAddUserModal);

    // Formulario agregar usuario
    document.getElementById('addUserForm')?.addEventListener('submit', addUser);

    // Botones de acción de usuarios
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('edit-user')) {
            editUser(e.target.closest('tr'));
        } else if (e.target.classList.contains('delete-user')) {
            deleteUser(e.target.closest('tr'));
        } else if (e.target.classList.contains('view-barber')) {
            viewBarberDetails(e.target.closest('tr'));
        }
    });

    // Cerrar modal
    document.querySelector('.modal-close')?.addEventListener('click', closeModal);
    document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);

    // Cargar usuarios
    loadUsers();
}

// Cargar usuarios
function loadUsers() {
    const users = [
        {
            id: 1,
            name: 'Juan Pérez',
            email: 'juan@email.com',
            role: 'client',
            status: 'active',
            lastActivity: 'Hace 2 horas'
        },
        {
            id: 2,
            name: 'Carlos Rodríguez',
            email: 'carlos@barberconnect.com',
            role: 'barber',
            status: 'active',
            lastActivity: 'En línea'
        }
    ];

    renderUsers(users);
}

// Renderizar usuarios
function renderUsers(users) {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="user-info">
                <img src="assets/${user.role === 'client' ? 'client-avatar.svg' : 'barber-1.svg'}" alt="${user.name}" class="user-avatar">
                <div class="user-details">
                    <span class="user-name">${user.name}</span>
                    <span class="user-email">${user.email}</span>
                </div>
            </td>
            <td><span class="role-badge ${user.role}">${getRoleText(user.role)}</span></td>
            <td><span class="status-badge ${user.status}">${getStatusText(user.status)}</span></td>
            <td>${user.lastActivity}</td>
            <td class="user-actions">
                <button class="btn btn-small btn-secondary edit-user">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-small btn-danger delete-user">
                    <i class="fas fa-trash"></i>
                </button>
                ${user.role === 'barber' ? `
                    <button class="btn btn-small btn-info view-barber">
                        <i class="fas fa-eye"></i>
                    </button>
                ` : ''}
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Obtener texto del rol
function getRoleText(role) {
    const roles = {
        'client': 'Cliente',
        'barber': 'Barbero',
        'admin': 'Administrador'
    };
    return roles[role] || role;
}

// Obtener texto del estado
function getStatusText(status) {
    const statuses = {
        'active': 'Activo',
        'inactive': 'Inactivo'
    };
    return statuses[status] || status;
}

// Filtrar usuarios
function filterUsers(query) {
    const rows = document.querySelectorAll('#users-table-body tr');

    rows.forEach(row => {
        const name = row.querySelector('.user-name').textContent.toLowerCase();
        const email = row.querySelector('.user-email').textContent.toLowerCase();

        if (name.includes(query.toLowerCase()) || email.includes(query.toLowerCase())) {
            row.style.display = 'table-row';
        } else {
            row.style.display = 'none';
        }
    });
}

// Filtrar usuarios por rol
function filterUsersByRole() {
    const filter = document.getElementById('user-role-filter').value;
    const rows = document.querySelectorAll('#users-table-body tr');

    rows.forEach(row => {
        const role = row.querySelector('.role-badge').classList[1]; // Segunda clase es el rol

        if (!filter || role === filter) {
            row.style.display = 'table-row';
        } else {
            row.style.display = 'none';
        }
    });
}

// Filtrar usuarios por estado
function filterUsersByStatus() {
    const filter = document.getElementById('user-status-filter').value;
    const rows = document.querySelectorAll('#users-table-body tr');

    rows.forEach(row => {
        const status = row.querySelector('.status-badge').classList[1]; // Segunda clase es el estado

        if (!filter || status === filter) {
            row.style.display = 'table-row';
        } else {
            row.style.display = 'none';
        }
    });
}

// Mostrar modal de agregar usuario
function showAddUserModal() {
    const modal = document.getElementById('add-user-modal');
    if (modal) {
        modal.classList.add('show');
    }
}

// Cerrar modal
function closeModal() {
    const modal = document.getElementById('add-user-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Agregar usuario
function addUser(e) {
    e.preventDefault();

    const firstName = document.getElementById('user-first-name').value;
    const lastName = document.getElementById('user-last-name').value;
    const email = document.getElementById('user-email').value;
    const role = document.getElementById('user-role').value;
    const phone = document.getElementById('user-phone').value;

    // Crear nuevo usuario
    const newUser = {
        id: Date.now(),
        name: `${firstName} ${lastName}`,
        email: email,
        role: role,
        status: 'active',
        lastActivity: 'Nunca'
    };

    // Agregar a la lista (en producción, enviar al servidor)
    notifications.success(`Usuario "${newUser.name}" creado exitosamente`);

    // Cerrar modal y resetear formulario
    closeModal();
    e.target.reset();

    // Recargar usuarios
    loadUsers();
}

// Editar usuario
function editUser(userRow) {
    const userName = userRow.querySelector('.user-name').textContent;
    notifications.info(`Editando usuario: ${userName}`);
    // En producción, abrir modal con datos del usuario para editar
}

// Eliminar usuario
function deleteUser(userRow) {
    const userName = userRow.querySelector('.user-name').textContent;

    if (confirm(`¿Estás seguro de que deseas eliminar al usuario "${userName}"?`)) {
        userRow.remove();
        notifications.success(`Usuario "${userName}" eliminado`);
    }
}

// Ver detalles del barbero
function viewBarberDetails(userRow) {
    const barberName = userRow.querySelector('.user-name').textContent;
    notifications.info(`Viendo detalles de: ${barberName}`);
    // En producción, abrir modal con estadísticas del barbero
}

// Control de citas administrativo
function initAppointmentsControl() {
    // Filtros de citas
    document.getElementById('appointment-date-filter')?.addEventListener('change', filterAppointmentsByDate);
    document.getElementById('appointment-barber-filter')?.addEventListener('change', filterAppointmentsByBarber);
    document.getElementById('appointment-status-filter')?.addEventListener('change', filterAppointmentsByStatus);

    // Cargar citas
    loadAdminAppointments();
}

// Cargar citas administrativas
function loadAdminAppointments() {
    const appointments = [
        {
            id: 1,
            service: 'Corte de Cabello',
            client: 'Juan Pérez',
            barber: 'Carlos Rodríguez',
            datetime: '15 Oct 2024 - 10:00 AM',
            status: 'pending'
        }
    ];

    renderAdminAppointments(appointments);
}

// Renderizar citas administrativas
function renderAdminAppointments(appointments) {
    const container = document.querySelector('.appointments-list');
    if (!container) return;

    container.innerHTML = '';

    appointments.forEach(appointment => {
        const item = document.createElement('div');
        item.className = 'appointment-admin-item';
        item.innerHTML = `
            <div class="appointment-info">
                <h4>${appointment.service}</h4>
                <p><i class="fas fa-user"></i> Cliente: ${appointment.client}</p>
                <p><i class="fas fa-user-tie"></i> Barbero: ${appointment.barber}</p>
                <p><i class="fas fa-calendar"></i> ${appointment.datetime}</p>
                <span class="appointment-status status-${appointment.status}">
                    ${getStatusText(appointment.status)}
                </span>
            </div>
            <div class="appointment-admin-actions">
                <button class="btn btn-secondary btn-small">Reagendar</button>
                <button class="btn btn-success btn-small">Confirmar</button>
                <button class="btn btn-danger btn-small">Cancelar</button>
            </div>
        `;
        container.appendChild(item);
    });
}

// Gestión de inventario administrativo
function initInventoryAdminManagement() {
    // Botón agregar producto
    document.getElementById('add-product-btn')?.addEventListener('click', showAddProductModal);

    // Botón reporte de inventario
    document.getElementById('inventory-report-btn')?.addEventListener('click', generateInventoryReport);

    // Cargar productos
    loadAdminInventory();
}

// Cargar inventario administrativo
function loadAdminInventory() {
    const products = [
        {
            id: 1,
            name: 'Shampoo Premium',
            category: 'Cuidado del cabello',
            stock: 25,
            minStock: 5,
            status: 'high',
            supplier: 'Distribuidora XYZ',
            lastMovement: 'Hace 2 días'
        }
    ];

    renderAdminInventory(products);
}

// Renderizar inventario administrativo
function renderAdminInventory(products) {
    const tbody = document.querySelector('.inventory-table tbody');
    if (!tbody) return;

    tbody.innerHTML = '';

    products.forEach(product => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="product-info">
                <div class="product-details">
                    <span class="product-name">${product.name}</span>
                    <span class="product-supplier">Proveedor: ${product.supplier}</span>
                </div>
            </td>
            <td>${product.category}</td>
            <td><span class="stock-number">${product.stock}</span></td>
            <td><span class="min-stock">${product.minStock}</span></td>
            <td><span class="status-badge ${product.status === 'high' ? 'success' : 'warning'}">
                ${product.status === 'high' ? 'Óptimo' : 'Bajo'}
            </span></td>
            <td>${product.lastMovement}</td>
            <td class="inventory-actions">
                <button class="btn btn-small btn-secondary">Entrada</button>
                <button class="btn btn-small btn-warning">Salida</button>
                <button class="btn btn-small btn-info">Editar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Gestión de facturación
function initBillingManagement() {
    // Tabs de facturación
    document.querySelectorAll('.billing-tabs .tab-btn').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabType = this.dataset.tab;

            // Actualizar tabs activas
            document.querySelectorAll('.billing-tabs .tab-btn').forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Mostrar contenido correspondiente
            showBillingContent(tabType);
        });
    });

    // Botón nuevo pago
    document.getElementById('new-payment-btn')?.addEventListener('click', showNewPaymentModal);
}

// Mostrar contenido de facturación
function showBillingContent(type) {
    // En producción, cargar contenido específico según el tipo
    notifications.info(`Mostrando sección: ${type}`);
}

// Gestión de reportes
function initReportsManagement() {
    // Filtros de reportes
    document.getElementById('report-type')?.addEventListener('change', generateReport);
    document.getElementById('report-start-date')?.addEventListener('change', generateReport);
    document.getElementById('report-end-date')?.addEventListener('change', generateReport);

    // Botón generar reporte
    document.getElementById('generate-report')?.addEventListener('click', generateReport);

    // Cargar datos iniciales de reportes
    loadReportData();
}

// Cargar datos de reportes
function loadReportData() {
    // Simular datos de rendimiento de barberos
    const barberPerformance = [
        { name: 'Carlos Rodríguez', services: 45, percentage: 85 },
        { name: 'Miguel Santos', services: 38, percentage: 72 },
        { name: 'Andrés López', services: 52, percentage: 91 }
    ];

    renderBarberPerformance(barberPerformance);

    // Simular servicios más populares
    const popularServices = [
        { name: 'Corte de Cabello', count: 67 },
        { name: 'Combo Completo', count: 34 },
        { name: 'Tratamiento Facial', count: 28 }
    ];

    renderPopularServices(popularServices);
}

// Renderizar rendimiento de barberos
function renderBarberPerformance(data) {
    const container = document.querySelector('.barber-performance');
    if (!container) return;

    container.innerHTML = '';

    data.forEach(barber => {
        const stat = document.createElement('div');
        stat.className = 'barber-stat';
        stat.innerHTML = `
            <span class="barber-name">${barber.name}</span>
            <div class="performance-bar">
                <div class="bar-fill" style="width: ${barber.percentage}%"></div>
            </div>
            <span class="barber-value">${barber.services} servicios</span>
        `;
        container.appendChild(stat);
    });
}

// Renderizar servicios populares
function renderPopularServices(services) {
    const container = document.querySelector('.services-popularity');
    if (!container) return;

    container.innerHTML = '';

    services.forEach(service => {
        const item = document.createElement('div');
        item.className = 'service-item';
        item.innerHTML = `
            <span class="service-name">${service.name}</span>
            <span class="service-count">${service.count}</span>
        `;
        container.appendChild(item);
    });
}

// Configuración del sistema
function initSystemSettings() {
    // Aquí se inicializarían las configuraciones del sistema
    loadSystemSettings();
}

// Cargar configuración del sistema
function loadSystemSettings() {
    // Simular carga de configuración actual
    const settings = {
        businessName: 'Cavalheiro Club for Men',
        address: 'Calle Principal 123, Ciudad',
        phone: '+57 300 123 4567',
        email: 'info@cavalheiro.com'
    };

    // En producción, cargar configuración real del servidor
}

// Navegación administrativa
function initAdminUserNavigation() {
    // Configuración
    document.getElementById('adminSettingsBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        showSection('settings');
    });

    // Configuración del sistema
    document.getElementById('systemSettingsBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        showSection('settings');
    });

    // Cerrar sesión
    document.getElementById('adminLogoutBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        adminLogout();
    });
}

// Mostrar sección específica
function showSection(sectionName) {
    // Ocultar todas las secciones
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });

    // Mostrar sección objetivo
    document.getElementById(`${sectionName}-section`).classList.add('active');

    // Actualizar navegación activa
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById(`nav-${sectionName}`).classList.add('active');
}

// Cerrar sesión administrativo
function adminLogout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión? Se perderán todos los datos no guardados.')) {
        notifications.success('Sesión administrativa cerrada exitosamente');

        // Simular redirección
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }
}

// Funciones auxiliares
function loadCharts() {
    // Simular carga de gráficos con Chart.js
    // En producción, inicializar gráficos reales
    setTimeout(() => {
        notifications.info('Gráficos cargados correctamente');
    }, 1000);
}

function loadSystemAlerts() {
    // Simular carga de alertas del sistema
    const alerts = [
        {
            type: 'warning',
            title: 'Stock Bajo',
            message: 'El producto "Aceite para Barba" tiene stock crítico (2 unidades restantes)',
            time: 'Hace 2 horas'
        }
    ];

    renderSystemAlerts(alerts);
}

function renderSystemAlerts(alerts) {
    const container = document.querySelector('.alerts-container');
    if (!container) return;

    container.innerHTML = '';

    alerts.forEach(alert => {
        const alertElement = document.createElement('div');
        alertElement.className = `alert-item ${alert.type}`;
        alertElement.innerHTML = `
            <i class="fas fa-${getAlertIcon(alert.type)}"></i>
            <div class="alert-content">
                <h5>${alert.title}</h5>
                <p>${alert.message}</p>
                <span class="alert-time">${alert.time}</span>
            </div>
        `;
        container.appendChild(alertElement);
    });
}

function getAlertIcon(type) {
    const icons = {
        'success': 'check-circle',
        'warning': 'exclamation-triangle',
        'error': 'exclamation-circle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

function initDateFilters() {
    // Inicializar filtros de fecha para métricas
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        input.value = new Date().toISOString().split('T')[0];
    });
}

// Funciones placeholder para funcionalidades futuras
function generateReport() {
    const reportType = document.getElementById('report-type').value;
    const startDate = document.getElementById('report-start-date').value;
    const endDate = document.getElementById('report-end-date').value;

    notifications.success(`Generando ${reportType} desde ${startDate} hasta ${endDate}`);

    // En producción, generar reporte real y descargar
}

function generateInventoryReport() {
    notifications.success('Generando reporte de inventario...');

    // En producción, generar PDF o Excel con datos de inventario
}

function showNewPaymentModal() {
    notifications.info('Abriendo formulario de nuevo pago');

    // En producción, abrir modal para registrar nuevo pago
}