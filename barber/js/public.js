// BarberConnect - Public Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidades de la página pública
    initPublicPage();

    // Inicializar navegación móvil
    initMobileNavigation();

    // Inicializar efectos de scroll
    initScrollEffects();

    // Inicializar galería
    initGallery();

    // Inicializar animaciones
    initAnimations();

    // Inicializar mapa
    initMap();

    // Inicializar testimonios
    initTestimonials();
});

// Inicializar página pública
function initPublicPage() {
    // Cargar datos dinámicos
    loadDynamicContent();

    // Inicializar contadores
    initCounters();

    // Inicializar efectos de carga
    initLoadingEffects();
}

// Navegación móvil
function initMobileNavigation() {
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
    const elements = document.querySelectorAll('.service-public-card, .team-member, .testimonial-card');

    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < window.innerHeight - elementVisible) {
            element.classList.add('fade-in-up');
        }
    });
}

// Inicializar galería
function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');

    galleryItems.forEach(item => {
        item.addEventListener('click', function() {
            openGalleryModal(this);
        });
    });

    // Botón cargar más
    document.getElementById('load-more-gallery')?.addEventListener('click', loadMoreGallery);
}

// Abrir modal de galería
function openGalleryModal(galleryItem) {
    const imgSrc = galleryItem.querySelector('.gallery-img').src;
    const title = galleryItem.querySelector('h4')?.textContent || 'Trabajo destacado';

    // Crear modal de galería
    const modal = document.createElement('div');
    modal.className = 'gallery-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;

    modal.innerHTML = `
        <div class="gallery-modal-content" style="
            position: relative;
            max-width: 90%;
            max-height: 90%;
        ">
            <img src="${imgSrc}" alt="${title}" style="
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
                border-radius: 8px;
            ">
            <button class="gallery-modal-close" style="
                position: absolute;
                top: -50px;
                right: 0;
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                font-size: 2rem;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: 50%;
                transition: background 0.3s ease;
            ">&times;</button>
            <div class="gallery-modal-caption" style="
                position: absolute;
                bottom: -60px;
                left: 0;
                right: 0;
                text-align: center;
                color: white;
                font-size: 1.2rem;
                font-weight: 600;
            ">${title}</div>
        </div>
    `;

    document.body.appendChild(modal);

    // Animar entrada
    setTimeout(() => {
        modal.style.opacity = '1';
    }, 10);

    // Cerrar modal
    const closeModal = () => {
        modal.style.opacity = '0';
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    };

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    modal.querySelector('.gallery-modal-close').addEventListener('click', closeModal);

    // Cerrar con tecla Escape
    const handleKeyPress = (e) => {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', handleKeyPress);
        }
    };
    document.addEventListener('keydown', handleKeyPress);
}

// Cargar más elementos de galería
function loadMoreGallery() {
    const btn = document.getElementById('load-more-gallery');
    const originalText = btn.innerHTML;

    // Mostrar loading
    btn.innerHTML = '<div class="spinner"></div> Cargando...';
    btn.disabled = true;

    // Simular carga de más imágenes
    setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
        notifications.success('Más trabajos cargados exitosamente');
    }, 1500);
}

// Inicializar mapa
function initMap() {
    // En producción, inicializar Google Maps real
    const mapContainer = document.querySelector('.map-container');

    if (mapContainer) {
        // Placeholder para mapa
        setTimeout(() => {
            console.log('Mapa inicializado en ubicación: Calle Principal 123');
        }, 1000);
    }
}

// Función global para abrir Google Maps
function openGoogleMaps() {
    const address = encodeURIComponent('Calle Principal 123, Centro, Ciudad');
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${address}`;

    // Abrir en nueva ventana
    window.open(googleMapsUrl, '_blank');

    // O alternativamente, mostrar notificación
    notifications.info('Abriendo Google Maps con la ubicación de Cavalheiro Club...');
}

// Inicializar testimonios
function initTestimonials() {
    // En producción, cargar testimonios reales desde servidor
    loadTestimonialsData();
}

// Cargar datos de testimonios
function loadTestimonialsData() {
    // Simular carga de testimonios
    const testimonials = [
        {
            name: 'María González',
            location: 'Cliente VIP',
            rating: 5,
            message: 'Increíble experiencia en Cavalheiro Club. Carlos es un verdadero artista con las tijeras. El ambiente es sofisticado y el servicio es impecable.',
            date: 'Hace 2 semanas'
        },
        {
            name: 'José Martínez',
            location: 'Cliente Regular',
            rating: 5,
            message: 'El combo ejecutivo es espectacular. Sales como nuevo. Los productos que usan son de primera calidad.',
            date: 'Hace 1 semana'
        }
    ];

    // En producción, renderizar testimonios dinámicamente
}

// Inicializar animaciones
function initAnimations() {
    // Agregar estilos CSS para animaciones
    const animationStyles = document.createElement('style');
    animationStyles.textContent = `
        .service-public-card,
        .team-member,
        .testimonial-card {
            opacity: 0;
            transform: translateY(30px);
        }

        .service-public-card.animate,
        .team-member.animate,
        .testimonial-card.animate {
            opacity: 1;
            transform: translateY(0);
            transition: all 0.6s ease-out;
        }

        .gallery-item {
            opacity: 0;
            transform: scale(0.9);
        }

        .gallery-item.animate {
            opacity: 1;
            transform: scale(1);
            transition: all 0.5s ease-out;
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

    // Animar elementos visibles
    setTimeout(() => {
        document.querySelectorAll('.service-public-card, .team-member, .testimonial-card, .gallery-item').forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('animate');
            }, index * 100);
        });
    }, 500);
}

