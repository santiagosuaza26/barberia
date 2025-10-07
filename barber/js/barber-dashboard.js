// BarberConnect - Barber Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidades del dashboard
    initBarberDashboard();

    // Inicializar navegación móvil
    initMobileNavigation();

    // Inicializar navegación del sidebar
    initSidebarNavigation();

    // Inicializar gestión de agenda
    initAgendaManagement();

    // Inicializar gestión de servicios
    initServiceManagement();

    // Inicializar gestión de inventario
    initInventoryManagement();

    // Inicializar gestión de disponibilidad
    initAvailabilityManagement();

    // Inicializar navegación del usuario
    initBarberUserNavigation();
});

// Inicializar dashboard del barbero
function initBarberDashboard() {
    // Establecer fecha actual para agenda
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('agenda-date').value = today;

    // Cargar agenda del día
    loadTodayAgenda();

    // Cargar estadísticas del día
    loadTodayStats();

    // Cargar inventario
    loadInventory();

    // Inicializar timer si hay servicio en progreso
    initServiceTimer();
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

// Gestión de agenda
function initAgendaManagement() {
    // Filtros de timeline
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.dataset.filter;

            // Actualizar botones activos
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Filtrar citas
            filterAppointments(filter);
        });
    });

    // Selector de fecha
    document.getElementById('agenda-date')?.addEventListener('change', function() {
        loadTodayAgenda(this.value);
        updateDateInfo(this.value);
    });

    // Botones de acción de citas
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('start-service')) {
            startService(e.target.closest('.appointment-item'));
        } else if (e.target.classList.contains('complete-service')) {
            completeService(e.target.closest('.appointment-item'));
        } else if (e.target.classList.contains('cancel-appointment')) {
            cancelAppointment(e.target.closest('.appointment-item'));
        }
    });
}

// Cargar agenda del día
function loadTodayAgenda(date = null) {
    const agendaDate = date || new Date().toISOString().split('T')[0];

    // Simular datos de citas
    const appointments = [
        {
            id: 1,
            time: '09:00',
            duration: '45 min',
            client: 'Juan Pérez',
            service: 'Corte de Cabello',
            status: 'pending',
            notes: 'Sin notas adicionales'
        },
        {
            id: 2,
            time: '10:30',
            duration: '30 min',
            client: 'María González',
            service: 'Arreglo de Barba',
            status: 'in-progress',
            notes: 'Cliente recurrente'
        },
        {
            id: 3,
            time: '14:00',
            duration: '60 min',
            client: 'Carlos Martínez',
            service: 'Tratamiento Facial',
            status: 'completed',
            notes: 'Servicio premium'
        }
    ];

    renderAppointments(appointments);
    updateDateInfo(agendaDate);
}

// Renderizar citas
function renderAppointments(appointments) {
    const container = document.querySelector('.timeline-container');
    if (!container) return;

    container.innerHTML = '';

    if (appointments.length === 0) {
        container.innerHTML = `
            <div class="no-appointments" style="
                text-align: center;
                padding: 3rem;
                color: var(--text-secondary);
            ">
                <i class="fas fa-calendar-times" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                <p>No hay citas programadas para este día</p>
            </div>
        `;
        return;
    }

    appointments.forEach(appointment => {
        const item = document.createElement('div');
        item.className = 'appointment-item';
        item.setAttribute('data-status', appointment.status);
        item.setAttribute('data-time', appointment.time);

        item.innerHTML = `
            <div class="appointment-time">
                <span class="time">${appointment.time}</span>
                <span class="duration">${appointment.duration}</span>
            </div>
            <div class="appointment-card">
                <div class="appointment-header">
                    <h4>${appointment.service}</h4>
                    <span class="appointment-status status-${appointment.status}">
                        ${getStatusText(appointment.status)}
                    </span>
                </div>
                <div class="appointment-details">
                    <div class="client-info">
                        <i class="fas fa-user"></i>
                        <span>${appointment.client}</span>
                    </div>
                    <div class="service-notes">
                        <i class="fas fa-sticky-note"></i>
                        <span>${appointment.notes}</span>
                    </div>
                </div>
                <div class="appointment-actions">
                    ${getAppointmentActions(appointment)}
                </div>
            </div>
        `;

        container.appendChild(item);
    });
}

// Obtener texto del estado
function getStatusText(status) {
    const statusTexts = {
        'pending': 'Pendiente',
        'in-progress': 'En Proceso',
        'completed': 'Completada',
        'cancelled': 'Cancelada'
    };
    return statusTexts[status] || status;
}

