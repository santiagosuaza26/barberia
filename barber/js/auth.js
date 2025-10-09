// BarberConnect - Authentication JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar funcionalidades según la página actual
        if (document.getElementById('registerForm')) {
            initRegisterForm();
        }
    
        if (document.getElementById('loginForm')) {
            initLoginForm();
        }
    
        if (document.getElementById('forgot-password-form')) {
            initForgotPasswordForm();
        }
    
        if (document.getElementById('reset-password-form')) {
            initResetPasswordForm();
        }
    
        // Inicializar navegación móvil
        initMobileNavigation();
});

// Inicializar formulario de registro
function initRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    const passwordToggle = document.getElementById('passwordToggle');
    const confirmPasswordToggle = document.getElementById('confirmPasswordToggle');

    // Toggle para mostrar/ocultar contraseña
    if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
            togglePasswordVisibility('password', 'passwordToggle');
        });
    }

    if (confirmPasswordToggle) {
        confirmPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('confirmPassword', 'confirmPasswordToggle');
        });
    }

    // Validación en tiempo real
    setupRealTimeValidation();

    // Manejar envío del formulario
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegisterSubmit(this);
        });
    }
}

// Inicializar formulario de login
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const passwordToggle = document.getElementById('loginPasswordToggle');

    if (passwordToggle) {
        passwordToggle.addEventListener('click', function() {
            togglePasswordVisibility('loginPassword', 'loginPasswordToggle');
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLoginSubmit(this);
        });
    }
}

// Toggle para mostrar/ocultar contraseña
function togglePasswordVisibility(passwordId, toggleId) {
    const passwordInput = document.getElementById(passwordId);
    const toggleBtn = document.getElementById(toggleId);

    if (passwordInput && toggleBtn) {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
        } else {
            passwordInput.type = 'password';
            toggleBtn.innerHTML = '<i class="fas fa-eye"></i>';
        }
    }
}

// Configurar validación en tiempo real
function setupRealTimeValidation() {
    const fields = ['firstName', 'lastName', 'document', 'email', 'phone', 'password', 'confirmPassword'];

    fields.forEach(field => {
        const input = document.getElementById(field);
        if (input) {
            input.addEventListener('blur', function() {
                validateField(field);
            });

            input.addEventListener('input', function() {
                // Limpiar errores al escribir
                clearFieldError(field);

                // Validaciones especiales
                if (field === 'confirmPassword') {
                    validateConfirmPassword();
                }
                if (field === 'password') {
                    updatePasswordStrength();
                }
            });
        }
    });
}

// Validar campo individual
function validateField(fieldName) {
    const input = document.getElementById(fieldName);
    const errorElement = document.getElementById(fieldName + 'Error');

    if (!input || !errorElement) return false;

    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';

    // Validaciones según el campo
    switch (fieldName) {
        case 'firstName':
        case 'lastName':
            if (value.length < 2) {
                isValid = false;
                errorMessage = 'Debe tener al menos 2 caracteres';
            } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value)) {
                isValid = false;
                errorMessage = 'Solo se permiten letras y espacios';
            }
            break;

        case 'document':
            if (value.length < 7) {
                isValid = false;
                errorMessage = 'Documento muy corto';
            } else if (!/^[0-9]+$/.test(value)) {
                isValid = false;
                errorMessage = 'Solo se permiten números';
            }
            break;

        case 'email':
            if (!isValidEmail(value)) {
                isValid = false;
                errorMessage = 'Correo electrónico inválido';
            }
            break;

        case 'phone':
            if (value.length < 10) {
                isValid = false;
                errorMessage = 'Debe tener al menos 10 dígitos';
            } else if (!/^[0-9+()\-\s]+$/.test(value)) {
                isValid = false;
                errorMessage = 'Formato de teléfono inválido';
            }
            break;

        case 'password':
            if (value.length < 8) {
                isValid = false;
                errorMessage = 'Debe tener al menos 8 caracteres';
            }
            break;

        case 'confirmPassword':
            const password = document.getElementById('password').value;
            if (value !== password) {
                isValid = false;
                errorMessage = 'Las contraseñas no coinciden';
            }
            break;
    }

    // Mostrar error o limpiar
    if (!isValid) {
        showFieldError(fieldName, errorMessage);
        return false;
    } else {
        clearFieldError(fieldName);
        return true;
    }
}

