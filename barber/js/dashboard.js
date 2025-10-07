// BarberConnect - Client Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidades del dashboard
    initDashboard();

    // Inicializar navegación móvil
    initMobileNavigation();

    // Inicializar navegación del sidebar
    initSidebarNavigation();

    // Inicializar proceso de citas
    initAppointmentProcess();

    // Inicializar gestión de citas
    initAppointmentsManagement();

    // Inicializar navegación del usuario
    initUserNavigation();
});

// Inicializar dashboard
function initDashboard() {
    // Establecer fecha mínima para citas (hoy)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointment-date').min = today;

    // Cargar horarios disponibles
    loadAvailableTimes();

    // Cargar citas del usuario
    loadUserAppointments();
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
                document.body.appendChild(overlay);
            }
            overlay.classList.toggle('active');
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
            overlay && overlay.classList.contains('active')) {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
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
                document.querySelector('.mobile-sidebar-toggle').classList.remove('active');
            }
        });
    });
}

// Proceso de citas con pasos
function initAppointmentProcess() {
    let currentStep = 1;
    const totalSteps = 3;
    let selectedService = null;
    let selectedBarber = null;

    // Selección de servicio
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('click', function() {
            document.querySelectorAll('.service-card').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            selectedService = this.dataset.service;

            // Pasar al siguiente paso
            nextStep();
        });
    });

    // Selección de barbero
    document.querySelectorAll('.barber-card').forEach(card => {
        card.addEventListener('click', function() {
            document.querySelectorAll('.barber-card').forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');
            selectedBarber = this.dataset.barber;

            // Actualizar resumen
            updateAppointmentSummary();
            nextStep();
        });
    });

    // Botón siguiente
    document.getElementById('next-step')?.addEventListener('click', nextStep);

    // Botón anterior
    document.getElementById('back-to-barber')?.addEventListener('click', () => {
        showStep(2);
    });

    // Confirmar cita
    document.getElementById('confirm-appointment')?.addEventListener('click', confirmAppointment);

    function nextStep() {
        if (currentStep < totalSteps) {
            currentStep++;
            showStep(currentStep);
        }
    }

    function showStep(step) {
        currentStep = step;

        // Ocultar todos los pasos
        document.querySelectorAll('.step-content').forEach(content => {
            content.style.display = 'none';
        });

        // Mostrar paso actual
        document.getElementById(`step-${step}-content`).style.display = 'block';

        // Actualizar indicadores de pasos
        document.querySelectorAll('.step').forEach((stepEl, index) => {
            if (index + 1 <= step) {
                stepEl.classList.add('active');
            } else {
                stepEl.classList.remove('active');
            }
        });

        // Mostrar botón siguiente solo en pasos intermedios
        const nextBtn = document.getElementById('next-step');
        if (nextBtn) {
            nextBtn.style.display = step < totalSteps ? 'flex' : 'none';
        }
    }

    function updateAppointmentSummary() {
        if (selectedService && selectedBarber) {
            const serviceNames = {
                'corte': 'Corte de Cabello',
                'barba': 'Arreglo de Barba',
                'facial': 'Tratamiento Facial',
                'combo': 'Combo Completo'
            };

            const barberNames = {
                'carlos': 'Carlos Rodríguez',
                'miguel': 'Miguel Santos',
                'andres': 'Andrés López'
            };

            document.getElementById('summary-service').textContent = serviceNames[selectedService];
            document.getElementById('summary-barber').textContent = barberNames[selectedBarber];
        }
    }
}

// Cargar horarios disponibles
function loadAvailableTimes() {
    const timeSelect = document.getElementById('appointment-time');
    if (!timeSelect) return;

    // Horarios de atención: 9:00 AM - 7:00 PM
    const times = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
        '17:00', '17:30', '18:00', '18:30', '19:00'
    ];

    times.forEach(time => {
        const option = document.createElement('option');
        option.value = time;
        option.textContent = formatTime(time);
        timeSelect.appendChild(option);
    });
}

