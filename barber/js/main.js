// BarberConnect - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar todas las funcionalidades
        initNavigation();
        initScrollEffects();
        initContactForm();
        initAnimations();
        initLazyLoading();
        initPerformanceOptimizations();
});

// Navegación móvil
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });

        // Cerrar menú al hacer clic en un enlace
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }
}

// Efectos de scroll
function initScrollEffects() {
    const header = document.querySelector('.header');
    let lastScrollTop = 0;

    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

        // Efecto de header al hacer scroll
        if (scrollTop > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // Ocultar/mostrar header según dirección del scroll
        if (scrollTop > lastScrollTop && scrollTop > 200) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }

        lastScrollTop = scrollTop;

        // Animación de elementos al hacer scroll
        animateOnScroll();
    });
}

// Animación de elementos al hacer scroll
function animateOnScroll() {
    const elements = document.querySelectorAll('.service-card, .about-content, .contact-content');

    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < window.innerHeight - elementVisible) {
            element.classList.add('animated');
        }
    });
}

// Formulario de contacto
function initContactForm() {
    const contactForm = document.querySelector('.contact .form');

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Obtener datos del formulario
            const formData = new FormData(this);
            const name = this.querySelector('input[type="text"]').value;
            const email = this.querySelector('input[type="email"]').value;
            const phone = this.querySelector('input[type="tel"]').value;
            const message = this.querySelector('textarea').value;

            // Validación básica
            if (!name || !email || !phone || !message) {
                showNotification('Por favor, complete todos los campos.', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showNotification('Por favor, ingrese un correo electrónico válido.', 'error');
                return;
            }

            // Simular envío del formulario
            showNotification('Enviando mensaje...', 'info');

            setTimeout(() => {
                showNotification('¡Mensaje enviado correctamente! Nos pondremos en contacto pronto.', 'success');
                this.reset();
            }, 1500);
        });
    }
}

// Validación de email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Sistema avanzado de notificaciones
class NotificationManager {
    constructor() {
        this.notifications = [];
        this.container = null;
        this.maxNotifications = 4;
        this.init();
    }

    init() {
        // Crear contenedor de notificaciones
        this.container = document.createElement('div');
        this.container.className = 'notification-container';
        this.container.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 400px;
        `;
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', duration = 5000, canClose = true) {
        // Remover exceso de notificaciones
        this.cleanup();

        // Crear notificación
        const notification = this.createNotification(message, type, canClose);

        // Agregar al contenedor
        this.container.appendChild(notification);

        // Animar entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        // Programar auto-remoción
        if (duration > 0) {
            setTimeout(() => {
                this.remove(notification);
            }, duration);
        }

        return notification;
    }

    createNotification(message, type, canClose) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 1rem 1.25rem;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
            transform: translateX(100%);
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            opacity: 0;
            position: relative;
            overflow: hidden;
            min-height: 50px;
            display: flex;
            align-items: center;
            gap: 0.75rem;
            font-weight: 500;
            font-size: 0.9rem;
        `;

        // Agregar ícono según tipo
        const icon = this.getNotificationIcon(type);
        notification.innerHTML = `
            <div class="notification-icon" style="flex-shrink: 0;">
                <i class="fas fa-${icon}" style="font-size: 1.1rem;"></i>
            </div>
            <div class="notification-message" style="flex: 1; line-height: 1.4;">
                ${message}
            </div>
            ${canClose ? `
                <button class="notification-close" style="
                    background: none;
                    border: none;
                    color: rgba(255,255,255,0.8);
                    cursor: pointer;
                    font-size: 1.2rem;
                    padding: 0.25rem;
                    border-radius: 50%;
                    transition: all 0.2s ease;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 24px;
                    height: 24px;
                " title="Cerrar">
                    <i class="fas fa-times"></i>
                </button>
            ` : ''}
        `;

        // Event listeners
        if (canClose) {
            const closeBtn = notification.querySelector('.notification-close');
            closeBtn.addEventListener('click', () => this.remove(notification));
            closeBtn.addEventListener('mouseenter', () => closeBtn.style.background = 'rgba(255,255,255,0.2)');
            closeBtn.addEventListener('mouseleave', () => closeBtn.style.background = 'none');
        }

        // Pausar auto-remoción al hacer hover
        notification.addEventListener('mouseenter', () => {
            clearTimeout(notification.timer);
        });

        notification.addEventListener('mouseleave', () => {
            if (notification.duration > 0) {
                notification.timer = setTimeout(() => {
                    this.remove(notification);
                }, notification.duration);
            }
        });

        return notification;
    }