// Mostrar error en campo
function showFieldError(fieldName, message) {
    const errorElement = document.getElementById(fieldName + 'Error');
    const input = document.getElementById(fieldName);

    if (errorElement && input) {
        errorElement.textContent = message;
        input.classList.add('error');
    }
}

// Limpiar error de campo
function clearFieldError(fieldName) {
    const errorElement = document.getElementById(fieldName + 'Error');
    const input = document.getElementById(fieldName);

    if (errorElement && input) {
        errorElement.textContent = '';
        input.classList.remove('error');
    }
}

// Actualizar indicador de fuerza de contraseña
function updatePasswordStrength() {
    const password = document.getElementById('password').value;
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    if (!strengthFill || !strengthText) return;

    const strength = calculatePasswordStrength(password);

    // Actualizar barra de progreso
    strengthFill.className = 'strength-fill ' + strength.class;

    // Actualizar texto
    strengthText.textContent = strength.text;
    strengthText.className = 'strength-text strength-' + strength.class;
}

// Calcular fuerza de la contraseña
function calculatePasswordStrength(password) {
    let strength = 0;

    if (password.length >= 8) strength += 1;
    if (password.length >= 12) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;

    if (strength <= 2) {
        return { class: 'very-weak', text: 'Muy débil' };
    } else if (strength <= 3) {
        return { class: 'weak', text: 'Débil' };
    } else if (strength <= 4) {
        return { class: 'medium', text: 'Media' };
    } else if (strength <= 5) {
        return { class: 'strong', text: 'Fuerte' };
    } else {
        return { class: 'very-strong', text: 'Muy fuerte' };
    }
}

// Validar contraseña de confirmación
function validateConfirmPassword() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (confirmPassword && password !== confirmPassword) {
        showFieldError('confirmPassword', 'Las contraseñas no coinciden');
        return false;
    } else {
        clearFieldError('confirmPassword');
        return true;
    }
}

// Manejar envío del formulario de registro
function handleRegisterSubmit(form) {
    const submitBtn = form.querySelector('#registerBtn');
    const originalText = submitBtn.innerHTML;

    // Validar todos los campos
    const fields = ['firstName', 'lastName', 'document', 'email', 'phone', 'password', 'confirmPassword', 'terms'];
    let allValid = true;

    fields.forEach(field => {
        if (field === 'terms') {
            const termsCheckbox = document.getElementById('terms');
            if (!termsCheckbox.checked) {
                showFieldError('terms', 'Debe aceptar los términos y condiciones');
                allValid = false;
            } else {
                clearFieldError('terms');
            }
        } else {
            if (!validateField(field)) {
                allValid = false;
            }
        }
    });

    if (!allValid) {
        showNotification('Por favor, corrija los errores en el formulario.', 'error');
        return;
    }

    // Mostrar loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Creando cuenta...';

    // Simular envío a servidor
    setTimeout(() => {
        // Simular respuesta exitosa
        showNotification('¡Cuenta creada exitosamente! Verifique su correo electrónico.', 'success');

        // Resetear formulario
        form.reset();

        // Resetear indicadores visuales
        clearAllErrors();
        resetPasswordStrength();

        // Redirigir después de 2 segundos
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);

    }, 2000);
}

