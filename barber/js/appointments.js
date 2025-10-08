// BarberConnect - Appointments Module

class AppointmentManager {
    constructor() {
        this.appointments = [];
        this.services = [];
        this.barbers = [];
        this.currentFilters = {};
    }

    // =====================================
    // MÉTODOS PÚBLICOS
    // =====================================

    // Inicializar módulo
    async init() {
        try {
            await this.loadServices();
            await this.loadUserAppointments();
            this.setupEventListeners();
            this.updateUI();
        } catch (error) {
            console.error('Error inicializando módulo de citas:', error);
            showNotification('Error al cargar datos de citas', 'error');
        }
    }

    // Crear nueva cita
    async createAppointment(appointmentData) {
        try {
            const response = await api.createAppointment(appointmentData);
            showNotification('Cita creada exitosamente', 'success');
            await this.loadUserAppointments(); // Recargar lista
            return response;
        } catch (error) {
            console.error('Error creando cita:', error);
            showNotification(error.message || 'Error al crear la cita', 'error');
            throw error;
        }
    }

    // Cancelar cita
    async cancelAppointment(appointmentId, reason) {
        try {
            await api.cancelAppointment(appointmentId, reason);
            showNotification('Cita cancelada exitosamente', 'success');
            await this.loadUserAppointments(); // Recargar lista
        } catch (error) {
            console.error('Error cancelando cita:', error);
            showNotification(error.message || 'Error al cancelar la cita', 'error');
            throw error;
        }
    }

    // Confirmar cita
    async confirmAppointment(appointmentId, notes = '') {
        try {
            await api.confirmAppointment(appointmentId, notes);
            showNotification('Cita confirmada exitosamente', 'success');
            await this.loadUserAppointments(); // Recargar lista
        } catch (error) {
            console.error('Error confirmando cita:', error);
            showNotification(error.message || 'Error al confirmar la cita', 'error');
            throw error;
        }
    }

    // =====================================
    // MÉTODOS PRIVADOS
    // =====================================

    // Cargar servicios disponibles
    async loadServices() {
        try {
            const response = await api.getServices({ isActive: true });
            this.services = response.data || response;
        } catch (error) {
            console.error('Error cargando servicios:', error);
            this.services = [];
        }
    }

