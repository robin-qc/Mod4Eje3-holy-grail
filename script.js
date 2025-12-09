// Variables globales
let currentTheme = 'light';
let isNavCollapsed = false;
let currentPage = 1;
let likedArticles = new Set();

/**
 * Inicializar la aplicación
 */
document.addEventListener('DOMContentLoaded', () => {
    // Inicializar fecha y hora
    updateDateTime();
    setInterval(updateDateTime, 60000); // Actualizar cada minuto
    
    // Cargar tema guardado
    loadTheme();
    
    // Inicializar interactividad
    initThemeToggle();
    initMenuToggle();
    initNavToggle();
    initViewControls();
    initArticleInteractions();
    initSearch();
    initModals();
    initSubscribe();
    
    // Inicializar animaciones
    initAnimations();
});

/**
 * Fecha y hora actual
 */
function updateDateTime() {
    const now = new Date();
    
    // Formatear fecha
    const optionsDate = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const dateElement = document.getElementById('currentDate');
    if (dateElement) {
        dateElement.textContent = now.toLocaleDateString('es-ES', optionsDate);
    }
    
    // Formatear hora
    const timeElement = document.getElementById('currentTime');
    if (timeElement) {
        timeElement.textContent = now.toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }
}

/**
 * Tema claro/oscuro
 */
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('i');
    
    themeToggle.addEventListener('click', () => {
        currentTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        // Aplicar tema
        document.documentElement.setAttribute('data-theme', currentTheme);
        
        // Actualizar icono
        themeIcon.className = currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        
        // Guardar preferencia
        localStorage.setItem('theme', currentTheme);
        
        // Mostrar notificación
        showNotification(`Modo ${currentTheme === 'dark' ? 'oscuro' : 'claro'} activado`);
    });
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    currentTheme = savedTheme;
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    
    const themeIcon = document.querySelector('#themeToggle i');
    if (themeIcon) {
        themeIcon.className = currentTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

/**
 * Menú móvil
 */
function initMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.querySelector('.nav');
    
    menuToggle.addEventListener('click', () => {
        nav.classList.toggle('active');
        
        // Cambiar icono
        const icon = menuToggle.querySelector('i');
        icon.className = nav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
        
        // Bloquear scroll del body
        document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
    });
}

/**
 * Colapsar/expandir navegación
 */
function initNavToggle() {
    const navToggle = document.querySelector('.btn-nav-toggle');
    const nav = document.querySelector('.nav');
    const icon = navToggle.querySelector('i');
    
    navToggle.addEventListener('click', () => {
        isNavCollapsed = !isNavCollapsed;
        
        if (isNavCollapsed) {
            nav.style.width = '70px';
            nav.querySelector('.nav-header h3 span').style.display = 'none';
            nav.querySelectorAll('.nav-link span').forEach(span => span.style.display = 'none');
            nav.querySelectorAll('.nav-badge').forEach(badge => badge.style.display = 'none');
            nav.querySelector('.user-info').style.display = 'none';
            icon.className = 'fas fa-chevron-right';
        } else {
            nav.style.width = '';
            nav.querySelector('.nav-header h3 span').style.display = '';
            nav.querySelectorAll('.nav-link span').forEach(span => span.style.display = '');
            nav.querySelectorAll('.nav-badge').forEach(badge => badge.style.display = '');
            nav.querySelector('.user-info').style.display = '';
            icon.className = 'fas fa-chevron-left';
        }
    });
}

/**
 * Controles de vista
 */
function initViewControls() {
    const viewButtons = document.querySelectorAll('.btn-view');
    const articlesGrid = document.querySelector('.articles-grid');
    
    viewButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remover clase active de todos los botones
            viewButtons.forEach(btn => btn.classList.remove('active'));
            
            // Añadir clase active al botón clicado
            button.classList.add('active');
            
            // Aplicar vista
            const view = button.dataset.view;
            applyView(view, articlesGrid);
        });
    });
}