// Manejar envío del formulario de login
async function handleLoginSubmit(form) {
    const email = form.querySelector('#loginEmail').value;
    const password = form.querySelector('#loginPassword').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Validación básica
    if (!email || !password) {
        showNotification('Por favor, complete todos los campos.', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showNotification('Por favor, ingrese un correo electrónico válido.', 'error');
        return;
    }

    // Mostrar loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Iniciando sesión...';

    try {
        // Hacer login con la API
        const response = await api.login({
            email,
            password
        });

        // Login exitoso
        showNotification('¡Inicio de sesión exitoso! Redirigiendo...', 'success');

        // Guardar información adicional si es necesario
        if (response.user) {
            localStorage.setItem('user_info', JSON.stringify(response.user));
        }

        // Redirigir según rol después de 1 segundo
        setTimeout(() => {
            redirectByRole(response.user?.role || 'client');
        }, 1000);

    } catch (error) {
        console.error('Error en login:', error);
        showNotification(error.message || 'Error al iniciar sesión. Verifique sus credenciales.', 'error');
    } finally {
        // Restaurar botón
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Limpiar todos los errores
function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    const inputElements = document.querySelectorAll('input.error, textarea.error, select.error');

    errorElements.forEach(element => element.textContent = '');
    inputElements.forEach(element => element.classList.remove('error'));
}

// Resetear indicador de fuerza de contraseña
function resetPasswordStrength() {
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');

    if (strengthFill && strengthText) {
        strengthFill.className = 'strength-fill';
        strengthText.textContent = 'Muy débil';
        strengthText.className = 'strength-text';
    }
}

// Validación de email
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Usar el sistema de notificaciones mejorado
function showNotification(message, type = 'info', duration = 5000) {
    return notifications.show(message, type, duration);
}

// Inicializar formulario de recuperación de contraseña
function initForgotPasswordForm() {
    const forgotPasswordForm = document.getElementById('forgot-password-form');

    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleForgotPassword(this);
        });
    }
}

// Inicializar formulario de reset de contraseña
function initResetPasswordForm() {
    const resetPasswordForm = document.getElementById('reset-password-form');
    const resetPasswordToggle = document.getElementById('resetPasswordToggle');
    const confirmResetPasswordToggle = document.getElementById('confirmResetPasswordToggle');

    // Toggle para mostrar/ocultar contraseña
    if (resetPasswordToggle) {
        resetPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('reset-password', 'resetPasswordToggle');
        });
    }

    if (confirmResetPasswordToggle) {
        confirmResetPasswordToggle.addEventListener('click', function() {
            togglePasswordVisibility('confirm-reset-password', 'confirmResetPasswordToggle');
        });
    }

    // Validación en tiempo real
    setupResetPasswordValidation();

    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleResetPassword(this);
        });
    }
}

// Configurar validación para reset de contraseña
function setupResetPasswordValidation() {
    const passwordInput = document.getElementById('reset-password');
    const confirmPasswordInput = document.getElementById('confirm-reset-password');

    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            validateResetPassword();
            updatePasswordRequirements();
        });
    }

    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            validateResetPassword();
        });
    }
}

// Validar contraseña de reset
function validateResetPassword() {
    const password = document.getElementById('reset-password').value;
    const confirmPassword = document.getElementById('confirm-reset-password').value;

    const passwordValidation = securityManager.validatePassword(password);

    // Actualizar indicador de fuerza
    updateResetPasswordStrength(passwordValidation);

    // Actualizar requisitos
    updatePasswordRequirements(password, confirmPassword);

    // Validar coincidencia
    if (confirmPassword && password !== confirmPassword) {
        showFieldError('confirm-reset-password', 'Las contraseñas no coinciden');
        return false;
    } else {
        clearFieldError('confirm-reset-password');
    }

    return passwordValidation.valid && password === confirmPassword;
}

// Actualizar indicador de fuerza para reset
function updateResetPasswordStrength(validation) {
    const strengthFill = document.getElementById('resetStrengthFill');
    const strengthText = document.getElementById('resetStrengthText');

    if (strengthFill && strengthText) {
        strengthFill.className = `strength-fill ${validation.strength.class}`;
        strengthText.textContent = validation.strength.label;
        strengthText.className = `strength-text strength-${validation.strength.class}`;
    }
}

// Actualizar requisitos de contraseña visualmente
function updatePasswordRequirements(password = '', confirmPassword = '') {
    const requirements = [
        { id: 'req-length', test: password.length >= 8, text: 'Al menos 8 caracteres' },
        { id: 'req-uppercase', test: /[A-Z]/.test(password), text: 'Una letra mayúscula' },
        { id: 'req-lowercase', test: /[a-z]/.test(password), text: 'Una letra minúscula' },
        { id: 'req-number', test: /\d/.test(password), text: 'Un número' },
        { id: 'req-match', test: password && confirmPassword && password === confirmPassword, text: 'Las contraseñas coinciden' }
    ];

    requirements.forEach(req => {
        const element = document.getElementById(req.id);
        if (element) {
            const icon = element.querySelector('i');
            const text = element.querySelector('i').nextSibling;

            if (req.test) {
                element.className = 'valid';
                icon.className = 'fas fa-check';
            } else {
                element.className = password || confirmPassword ? 'invalid' : '';
                icon.className = password || confirmPassword ? 'fas fa-times' : 'fas fa-minus';
            }
        }
    });
}