    // Cargar citas del usuario
    async loadUserAppointments() {
        try {
            const response = await api.getUserAppointments(this.currentFilters);
            this.appointments = response.data || response;
            this.updateAppointmentsUI();
        } catch (error) {
            console.error('Error cargando citas:', error);
            this.appointments = [];
            this.updateAppointmentsUI();
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Filtros de citas
        const statusFilter = document.getElementById('appointment-status-filter');
        const dateFromFilter = document.getElementById('date-from-filter');
        const dateToFilter = document.getElementById('date-to-filter');

        if (statusFilter) {
            statusFilter.addEventListener('change', () => {
                this.currentFilters.status = statusFilter.value || undefined;
                this.loadUserAppointments();
            });
        }

        if (dateFromFilter) {
            dateFromFilter.addEventListener('change', () => {
                this.currentFilters.dateFrom = dateFromFilter.value || undefined;
                this.loadUserAppointments();
            });
        }

        if (dateToFilter) {
            dateToFilter.addEventListener('change', () => {
                this.currentFilters.dateTo = dateToFilter.value || undefined;
                this.loadUserAppointments();
            });
        }

        // Botón de nueva cita
        const newAppointmentBtn = document.getElementById('new-appointment-btn');
        if (newAppointmentBtn) {
            newAppointmentBtn.addEventListener('click', () => {
                this.showAppointmentModal();
            });
        }
    }

    // Actualizar UI de citas
    updateAppointmentsUI() {
        const appointmentsContainer = document.getElementById('appointments-container');
        const appointmentsList = document.getElementById('appointments-list');
        const noAppointmentsMessage = document.getElementById('no-appointments');

        if (!appointmentsContainer) return;

        if (this.appointments.length === 0) {
            appointmentsContainer.innerHTML = `
                <div class="no-appointments" id="no-appointments">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No tienes citas programadas</h3>
                    <p>¿Te gustaría agendar una nueva cita?</p>
                    <button class="btn btn-primary" onclick="appointmentManager.showAppointmentModal()">
                        <i class="fas fa-plus"></i> Agendar Cita
                    </button>
                </div>
            `;
            return;
        }

        if (appointmentsList) {
            appointmentsList.innerHTML = this.appointments.map(appointment =>
                this.createAppointmentCard(appointment)
            ).join('');

            // Agregar event listeners a botones de acción
            this.appointments.forEach(appointment => {
                this.setupAppointmentActions(appointment);
            });
        }

        // Ocultar mensaje de no hay citas
        if (noAppointmentsMessage) {
            noAppointmentsMessage.style.display = 'none';
        }
    }

    // Crear tarjeta de cita
    createAppointmentCard(appointment) {
        const service = this.services.find(s => s.id === appointment.serviceId);
        const statusClass = this.getStatusClass(appointment.status);
        const statusText = this.getStatusText(appointment.status);

        return `
            <div class="appointment-card" data-id="${appointment.id}">
                <div class="appointment-header">
                    <div class="appointment-service">
                        <h4>${service ? service.name : 'Servicio'}</h4>
                        <span class="appointment-date">${formatDate(appointment.dateTime)}</span>
                    </div>
                    <div class="appointment-status ${statusClass}">
                        <i class="fas fa-${this.getStatusIcon(appointment.status)}"></i>
                        ${statusText}
                    </div>
                </div>

                <div class="appointment-details">
                    <div class="appointment-info">
                        <p><i class="fas fa-map-marker-alt"></i> ${appointment.barberName || 'Barbero asignado'}</p>
                        ${appointment.notes ? `<p><i class="fas fa-sticky-note"></i> ${appointment.notes}</p>` : ''}
                        ${appointment.price ? `<p class="appointment-price">${formatPrice(appointment.price)}</p>` : ''}
                    </div>
                </div>

                <div class="appointment-actions">
                    ${this.getAppointmentActions(appointment)}
                </div>
            </div>
        `;
    }

    // Obtener acciones disponibles según estado de la cita
    getAppointmentActions(appointment) {
        const actions = [];

        switch (appointment.status) {
            case 'PENDING':
                actions.push(`
                    <button class="btn btn-success" onclick="appointmentManager.confirmAppointment('${appointment.id}')">
                        <i class="fas fa-check"></i> Confirmar
                    </button>
                    <button class="btn btn-secondary" onclick="appointmentManager.rescheduleAppointment('${appointment.id}')">
                        <i class="fas fa-calendar-alt"></i> Reprogramar
                    </button>
                    <button class="btn btn-danger" onclick="appointmentManager.cancelAppointment('${appointment.id}')">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                `);
                break;
            case 'CONFIRMED':
                actions.push(`
                    <button class="btn btn-secondary" onclick="appointmentManager.rescheduleAppointment('${appointment.id}')">
                        <i class="fas fa-calendar-alt"></i> Reprogramar
                    </button>
                    <button class="btn btn-danger" onclick="appointmentManager.cancelAppointment('${appointment.id}')">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                `);
                break;
            case 'COMPLETED':
                actions.push(`
                    <button class="btn btn-primary" onclick="appointmentManager.viewAppointmentDetails('${appointment.id}')">
                        <i class="fas fa-eye"></i> Ver Detalles
                    </button>
                    <button class="btn btn-success" onclick="appointmentManager.bookAgain('${appointment.id}')">
                        <i class="fas fa-redo"></i> Agendar de Nuevo
                    </button>
                `);
                break;
            default:
                actions.push(`
                    <button class="btn btn-primary" onclick="appointmentManager.viewAppointmentDetails('${appointment.id}')">
                        <i class="fas fa-eye"></i> Ver Detalles
                    </button>
                `);
        }

        return actions.join('');
    }

    // Configurar acciones de cita
    setupAppointmentActions(appointment) {
        // Los botones ya tienen los onclick handlers en el HTML
        // Aquí puedes agregar lógica adicional si es necesario
    }

    // Mostrar modal de nueva cita
    showAppointmentModal() {
        // Crear modal de nueva cita
        const modal = this.createAppointmentModal();
        document.body.appendChild(modal);

        // Inicializar modal
        this.initAppointmentModal(modal);
    }

    // Crear modal de nueva cita
    createAppointmentModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-calendar-plus"></i> Agendar Nueva Cita</h3>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <form class="appointment-form" id="newAppointmentForm">
                    <div class="form-group">
                        <label for="appointment-service">Servicio:</label>
                        <select id="appointment-service" required>
                            <option value="">Seleccionar servicio...</option>
                            ${this.services.map(service =>
                                `<option value="${service.id}">${service.name} - ${formatPrice(service.price)}</option>`
                            ).join('')}
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="appointment-date">Fecha y Hora:</label>
                        <input type="datetime-local" id="appointment-date" required>
                    </div>

                    <div class="form-group">
                        <label for="appointment-barber">Barbero (opcional):</label>
                        <select id="appointment-barber">
                            <option value="">Cualquier barbero disponible</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="appointment-notes">Notas adicionales:</label>
                        <textarea id="appointment-notes" rows="3" placeholder="Información adicional para el barbero..."></textarea>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">
                            Cancelar
                        </button>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-calendar-check"></i> Agendar Cita
                        </button>
                    </div>
                </form>
            </div>
        `;

        return modal;
    }

    // Inicializar modal de nueva cita
    initAppointmentModal(modal) {
        const form = modal.querySelector('#newAppointmentForm');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                serviceId: form.querySelector('#appointment-service').value,
                dateTime: form.querySelector('#appointment-date').value,
                barberId: form.querySelector('#appointment-barber').value || undefined,
                notes: form.querySelector('#appointment-notes').value || undefined
            };

            // Validar datos
            if (!formData.serviceId || !formData.dateTime) {
                showNotification('Por favor, complete todos los campos requeridos.', 'error');
                return;
            }

            try {
                await this.createAppointment(formData);
                modal.remove();
            } catch (error) {
                // Error ya manejado en createAppointment
            }
        });

        // Cargar barberos disponibles cuando se selecciona fecha y servicio
        const serviceSelect = form.querySelector('#appointment-service');
        const dateInput = form.querySelector('#appointment-date');

        [serviceSelect, dateInput].forEach(element => {
            element.addEventListener('change', () => {
                if (serviceSelect.value && dateInput.value) {
                    this.loadAvailableBarbers(serviceSelect.value, dateInput.value);
                }
            });
        });
    }

    // Cargar barberos disponibles
    async loadAvailableBarbers(serviceId, dateTime) {
        try {
            const response = await api.getBarberAvailability(dateTime, serviceId);
            const barberSelect = document.getElementById('appointment-barber');

            if (barberSelect && response.availableBarbers) {
                barberSelect.innerHTML = `
                    <option value="">Cualquier barbero disponible</option>
                    ${response.availableBarbers.map(barber =>
                        `<option value="${barber.id}">${barber.name}</option>`
                    ).join('')}
                `;
            }
        } catch (error) {
            console.error('Error cargando barberos disponibles:', error);
        }
    }

    // =====================================
    // UTILIDADES
    // =====================================

    // Obtener clase CSS según estado
    getStatusClass(status) {
        const statusClasses = {
            'PENDING': 'status-pending',
            'CONFIRMED': 'status-confirmed',
            'IN_PROGRESS': 'status-progress',
            'COMPLETED': 'status-completed',
            'CANCELLED': 'status-cancelled'
        };
        return statusClasses[status] || 'status-unknown';
    }

    // Obtener texto según estado
    getStatusText(status) {
        const statusTexts = {
            'PENDING': 'Pendiente',
            'CONFIRMED': 'Confirmada',
            'IN_PROGRESS': 'En Progreso',
            'COMPLETED': 'Completada',
            'CANCELLED': 'Cancelada'
        };
        return statusTexts[status] || 'Desconocido';
    }

    // Obtener ícono según estado
    getStatusIcon(status) {
        const statusIcons = {
            'PENDING': 'clock',
            'CONFIRMED': 'check-circle',
            'IN_PROGRESS': 'cog',
            'COMPLETED': 'check-double',
            'CANCELLED': 'times-circle'
        };
        return statusIcons[status] || 'question-circle';
    }

    // Actualizar UI general
    updateUI() {
        // Actualizar contadores, estadísticas, etc.
        this.updateAppointmentStats();
    }

    // Actualizar estadísticas de citas
    updateAppointmentStats() {
        const statsContainer = document.getElementById('appointment-stats');
        if (!statsContainer) return;

        const stats = {
            total: this.appointments.length,
            pending: this.appointments.filter(a => a.status === 'PENDING').length,
            confirmed: this.appointments.filter(a => a.status === 'CONFIRMED').length,
            completed: this.appointments.filter(a => a.status === 'COMPLETED').length
        };

        statsContainer.innerHTML = `
            <div class="stat-item">
                <span class="stat-number">${stats.total}</span>
                <span class="stat-label">Total</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${stats.pending}</span>
                <span class="stat-label">Pendientes</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${stats.confirmed}</span>
                <span class="stat-label">Confirmadas</span>
            </div>
            <div class="stat-item">
                <span class="stat-number">${stats.completed}</span>
                <span class="stat-label">Completadas</span>
            </div>
        `;
    }
}

// Crear instancia global
const appointmentManager = new AppointmentManager();

// =====================================
// FUNCIONES GLOBALES DE CONVENIENCIA
// =====================================

// Función para mostrar modal de nueva cita
function showAppointmentModal() {
    appointmentManager.showAppointmentModal();
}

// Función para confirmar cita
function confirmAppointment(appointmentId) {
    if (confirm('¿Estás seguro de que deseas confirmar esta cita?')) {
        appointmentManager.confirmAppointment(appointmentId);
    }
}

// Función para cancelar cita
function cancelAppointment(appointmentId) {
    const reason = prompt('Por favor, ingresa el motivo de la cancelación:');
    if (reason && reason.trim()) {
        appointmentManager.cancelAppointment(appointmentId, reason.trim());
    }
}

// Función para reprogramar cita
function rescheduleAppointment(appointmentId) {
    // Implementar modal de reprogramación
    showNotification('Funcionalidad de reprogramación próximamente', 'info');
}

// Función para ver detalles de cita
function viewAppointmentDetails(appointmentId) {
    // Implementar modal de detalles
    showNotification('Funcionalidad de detalles próximamente', 'info');
}

// Función para agendar de nuevo
function bookAgain(appointmentId) {
    // Implementar lógica para agendar servicio nuevamente
    showNotification('Funcionalidad de reagendar próximamente', 'info');
}

// Inicializar módulo cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Solo inicializar si estamos en una página que maneja citas
    if (document.getElementById('appointments-container') ||
        document.getElementById('appointments-list') ||
        document.querySelector('.appointment-card')) {
        appointmentManager.init();
    }
});