function applyView(view, container) {
    if (view === 'grid') {
        container.style.gridTemplateColumns = 'repeat(auto-fill, minmax(350px, 1fr))';
        container.classList.remove('list-view');
    } else if (view === 'list') {
        container.style.gridTemplateColumns = '1fr';
        container.classList.add('list-view');
    }
}

/**
 * Interacciones de artículos
 */
function initArticleInteractions() {
    // Botones de like
    document.querySelectorAll('.btn-action .fa-heart').forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            const button = icon.closest('.btn-action');
            const article = button.closest('.article-card');
            const articleId = article.querySelector('.article-title').textContent;
            
            toggleLike(articleId, button, icon);
        });
    });
    
    // Botones de comentarios
    document.querySelectorAll('.btn-action .fa-comment').forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            showNotification('Funcionalidad de comentarios en desarrollo');
        });
    });
    
    // Botones de compartir
    document.querySelectorAll('.btn-action .fa-share-alt').forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            const article = icon.closest('.article-card');
            const title = article.querySelector('.article-title').textContent;
            shareArticle(title);
        });
    });
    
    // Click en artículos
    document.querySelectorAll('.article-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-action')) {
                const title = card.querySelector('.article-title').textContent;
                showNotification(`Abriendo: "${title}"`);
            }
        });
    });
}

function toggleLike(articleId, button, icon) {
    const count = button.querySelector('span');
    let currentCount = parseInt(count.textContent) || 0;
    
    if (likedArticles.has(articleId)) {
        // Quitar like
        likedArticles.delete(articleId);
        icon.className = 'far fa-heart';
        count.textContent = currentCount - 1;
        button.style.color = '';
    } else {
        // Añadir like
        likedArticles.add(articleId);
        icon.className = 'fas fa-heart';
        count.textContent = currentCount + 1;
        button.style.color = '#f56565';
        
        // Animación
        icon.style.animation = 'pulse 0.3s ease';
        setTimeout(() => {
            icon.style.animation = '';
        }, 300);
    }
}

function shareArticle(title) {
    if (navigator.share) {
        navigator.share({
            title: title,
            text: 'Mira esta noticia interesante',
            url: window.location.href,
        });
    } else {
        navigator.clipboard.writeText(window.location.href).then(() => {
            showNotification('Enlace copiado al portapapeles');
        });
    }
}

/**
 * Sistema de búsqueda
 */
function initSearch() {
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    const searchModal = document.getElementById('searchModal');
    
    // Abrir modal al hacer clic en el botón de búsqueda
    searchBtn.addEventListener('click', () => {
        searchModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Enfocar el input del modal
        setTimeout(() => {
            document.querySelector('.search-modal-input').focus();
        }, 300);
    });
    
    // Buscar al presionar Enter
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch(searchInput.value);
        }
    });
    
    // Sugerencias de búsqueda
    document.querySelectorAll('.suggestion').forEach(suggestion => {
        suggestion.addEventListener('click', () => {
            const query = suggestion.textContent;
            document.querySelector('.search-modal-input').value = query;
            performSearch(query);
        });
    });
}

function performSearch(query) {
    if (!query.trim()) return;
    
    showNotification(`Buscando: "${query}"`);
    
    // Simular búsqueda
    const modal = document.getElementById('searchModal');
    const searchBtn = modal.querySelector('.btn-search');
    const originalText = searchBtn.innerHTML;
    
    searchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando...';
    searchBtn.disabled = true;
    
    setTimeout(() => {
        searchBtn.innerHTML = originalText;
        searchBtn.disabled = false;
        modal.classList.remove('active');
        document.body.style.overflow = '';
        
        // Mostrar resultados (simulado)
        const articles = document.querySelectorAll('.article-card');
        articles.forEach(article => {
            const title = article.querySelector('.article-title').textContent.toLowerCase();
            const excerpt = article.querySelector('.article-excerpt').textContent.toLowerCase();
            
            if (title.includes(query.toLowerCase()) || excerpt.includes(query.toLowerCase())) {
                article.style.boxShadow = '0 0 0 3px #48bb78';
                setTimeout(() => {
                    article.style.boxShadow = '';
                }, 3000);
            }
        });
    }, 1500);
}