// Manejar envío del formulario de recuperación
async function handleForgotPassword(form) {
    const email = form.querySelector('#recovery-email').value;

    if (!email) {
        showNotification('Por favor, ingresa tu correo electrónico.', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showNotification('Por favor, ingresa un correo electrónico válido.', 'error');
        return;
    }

    // Mostrar loading
    const submitBtn = form.querySelector('#sendRecoveryBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Enviando...';
    submitBtn.disabled = true;

    try {
        // Hacer solicitud de recuperación con la API
        const response = await api.forgotPassword(email);

        showNotification('Email de recuperación enviado. Revisa tu bandeja de entrada.', 'success');

        // Mostrar instrucciones
        showRecoveryInstructions(email);

        // Ocultar formulario y mostrar instrucciones
        document.getElementById('forgot-password-step-1').style.display = 'none';
        document.getElementById('forgot-password-step-2').style.display = 'block';
        document.getElementById('recovery-email-sent').textContent = email;

    } catch (error) {
        console.error('Error en recuperación:', error);
        showNotification(error.message || 'Error al enviar email de recuperación.', 'error');
    } finally {
        // Restaurar botón
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Mostrar instrucciones de recuperación
function showRecoveryInstructions(email) {
    // El contenido ya está en el HTML, solo necesitamos actualizar el email
    document.getElementById('recovery-email-sent').textContent = email;
}

// Manejar envío del formulario de reset
async function handleResetPassword(form) {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (!token) {
        showNotification('Token de recuperación inválido.', 'error');
        return;
    }

    const newPassword = form.querySelector('#reset-password').value;
    const confirmPassword = form.querySelector('#confirm-reset-password').value;

    // Validar formulario
    if (!validateResetPassword()) {
        showNotification('Por favor, verifica que la contraseña cumpla con todos los requisitos.', 'error');
        return;
    }

    // Mostrar loading
    const submitBtn = form.querySelector('#resetPasswordBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Actualizando...';
    submitBtn.disabled = true;

    try {
        // Hacer reset de contraseña con la API
        const response = await api.resetPassword(token, newPassword);

        showNotification('Contraseña actualizada exitosamente. Ya puedes iniciar sesión.', 'success');

        // Redirigir al login después de 2 segundos
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);

    } catch (error) {
        console.error('Error en reset:', error);
        showNotification(error.message || 'Error al actualizar contraseña.', 'error');
    } finally {
        // Restaurar botón
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Mejorar manejo de errores de autenticación
function handleAuthenticationError(error, identifier) {
    // Registrar intento fallido
    const accountLocked = securityManager.recordFailedAttempt(identifier);

    if (accountLocked) {
        showNotification('Cuenta bloqueada por múltiples intentos fallidos. Contacta al administrador.', 'error');
        showAccountLockedWarning();
    } else {
        const remainingAttempts = SecurityConfig.session.maxAttempts - securityManager.getFailedAttempts(identifier);
        showNotification(`${error}. Te quedan ${remainingAttempts} intentos.`, 'error');
    }
}

// Mostrar advertencia de cuenta bloqueada
function showAccountLockedWarning() {
    // Crear y mostrar advertencia de cuenta bloqueada
    const lockWarning = document.createElement('div');
    lockWarning.className = 'account-locked';
    lockWarning.innerHTML = `
        <h4><i class="fas fa-lock"></i> Cuenta Bloqueada</h4>
        <p>Tu cuenta ha sido bloqueada temporalmente por seguridad.</p>
        <p>Podrás intentar iniciar sesión nuevamente en <span class="unlock-timer">15:00</span> minutos.</p>
    `;

    // Insertar advertencia en el formulario
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.insertBefore(lockWarning, loginForm.firstChild);
    }

    // Actualizar contador de tiempo
    startUnlockTimer();
}

// Iniciar contador de desbloqueo
function startUnlockTimer() {
    const timerElement = document.querySelector('.unlock-timer');
    if (!timerElement) return;

    let minutes = SecurityConfig.session.lockoutDuration;
    let seconds = 0;

    const timer = setInterval(() => {
        if (seconds <= 0) {
            minutes--;
            seconds = 59;
        } else {
            seconds--;
        }

        if (minutes <= 0 && seconds <= 0) {
            clearInterval(timer);
            timerElement.textContent = '0:00';
            // Remover advertencia de bloqueo
            const lockWarning = document.querySelector('.account-locked');
            if (lockWarning) {
                lockWarning.remove();
            }
            return;
        }

        timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }, 1000);
}

// Mejorar manejo de login exitoso
function handleSuccessfulLogin(user, token) {
    // Crear sesión segura
    const session = securityManager.createSession(user, token);

    // Guardar token en localStorage
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user_session', JSON.stringify(session));

    // Limpiar intentos fallidos
    securityManager.unlockAccount(user.email);

    // Mostrar mensaje de éxito
    showNotification(`¡Bienvenido, ${user.name}!`, 'success');

    // Redirigir según rol
    setTimeout(() => {
        redirectByRole(user.role);
    }, 1000);
}

// Redirigir según rol del usuario
function redirectByRole(role) {
    const roleRoutes = {
        'client': 'client-dashboard.html',
        'barber': 'barber-dashboard.html',
        'admin': 'admin-dashboard.html',
        'super_admin': 'admin-dashboard.html'
    };

    const targetRoute = roleRoutes[role] || 'client-dashboard.html';
    window.location.href = targetRoute;
}

// Función para verificar autenticación al cargar página
function checkAuthentication() {
    const currentPage = window.location.pathname.split('/').pop();
    const protectedPages = ['client-dashboard.html', 'barber-dashboard.html', 'admin-dashboard.html'];
    const authPages = ['login.html', 'register.html', 'forgot-password.html', 'reset-password.html'];

    // Si está en página protegida pero no autenticado
    if (protectedPages.includes(currentPage) && !api.isAuthenticated()) {
        window.location.href = 'login.html';
        return;
    }

    // Si está en página de auth pero ya autenticado
    if (authPages.includes(currentPage) && api.isAuthenticated()) {
        const userInfo = api.getCurrentUserInfo();
        if (userInfo && userInfo.role) {
            redirectByRole(userInfo.role);
            return;
        }
    }

    // Cargar información del usuario si está autenticado
    if (api.isAuthenticated()) {
        loadUserProfile();
    }
}

// Función para cargar perfil del usuario
async function loadUserProfile() {
    try {
        const userProfile = await api.getCurrentUser();
        // Actualizar UI con información del usuario
        updateUserInterface(userProfile);
    } catch (error) {
        console.error('Error al cargar perfil:', error);
        // Si hay error, limpiar autenticación
        api.clearAuth();
        window.location.href = 'login.html';
    }
}

// Función para actualizar interfaz con datos del usuario
function updateUserInterface(user) {
    // Actualizar elementos de la UI con información del usuario
    const userNameElements = document.querySelectorAll('.user-name');
    const userEmailElements = document.querySelectorAll('.user-email');
    const userAvatarElements = document.querySelectorAll('.user-avatar');

    userNameElements.forEach(el => {
        el.textContent = `${user.firstName} ${user.lastName}`;
    });

    userEmailElements.forEach(el => {
        el.textContent = user.email;
    });

    userAvatarElements.forEach(el => {
        if (user.avatarUrl) {
            el.src = user.avatarUrl;
        }
    });
}

// Función para cerrar sesión
async function logout() {
    try {
        // Llamar logout de la API si existe el endpoint
        // await api.logout();

        // Limpiar datos locales
        api.clearAuth();
        localStorage.removeItem('user_info');
        localStorage.removeItem('user_session');

        // Redirigir al inicio
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Error en logout:', error);
        // Forzar logout local incluso si falla la API
        api.clearAuth();
        window.location.href = 'index.html';
    }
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

// Inicializar verificación de autenticación
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
});