// Inicializar contadores
function initCounters() {
    const counters = document.querySelectorAll('.stat-number, .rating-number');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.textContent.replace(/[^0-9]/g, ''));
                const duration = 2000;

                animateCounter(counter, 0, target, duration);
                counterObserver.unobserve(counter);
            }
        });
    });

    counters.forEach(counter => counterObserver.observe(counter));
}

// Animar contador
function animateCounter(element, start, end, duration) {
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);

        const current = Math.floor(progress * (end - start) + start);

        // Mantener formato original
        const originalText = element.textContent;
        const numberText = originalText.replace(/[0-9,]+/, current.toLocaleString());

        element.textContent = numberText;

        if (progress < 1) {
            requestAnimationFrame(animation);
        }
    }

    requestAnimationFrame(animation);
}

// Cargar contenido dinámico
function loadDynamicContent() {
    // Cargar estadísticas del negocio
    loadBusinessStats();

    // Cargar servicios destacados
    loadFeaturedServices();

    // Cargar testimonios recientes
    loadRecentTestimonials();
}

// Cargar estadísticas del negocio
function loadBusinessStats() {
    // Simular carga de estadísticas
    const stats = {
        clientsServed: 500,
        yearsExperience: 8,
        servicesCompleted: 2500,
        averageRating: 4.9
    };

    // En producción, actualizar elementos con estos datos
}

// Cargar servicios destacados
function loadFeaturedServices() {
    // En producción, destacar servicios más populares
}

// Cargar testimonios recientes
function loadRecentTestimonials() {
    // En producción, cargar últimos 4 testimonios
}

// Efectos de carga
function initLoadingEffects() {
    // Agregar efectos de carga para imágenes
    const images = document.querySelectorAll('img');

    images.forEach(img => {
        if (!img.complete) {
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease';

            img.addEventListener('load', function() {
                this.style.opacity = '1';
            });
        }
    });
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

// Funcionalidad de contacto rápido
document.addEventListener('click', function(e) {
    if (e.target.closest('.btn-cta')) {
        const btn = e.target.closest('.btn-cta');

        if (btn.href && btn.href.includes('tel:')) {
            // Llamada telefónica
            notifications.info('Iniciando llamada a Cavalheiro Club...');
        } else if (btn.href && btn.href.includes('register.html')) {
            // Agendar cita
            notifications.success('Redirigiendo a agendar cita...');
        }
    }
});

// Efectos de parallax (opcional)
function initParallaxEffects() {
    const heroImage = document.querySelector('.hero-public-img');

    if (heroImage) {
        window.addEventListener('scroll', function() {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;

            heroImage.style.transform = `translateY(${parallax}px)`;
        });
    }
}

// Inicializar efectos de parallax
document.addEventListener('DOMContentLoaded', function() {
    // Solo en desktop para mejor rendimiento
    if (window.innerWidth > 768) {
        initParallaxEffects();
    }
});

// Optimizaciones de rendimiento
function initPerformanceOptimizations() {
    // Lazy loading para imágenes de galería
    const galleryImages = document.querySelectorAll('.gallery-img');

    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });

        galleryImages.forEach(img => imageObserver.observe(img));
    }
}

// Inicializar optimizaciones
document.addEventListener('DOMContentLoaded', initPerformanceOptimizations);

// Sistema de reservas rápidas
function initQuickBooking() {
    const bookButtons = document.querySelectorAll('[href*="register.html"]');

    bookButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            // En producción, pre-seleccionar servicio basado en contexto
            const serviceCard = this.closest('.service-public-card');
            if (serviceCard) {
                const serviceName = serviceCard.querySelector('h3')?.textContent;
                if (serviceName) {
                    // Guardar servicio seleccionado para después
                    sessionStorage.setItem('selectedService', serviceName);
                }
            }
        });
    });
}

// Inicializar reservas rápidas
document.addEventListener('DOMContentLoaded', initQuickBooking);

// Información de ubicación mejorada
function showLocationDetails() {
    const locationItems = document.querySelectorAll('.location-item');

    locationItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(5px)';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
        });
    });
}

// Inicializar detalles de ubicación
document.addEventListener('DOMContentLoaded', showLocationDetails);

// Estadísticas animadas
function animateStats() {
    const statsSection = document.querySelector('.testimonials-stats');

    if (statsSection) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-stats');
                    observer.unobserve(entry.target);
                }
            });
        });

        observer.observe(statsSection);
    }
}

// Inicializar animaciones de estadísticas
document.addEventListener('DOMContentLoaded', animateStats);

// Placeholder functions para funcionalidades futuras
function loadMoreTestimonials() {
    // Cargar más testimonios con paginación
    console.log('Cargando más testimonios...');
}

function filterServices(category) {
    // Filtrar servicios por categoría
    console.log(`Filtrando servicios: ${category}`);
}

function showServiceDetails(serviceId) {
    // Mostrar detalles específicos de un servicio
    console.log(`Mostrando detalles del servicio: ${serviceId}`);
}

function bookService(serviceName, barberName = null) {
    // Iniciar proceso de reserva para servicio específico
    console.log(`Reservando servicio: ${serviceName} con ${barberName || 'cualquier barbero'}`);

    // Redirigir a página de registro con parámetros
    window.location.href = `register.html?service=${encodeURIComponent(serviceName)}&barber=${encodeURIComponent(barberName || '')}`;
}

// Hacer funciones disponibles globalmente
window.openGoogleMaps = openGoogleMaps;
window.bookService = bookService;