/**
 * Sistema de modales
 */
function initModals() {
    const modals = document.querySelectorAll('.modal');
    
    // Botones de cerrar
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            modals.forEach(modal => modal.classList.remove('active'));
            document.body.style.overflow = '';
        });
    });
    
    // Cerrar al hacer clic fuera
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    });
    
    // Cerrar con ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modals.forEach(modal => modal.classList.remove('active'));
            document.body.style.overflow = '';
        }
    });
}

/**
 * Sistema de suscripción
 */
function initSubscribe() {
    const subscribeBtn = document.querySelector('.subscribe-btn');
    const subscribeInput = document.querySelector('.subscribe-input');
    
    subscribeBtn.addEventListener('click', () => {
        const email = subscribeInput.value.trim();
        
        if (!email || !isValidEmail(email)) {
            showNotification('Por favor ingresa un email válido');
            return;
        }
        
        // Simular suscripción
        subscribeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        subscribeBtn.disabled = true;
        
        setTimeout(() => {
            subscribeBtn.innerHTML = '<i class="fas fa-paper-plane"></i>';
            subscribeBtn.disabled = false;
            subscribeInput.value = '';
            showNotification('¡Suscripción exitosa! Revisa tu email');
        }, 1500);
    });
    
    subscribeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            subscribeBtn.click();
        }
    });
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Animaciones
 */
function initAnimations() {
    // Animar elementos al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observar artículos y widgets
    document.querySelectorAll('.article-card, .widget, .event, .news-item').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
}

/**
 * Notificaciones
 */
function showNotification(message) {
    // Crear notificación
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    
    // Estilos
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--color-primary);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 1001;
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Mostrar
    setTimeout(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    }, 10);
    
    // Ocultar después de 3 segundos
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

/**
 * Paginación
 */
document.querySelectorAll('.page-number').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.page-number').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        currentPage = parseInt(button.textContent);
        showNotification(`Página ${currentPage}`);
    });
});

document.querySelector('.btn-pagination.prev').addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        updatePagination();
    }
});

document.querySelector('.btn-pagination.next').addEventListener('click', () => {
    if (currentPage < 10) {
        currentPage++;
        updatePagination();
    }
});

function updatePagination() {
    const pageNumbers = document.querySelectorAll('.page-number');
    const prevBtn = document.querySelector('.btn-pagination.prev');
    const nextBtn = document.querySelector('.btn-pagination.next');
    
    // Actualizar botones activos
    pageNumbers.forEach(btn => {
        btn.classList.remove('active');
        if (parseInt(btn.textContent) === currentPage) {
            btn.classList.add('active');
        }
    });
    
    // Actualizar estado de botones
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === 10;
    
    // Simular carga de nueva página
    showNotification(`Cargando página ${currentPage}...`);
}

/**
 * Widget del tiempo (simulado)
 */
function updateWeather() {
    const temps = [18, 20, 22, 24, 19];
    const cities = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao'];
    
    setInterval(() => {
        const temp = temps[Math.floor(Math.random() * temps.length)];
        const city = cities[Math.floor(Math.random() * cities.length)];
        
        document.querySelector('.weather-temp').textContent = `${temp}°C`;
        document.querySelector('.weather-city').textContent = city;
    }, 30000);
}

// Iniciar actualización del tiempo
updateWeather();

/**
 * Alertas en vivo (simuladas)
 */
function simulateLiveAlerts() {
    const alerts = [
        { type: 'breaking', message: 'Nueva conferencia de prensa anunciada' },
        { type: 'important', message: 'Actualización meteorológica importante' },
        { type: 'sports', message: 'Resultados deportivos en vivo' }
    ];
    
    setInterval(() => {
        const alert = alerts[Math.floor(Math.random() * alerts.length)];
        showNotification(`Alerta: ${alert.message}`);
    }, 60000); // Cada minuto
}

// Iniciar alertas simuladas
simulateLiveAlerts();