// Formatear hora para display
function formatTime(time24) {
    const [hour, minute] = time24.split(':');
    const h = parseInt(hour);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${h12}:${minute} ${ampm}`;
}

// Confirmar cita
function confirmAppointment() {
    const date = document.getElementById('appointment-date').value;
    const time = document.getElementById('appointment-time').value;

    if (!date || !time) {
        showDashboardNotification('Por favor, selecciona fecha y hora.', 'error');
        return;
    }

    const confirmBtn = document.getElementById('confirm-appointment');
    const originalText = confirmBtn.innerHTML;

    // Mostrar loading
    confirmBtn.innerHTML = '<div class="spinner"></div> Confirmando...';
    confirmBtn.disabled = true;

    // Simular confirmación
    setTimeout(() => {
        showDashboardNotification('¡Cita confirmada exitosamente! Te hemos enviado un correo de confirmación.', 'success');

        // Resetear formulario
        resetAppointmentForm();

        // Recargar citas
        loadUserAppointments();

        confirmBtn.innerHTML = originalText;
        confirmBtn.disabled = false;
    }, 2000);
}

// Resetear formulario de citas
function resetAppointmentForm() {
    // Deseleccionar servicios y barberos
    document.querySelectorAll('.service-card, .barber-card').forEach(card => {
        card.classList.remove('selected');
    });

    // Resetear fecha y hora
    document.getElementById('appointment-date').value = '';
    document.getElementById('appointment-time').value = '';

    // Volver al primer paso
    showStep(1);
}

// Gestión de citas
function initAppointmentsManagement() {
    // Tabs de citas
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', function() {
            const tabType = this.dataset.tab;

            // Actualizar tabs activas
            document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Mostrar contenido correspondiente
            document.querySelectorAll('.appointments-content').forEach(content => {
                content.style.display = 'none';
            });
            document.getElementById(`${tabType}-appointments`).style.display = 'flex';
        });
    });

    // Botones de acción de citas
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn-danger')) {
            const appointmentCard = e.target.closest('.appointment-card');
            if (appointmentCard) {
                cancelAppointment(appointmentCard);
            }
        }

        if (e.target.classList.contains('btn-secondary')) {
            const appointmentCard = e.target.closest('.appointment-card');
            if (appointmentCard && e.target.textContent.includes('Reagendar')) {
                rescheduleAppointment(appointmentCard);
            }
        }
    });
}

// Cargar citas del usuario
function loadUserAppointments() {
    // Simular carga de citas desde API
    const upcomingAppointments = [
        {
            id: 1,
            service: 'Corte de Cabello',
            barber: 'Carlos Rodríguez',
            datetime: '15 Octubre 2024 - 10:00 AM',
            status: 'pending'
        },
        {
            id: 2,
            service: 'Arreglo de Barba',
            barber: 'Miguel Santos',
            datetime: '22 Octubre 2024 - 3:00 PM',
            status: 'confirmed'
        }
    ];

    const pastAppointments = [
        {
            id: 3,
            service: 'Corte de Cabello + Barba',
            barber: 'Andrés López',
            datetime: '1 Octubre 2024 - 9:00 AM',
            status: 'completed'
        }
    ];

    renderAppointments(upcomingAppointments, 'upcoming');
    renderAppointments(pastAppointments, 'past');
}

// Renderizar citas
function renderAppointments(appointments, type) {
    const container = document.getElementById(`${type}-appointments`);
    if (!container) return;

    container.innerHTML = '';

    if (appointments.length === 0) {
        container.innerHTML = `
            <div class="no-appointments">
                <i class="fas fa-calendar-times"></i>
                <p>No tienes citas ${type === 'upcoming' ? 'próximas' : 'pasadas'}</p>
            </div>
        `;
        return;
    }

    appointments.forEach(appointment => {
        const card = document.createElement('div');
        card.className = 'appointment-card';
        card.innerHTML = `
            <div class="appointment-info">
                <h4>${appointment.service}</h4>
                <p><i class="fas fa-user"></i> ${appointment.barber}</p>
                <p><i class="fas fa-calendar"></i> ${appointment.datetime}</p>
                <span class="appointment-status status-${appointment.status}">
                    ${getStatusText(appointment.status)}
                </span>
            </div>
            <div class="appointment-actions">
                ${getAppointmentActions(appointment, type)}
            </div>
        `;
        container.appendChild(card);
    });
}

// Obtener texto del estado
function getStatusText(status) {
    const statusTexts = {
        'pending': 'Pendiente',
        'confirmed': 'Confirmada',
        'completed': 'Completada',
        'cancelled': 'Cancelada'
    };
    return statusTexts[status] || status;
}

// Obtener acciones según el estado y tipo de cita
function getAppointmentActions(appointment, type) {
    if (type === 'past') {
        return '<button class="btn btn-primary btn-small">Agendar de Nuevo</button>';
    }

    const actions = [];

    if (appointment.status !== 'cancelled') {
        actions.push('<button class="btn btn-secondary btn-small">Reagendar</button>');
        actions.push('<button class="btn btn-danger btn-small">Cancelar</button>');
    }

    return actions.join('');
}

// Cancelar cita
function cancelAppointment(appointmentCard) {
    if (confirm('¿Estás seguro de que deseas cancelar esta cita?')) {
        showDashboardNotification('Cita cancelada exitosamente.', 'success');

        // Simular eliminación
        setTimeout(() => {
            appointmentCard.remove();
        }, 500);
    }
}

// Reagendar cita
function rescheduleAppointment(appointmentCard) {
    // Cambiar a sección de agendar cita
    document.querySelectorAll('.dashboard-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById('appointments-section').classList.add('active');

    // Actualizar navegación activa
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById('nav-appointments').classList.add('active');

    showDashboardNotification('Selecciona nueva fecha y hora para reagendar tu cita.', 'info');
}

// Navegación del usuario
function initUserNavigation() {
    // Perfil
    document.getElementById('profileBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        showSection('profile');
    });

    // Configuración
    document.getElementById('settingsBtn')?.addEventListener('click', function(e) {
        e.preventDefault();
        showSection('profile'); // Por ahora lleva al perfil
    });

    // Cerrar sesión
    document.getElementById('logoutBtn')?.addEventListener('click', function(e) {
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

// Cerrar sesión con animación mejorada
function logout() {
    // Crear modal de confirmación personalizado
    const modal = createLogoutModal();

    // Mostrar modal
    document.body.appendChild(modal);

    setTimeout(() => {
        modal.classList.add('show');
    }, 10);

    // Manejar botones del modal
    const confirmBtn = modal.querySelector('.btn-confirm-logout');
    const cancelBtn = modal.querySelector('.btn-cancel-logout');

    confirmBtn.addEventListener('click', () => {
        performLogout();
        closeModal(modal);
    });

    cancelBtn.addEventListener('click', () => {
        closeModal(modal);
    });

    // Cerrar al hacer clic fuera
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal);
        }
    });
}

function createLogoutModal() {
    const modal = document.createElement('div');
    modal.className = 'logout-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;

    modal.innerHTML = `
        <div class="logout-modal-content" style="
            background: white;
            border-radius: 16px;
            padding: 2rem;
            max-width: 400px;
            width: 90%;
            text-align: center;
            transform: scale(0.8);
            transition: transform 0.3s ease;
        ">
            <div class="logout-icon" style="
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, #EF4444, #DC2626);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 1.5rem;
                font-size: 2rem;
                color: white;
            ">
                <i class="fas fa-sign-out-alt"></i>
            </div>

            <h3 style="color: #1f2937; margin-bottom: 1rem; font-size: 1.5rem;">¿Cerrar sesión?</h3>

            <p style="color: #6b7280; margin-bottom: 2rem; line-height: 1.6;">
                Se cerrará tu sesión actual. ¿Estás seguro de que deseas continuar?
            </p>

            <div class="logout-actions" style="display: flex; gap: 1rem; justify-content: center;">
                <button class="btn btn-secondary btn-cancel-logout" style="
                    padding: 0.75rem 2rem;
                    background: #f3f4f6;
                    color: #374151;
                    border: none;
                    border-radius: 8px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s ease;
                ">
                    Cancelar
                </button>
                <button class="btn btn-danger btn-confirm-logout" style="
                    padding: 0.75rem 2rem;
                    background: #EF4444;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.2s ease;
                ">
                    Cerrar Sesión
                </button>
            </div>
        </div>
    `;

    return modal;
}

function closeModal(modal) {
    modal.classList.remove('show');
    setTimeout(() => {
        if (modal.parentNode) {
            modal.parentNode.removeChild(modal);
        }
    }, 300);
}

function performLogout() {
    // Mostrar notificación de cierre
    showDashboardNotification('Cerrando sesión...', 'info');

    // Simular limpieza de datos de sesión
    setTimeout(() => {
        // Limpiar localStorage (si se usa para sesión)
        if (localStorage.getItem('userSession')) {
            localStorage.removeItem('userSession');
        }

        // Limpiar sessionStorage
        if (sessionStorage.getItem('currentUser')) {
            sessionStorage.removeItem('currentUser');
        }

        showDashboardNotification('Sesión cerrada exitosamente.', 'success');

        // Redirigir después de un breve delay
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }, 800);
}

// Usar el sistema de notificaciones mejorado
function showDashboardNotification(message, type = 'info', duration = 5000) {
    return notifications.show(message, type, duration);
}

// Función global para mostrar pasos (necesaria para el HTML)
function showStep(step) {
    let currentStep = step;
    const totalSteps = 3;

    // Ocultar todos los pasos
    document.querySelectorAll('.step-content').forEach(content => {
        content.style.display = 'none';
    });

    // Mostrar paso actual
    document.getElementById(`step-${step}-content`).style.display = 'block';

    // Actualizar indicadores de pasos
    document.querySelectorAll('.step').forEach((stepEl, index) => {
        if (index + 1 <= step) {
            stepEl.classList.add('active');
        } else {
            stepEl.classList.remove('active');
        }
    });

    // Mostrar botón siguiente solo en pasos intermedios
    const nextBtn = document.getElementById('next-step');
    if (nextBtn) {
        nextBtn.style.display = step < totalSteps ? 'flex' : 'none';
    }
}

// Placeholder functions para funcionalidades futuras
function loadUserProfile() {
    // Cargar datos del perfil del usuario
    console.log('Cargando perfil del usuario...');
}

function updateUserProfile() {
    // Actualizar datos del perfil
    console.log('Actualizando perfil del usuario...');
}

function loadAppointmentHistory() {
    // Cargar historial completo de citas
    console.log('Cargando historial de citas...');
}

// Inicializar funcionalidades adicionales cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Cargar perfil si estamos en esa sección
    if (document.getElementById('profile-section')) {
        loadUserProfile();
    }
});