    remove(notification) {
        if (!notification || !notification.parentNode) return;

        notification.classList.remove('show');
        notification.style.transform = 'translateX(100%)';
        notification.style.opacity = '0';

        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 400);
    }

    cleanup() {
        const notifications = this.container.querySelectorAll('.notification');
        if (notifications.length >= this.maxNotifications) {
            // Remover las más antiguas
            for (let i = 0; i < notifications.length - this.maxNotifications + 1; i++) {
                this.remove(notifications[i]);
            }
        }
    }

    getNotificationColor(type) {
        const colors = {
            'success': '#10B981',
            'error': '#EF4444',
            'warning': '#F59E0B',
            'info': '#3B82F6'
        };
        return colors[type] || colors.info;
    }

    getNotificationIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // Métodos de conveniencia
    success(message, duration) { return this.show(message, 'success', duration); }
    error(message, duration) { return this.show(message, 'error', duration); }
    warning(message, duration) { return this.show(message, 'warning', duration); }
    info(message, duration) { return this.show(message, 'info', duration); }
}

// Crear instancia global de notificaciones
const notifications = new NotificationManager();

function getNotificationColor(type) {
    const colors = {
        'success': '#27AE60',
        'error': '#E74C3C',
        'warning': '#F39C12',
        'info': '#3498DB'
    };
    return colors[type] || colors.info;
}

// Smooth scroll para enlaces internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Efecto de carga diferida para imágenes
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Contador animado para estadísticas
function initCounters() {
    const counters = document.querySelectorAll('.counter');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = parseInt(counter.getAttribute('data-duration')) || 2000;

                animateCounter(counter, 0, target, duration);
                counterObserver.unobserve(counter);
            }
        });
    });

    counters.forEach(counter => counterObserver.observe(counter));
}

function animateCounter(element, start, end, duration) {
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);

        const current = Math.floor(progress * (end - start) + start);
        element.textContent = current;

        if (progress < 1) {
            requestAnimationFrame(animation);
        }
    }

    requestAnimationFrame(animation);
}

// Inicializar contadores cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initCounters);

// Optimizaciones de rendimiento
function initPerformanceOptimizations() {
    // Debounce para eventos de scroll
    let scrollTimer;
    const optimizedScrollHandler = () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
            // Ejecutar efectos de scroll optimizados
            requestAnimationFrame(animateOnScroll);
        }, 16);
    };

    window.addEventListener('scroll', optimizedScrollHandler, { passive: true });

    // Preload de recursos críticos
    preloadCriticalResources();

    // Optimizar formularios
    optimizeForms();

    // Service Worker para caché (si es soportado)
    if ('serviceWorker' in navigator) {
        registerServiceWorker();
    }
}

// Preload de recursos críticos
function preloadCriticalResources() {
    const criticalImages = [
        'assets/logo.svg',
        'assets/barber-hero.svg'
    ];

    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
    });
}

// Optimizar formularios
function optimizeForms() {
    const forms = document.querySelectorAll('form');

    forms.forEach(form => {
        // Agregar validación mejorada
        form.addEventListener('input', function(e) {
            const field = e.target;
            if (field.checkValidity && !field.checkValidity()) {
                field.classList.add('invalid');
            } else {
                field.classList.remove('invalid');
            }
        });

        // Mejorar UX en envío
        form.addEventListener('submit', function(e) {
            const submitBtn = form.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.classList.add('loading');
            }
        });
    });
}

// Registrar Service Worker para caché offline
function registerServiceWorker() {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registrado: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registro fallido: ', registrationError);
            });
    });
}

// Agregar estilos CSS para elementos animados
const animationStyles = document.createElement('style');
animationStyles.textContent = `
    .service-card, .about-content, .contact-content {
        opacity: 0;
        transform: translateY(30px);
        transition: opacity 0.6s ease, transform 0.6s ease;
    }

    .service-card.animated, .about-content.animated, .contact-content.animated {
        opacity: 1;
        transform: translateY(0);
    }

    .header.scrolled {
        background: rgba(255, 255, 255, 0.98);
        box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
    }

    .nav-menu.active {
        display: flex;
        position: fixed;
        top: 100%;
        left: 0;
        width: 100%;
        height: calc(100vh - 80px);
        background: white;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 2rem;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .hamburger.active span:nth-child(1) {
        transform: rotate(-45deg) translate(-5px, 6px);
    }

    .hamburger.active span:nth-child(2) {
        opacity: 0;
    }

    .hamburger.active span:nth-child(3) {
        transform: rotate(45deg) translate(-5px, -6px);
    }
`;
document.head.appendChild(animationStyles);