// Obtener acciones según el estado
function getAppointmentActions(appointment) {
    switch (appointment.status) {
        case 'pending':
            return `
                <button class="btn btn-secondary btn-small start-service">
                    <i class="fas fa-play"></i>
                    Iniciar
                </button>
                <button class="btn btn-danger btn-small cancel-appointment">
                    <i class="fas fa-times"></i>
                    Cancelar
                </button>
            `;
        case 'in-progress':
            return `
                <button class="btn btn-primary btn-small complete-service">
                    <i class="fas fa-check"></i>
                    Completar
                </button>
                <button class="btn btn-warning btn-small pause-service">
                    <i class="fas fa-pause"></i>
                    Pausar
                </button>
            `;
        case 'completed':
            return `
                <button class="btn btn-success btn-small view-details">
                    <i class="fas fa-eye"></i>
                    Ver Detalles
                </button>
            `;
        default:
            return '';
    }
}

// Filtrar citas
function filterAppointments(filter) {
    const appointments = document.querySelectorAll('.appointment-item');

    appointments.forEach(appointment => {
        const status = appointment.dataset.status;

        if (filter === 'all' || status === filter) {
            appointment.style.display = 'grid';
        } else {
            appointment.style.display = 'none';
        }
    });
}

// Actualizar información de fecha
function updateDateInfo(date) {
    const dateInput = document.getElementById('agenda-date');
    const infoElement = document.querySelector('.current-date-info');

    if (dateInput && infoElement) {
        const selectedDate = new Date(date);
        const today = new Date();

        let info = selectedDate.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        if (selectedDate.toDateString() === today.toDateString()) {
            info += ' (Hoy)';
        }

        infoElement.textContent = info;
    }
}

// Gestión de servicios
function initServiceManagement() {
    // Timer de servicio
    let timer = null;
    let seconds = 0;
    let isRunning = false;

    document.getElementById('start-timer')?.addEventListener('click', startTimer);
    document.getElementById('pause-timer')?.addEventListener('click', pauseTimer);
    document.getElementById('stop-timer')?.addEventListener('click', stopTimer);

    // Formulario de registro de servicio
    document.getElementById('serviceForm')?.addEventListener('submit', registerService);

    function startTimer() {
        if (!isRunning) {
            isRunning = true;
            timer = setInterval(() => {
                seconds++;
                updateTimerDisplay();
            }, 1000);

            document.getElementById('service-timer').classList.add('running');
            notifications.success('Timer iniciado');
        }
    }

    function pauseTimer() {
        if (isRunning) {
            isRunning = false;
            clearInterval(timer);
            document.getElementById('service-timer').classList.remove('running');
            notifications.info('Timer pausado');
        }
    }

    function stopTimer() {
        if (timer) {
            isRunning = false;
            clearInterval(timer);
            seconds = 0;
            updateTimerDisplay();
            document.getElementById('service-timer').classList.remove('running');
            notifications.info('Timer detenido');
        }
    }

    function updateTimerDisplay() {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        const display = document.getElementById('service-timer');
        if (display) {
            display.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }
}

// Inicializar timer de servicio
function initServiceTimer() {
    // Simular que hay un servicio en progreso
    const timerDisplay = document.getElementById('service-timer');
    if (timerDisplay) {
        // En producción, cargar el estado del timer desde el servidor
        timerDisplay.textContent = '00:00';
    }
}

// Registrar servicio
function registerService(e) {
    e.preventDefault();

    const form = e.target;
    const formData = new FormData(form);

    // Validar formulario
    if (!form.checkValidity()) {
        notifications.error('Por favor, complete todos los campos requeridos.');
        return;
    }

    // Mostrar loading
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="spinner"></div> Registrando...';
    submitBtn.disabled = true;

    // Simular registro
    setTimeout(() => {
        notifications.success('Servicio registrado exitosamente');

        // Resetear formulario
        form.reset();

        // Actualizar estadísticas
        loadTodayStats();

        // Restaurar botón
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

// Gestión de inventario
function initInventoryManagement() {
    // Buscador de inventario
    document.getElementById('inventory-search')?.addEventListener('input', function(e) {
        filterInventory(e.target.value);
    });

    // Botón agregar producto
    document.getElementById('add-product-btn')?.addEventListener('click', showAddProductModal);

    // Formulario agregar producto
    document.getElementById('addProductForm')?.addEventListener('submit', addProduct);

    // Botones de acción de productos
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('use-product')) {
            useProduct(e.target.closest('.inventory-item'));
        } else if (e.target.classList.contains('restock-product')) {
            restockProduct(e.target.closest('.inventory-item'));
        }
    });

    // Cerrar modal
    document.querySelector('.modal-close')?.addEventListener('click', closeModal);
    document.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
}

// Cargar inventario
function loadInventory() {
    const inventory = [
        {
            id: 1,
            name: 'Shampoo Premium',
            category: 'Cuidado del cabello',
            stock: 25,
            minStock: 5,
            status: 'high'
        },
        {
            id: 2,
            name: 'Aceite para Barba',
            category: 'Cuidado de barba',
            stock: 3,
            minStock: 5,
            status: 'low'
        }
    ];

    renderInventory(inventory);
}

// Renderizar inventario
function renderInventory(products) {
    const grid = document.querySelector('.inventory-grid');
    if (!grid) return;

    grid.innerHTML = '';

    products.forEach(product => {
        const item = document.createElement('div');
        item.className = `inventory-item ${product.status === 'low' ? 'low-stock' : ''}`;
        item.setAttribute('data-product-id', product.id);

        item.innerHTML = `
            <div class="product-image">
                <i class="fas fa-${getProductIcon(product.category)}"></i>
            </div>
            <div class="product-info">
                <h4>${product.name}</h4>
                <p class="product-category">${product.category}</p>
                <div class="product-stock">
                    <span class="stock-level ${product.status}">
                        ${product.status === 'high' ? 'Alto' : 'Bajo'}
                    </span>
                    <span class="stock-quantity">${product.stock} unidades</span>
                </div>
            </div>
            <div class="product-actions">
                <button class="btn btn-secondary btn-small use-product">
                    <i class="fas fa-minus"></i>
                    Usar
                </button>
                <button class="btn btn-primary btn-small restock-product">
                    <i class="fas fa-plus"></i>
                    Reponer
                </button>
            </div>
        `;

        grid.appendChild(item);
    });
}

// Obtener ícono según categoría
function getProductIcon(category) {
    const icons = {
        'Cuidado del cabello': 'bottle-water',
        'Cuidado de barba': 'flask',
        'Tratamientos faciales': 'spa',
        'Accesorios': 'cut'
    };
    return icons[category] || 'box';
}

// Filtrar inventario
function filterInventory(query) {
    const items = document.querySelectorAll('.inventory-item');

    items.forEach(item => {
        const productName = item.querySelector('h4').textContent.toLowerCase();
        const category = item.querySelector('.product-category').textContent.toLowerCase();

        if (productName.includes(query.toLowerCase()) || category.includes(query.toLowerCase())) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Mostrar modal de agregar producto
function showAddProductModal() {
    const modal = document.getElementById('add-product-modal');
    if (modal) {
        modal.classList.add('show');
    }
}

// Cerrar modal
function closeModal() {
    const modal = document.getElementById('add-product-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Agregar producto
function addProduct(e) {
    e.preventDefault();

    const form = e.target;
    const productName = document.getElementById('product-name').value;
    const category = document.getElementById('product-category').value;
    const quantity = document.getElementById('product-quantity').value;
    const minStock = document.getElementById('product-min-stock').value;

    // Crear nuevo producto
    const newProduct = {
        id: Date.now(),
        name: productName,
        category: category,
        stock: parseInt(quantity),
        minStock: parseInt(minStock),
        status: parseInt(quantity) >= parseInt(minStock) ? 'high' : 'low'
    };

    // Agregar a la lista (en producción, enviar al servidor)
    notifications.success(`Producto "${productName}" agregado exitosamente`);

    // Cerrar modal y resetear formulario
    closeModal();
    form.reset();

    // Recargar inventario
    loadInventory();
}

// Usar producto
function useProduct(inventoryItem) {
    const productName = inventoryItem.querySelector('h4').textContent;
    const currentStock = parseInt(inventoryItem.querySelector('.stock-quantity').textContent);

    if (currentStock <= 0) {
        notifications.error('No hay stock disponible de este producto');
        return;
    }

    // Confirmar uso
    if (confirm(`¿Confirmar uso de "${productName}"?`)) {
        // Actualizar stock (en producción, enviar al servidor)
        notifications.success(`Producto "${productName}" utilizado`);

        // Recargar inventario
        loadInventory();
    }
}

// Reponer producto
function restockProduct(inventoryItem) {
    const productName = inventoryItem.querySelector('h4').textContent;

    // Simular reposición
    notifications.success(`Solicitud de reposición enviada para "${productName}"`);

    // En producción, abrir modal para ingresar cantidad a reponer
}

// Gestión de disponibilidad
function initAvailabilityManagement() {
    document.getElementById('availabilityForm')?.addEventListener('submit', updateAvailability);

    // Toggle día de descanso
    document.getElementById('day-off')?.addEventListener('change', function() {
        const timeInputs = document.querySelectorAll('#start-time, #end-time');
        timeInputs.forEach(input => {
            input.disabled = this.checked;
        });
    });
}

// Actualizar disponibilidad
function updateAvailability(e) {
    e.preventDefault();

    const form = e.target;
    const day = document.getElementById('availability-day').value;
    const startTime = document.getElementById('start-time').value;
    const endTime = document.getElementById('end-time').value;
    const isDayOff = document.getElementById('day-off').checked;

    // Simular actualización
    const dayNames = {
        'monday': 'Lunes',
        'tuesday': 'Martes',
        'wednesday': 'Miércoles',
        'thursday': 'Jueves',
        'friday': 'Viernes',
        'saturday': 'Sábado',
        'sunday': 'Domingo'
    };

    if (isDayOff) {
        notifications.success(`Disponibilidad actualizada: ${dayNames[day]} configurado como día de descanso`);
    } else {
        notifications.success(`Disponibilidad actualizada: ${dayNames[day]} de ${startTime} a ${endTime}`);
    }

    // En producción, enviar datos al servidor
}

// Navegación del usuario
function initBarberUserNavigation() {
    // Perfil
    document.getElementById('barberProfileBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        showSection('barber-profile');
    });

    // Configuración
    document.getElementById('barberSettingsBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        showSection('barber-profile');
    });

    // Cerrar sesión
    document.getElementById('barberLogoutBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        logout();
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

// Cerrar sesión
function logout() {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        notifications.success('Sesión cerrada exitosamente');

        // Simular redirección
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }
}

// Funciones auxiliares
function loadTodayStats() {
    // Simular carga de estadísticas
    const stats = {
        totalAppointments: 8,
        completedServices: 3,
        pendingServices: 5
    };

    document.getElementById('total-appointments').textContent = stats.totalAppointments;
    document.getElementById('completed-services').textContent = stats.completedServices;
    document.getElementById('pending-services').textContent = stats.pendingServices;
}

// Funciones placeholder para funcionalidades futuras
function startService(appointmentItem) {
    const clientName = appointmentItem.querySelector('.client-info span').textContent;
    const serviceName = appointmentItem.querySelector('h4').textContent;

    // Actualizar estado visual
    appointmentItem.dataset.status = 'in-progress';
    appointmentItem.querySelector('.appointment-status').className = 'appointment-status status-in-progress';
    appointmentItem.querySelector('.appointment-status').textContent = 'En Proceso';

    // Actualizar acciones
    const actionsDiv = appointmentItem.querySelector('.appointment-actions');
    actionsDiv.innerHTML = `
        <button class="btn btn-primary btn-small complete-service">
            <i class="fas fa-check"></i>
            Completar
        </button>
        <button class="btn btn-warning btn-small pause-service">
            <i class="fas fa-pause"></i>
            Pausar
        </button>
    `;

    // Actualizar servicio actual
    document.getElementById('current-client').textContent = clientName;
    document.getElementById('current-service').textContent = serviceName;

    notifications.success(`Servicio iniciado para ${clientName}`);
}

function completeService(appointmentItem) {
    const clientName = appointmentItem.querySelector('.client-info span').textContent;

    // Actualizar estado visual
    appointmentItem.dataset.status = 'completed';
    appointmentItem.querySelector('.appointment-status').className = 'appointment-status status-completed';
    appointmentItem.querySelector('.appointment-status').textContent = 'Completada';

    // Actualizar acciones
    const actionsDiv = appointmentItem.querySelector('.appointment-actions');
    actionsDiv.innerHTML = `
        <button class="btn btn-success btn-small view-details">
            <i class="fas fa-eye"></i>
            Ver Detalles
        </button>
    `;

    // Limpiar servicio actual
    document.getElementById('current-client').textContent = 'Selecciona un cliente';
    document.getElementById('current-service').textContent = 'Servicio pendiente';

    // Actualizar estadísticas
    loadTodayStats();

    notifications.success(`Servicio completado para ${clientName}`);
}

function cancelAppointment(appointmentItem) {
    const clientName = appointmentItem.querySelector('.client-info span').textContent;

    if (confirm(`¿Estás seguro de que deseas cancelar la cita de ${clientName}?`)) {
        appointmentItem.remove();
        notifications.success(`Cita de ${clientName} cancelada`);
    }
}