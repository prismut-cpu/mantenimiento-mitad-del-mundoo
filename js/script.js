// Lightbox Logic Global Variables
let currentImageIndex = 0;
let galleryImages = [];

// Smooth scrolling para enlaces internos
document.querySelectorAll('a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        
        // Si el enlace es un hash interno (#algo)
        if (href.startsWith('#')) {
            e.preventDefault();
            const targetId = href;
            if (targetId === '#') return;
            
            if (targetId === '#inicio') {
                scrollToTop();
            } else {
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    const headerHeight = document.querySelector('.header').offsetHeight;
                    const elementPosition = targetElement.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
                    window.scrollTo({ top: offsetPosition, behavior: "smooth" });
                }
            }
        } 
        // Si es un enlace a la página actual (por ejemplo, index.html estando en index.html)
        else if (isCurrentPage(href)) {
            e.preventDefault();
            scrollToTop();
        }
    });
});

function isCurrentPage(href) {
    const path = window.location.pathname;
    const page = path.split("/").pop() || 'index.html';
    return href === page;
}

function scrollToTop() {
    const duration = 800;
    const start = window.pageYOffset;
    const startTime = performance.now();

    function scrollAnimation(currentTime) {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        const easing = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        window.scrollTo(0, start * (1 - easing));
        if (progress < 1) window.requestAnimationFrame(scrollAnimation);
    }
    window.requestAnimationFrame(scrollAnimation);
}

// Cambiar estilo del header al hacer scroll
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    if (window.scrollY > 50) {
        header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        header.style.height = '70px';
    } else {
        header.style.boxShadow = 'none';
        header.style.height = '80px';
    }
});

// Animación de los detalles del footer (Información de interés)
document.querySelectorAll('.footer-info-desplegable details').forEach(details => {
    const summary = details.querySelector('summary');
    const content = details.querySelector('div');

    summary.addEventListener('click', (e) => {
        e.preventDefault();
        
        if (details.open) {
            // Cerrando
            details.classList.add('is-closing');
            details.classList.remove('is-opening');
            
            // Esperar a que termine la animación
            setTimeout(() => {
                details.open = false;
                details.classList.remove('is-closing');
            }, 400); // 400ms es la duración de la animación en CSS
        } else {
            // Abriendo
            details.open = true;
            details.classList.add('is-opening');
            details.classList.remove('is-closing');
            
            setTimeout(() => {
                details.classList.remove('is-opening');
            }, 400);
        }
    });
});

// Reveal on Scroll logic
const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.remove('is-hidden');
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
};

const revealObserver = new IntersectionObserver(revealCallback, {
    threshold: 0.01,
    rootMargin: "0px"
});

document.addEventListener('DOMContentLoaded', () => {
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => {
        el.classList.add('is-hidden');
        revealObserver.observe(el);
    });

    // Populate galleryImages array dynamically from the DOM
    // Use getAttribute to ensure we get the relative path if needed, 
    // though absolute URLs from .src usually work fine.
    const items = document.querySelectorAll('.gallery-item img');
    galleryImages = Array.from(items).map(img => img.getAttribute('src'));
    
    // Keydown event for lightbox navigation
    document.addEventListener('keydown', (e) => {
        const lightbox = document.getElementById('lightbox');
        if (lightbox && lightbox.classList.contains('active')) {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') changeImage(1);
            if (e.key === 'ArrowLeft') changeImage(-1);
        }
    });
});

function openLightbox(index) {
    currentImageIndex = index;
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    
    if (lightbox && lightboxImg && galleryImages.length > 0) {
        lightboxImg.src = galleryImages[currentImageIndex];
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto'; // Restore scrolling
    }
}

function changeImage(step) {
    if (galleryImages.length === 0) return;
    
    currentImageIndex += step;
    
    // Wrap around
    if (currentImageIndex >= galleryImages.length) {
        currentImageIndex = 0;
    } else if (currentImageIndex < 0) {
        currentImageIndex = galleryImages.length - 1;
    }
    
    const lightboxImg = document.getElementById('lightbox-img');
    if (lightboxImg) {
        lightboxImg.src = galleryImages[currentImageIndex];
    }
}

// Reviews Carousel Logic
let currentReviewIndex = 0;

function moveReviews(step) {
    const track = document.getElementById('reviewsTrack');
    if (!track) return;
    
    const slides = track.querySelectorAll('.review-slide');
    const totalSlides = slides.length;
    const dots = document.querySelectorAll('.review-dot');
    
    // Calculate slides to show based on window width
    let slidesPerView = 3;
    if (window.innerWidth <= 768) slidesPerView = 1;
    else if (window.innerWidth <= 992) slidesPerView = 2;
    
    const maxIndex = totalSlides - slidesPerView;
    
    currentReviewIndex += step;
    
    if (currentReviewIndex > maxIndex) currentReviewIndex = 0;
    if (currentReviewIndex < 0) currentReviewIndex = maxIndex;
    
    const slideWidth = slides[0].offsetWidth + 30; // width + gap
    track.style.transform = `translateX(-${currentReviewIndex * slideWidth}px)`;
    
    // Update dots
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentReviewIndex);
    });
}

function initReviewsCarousel() {
    const track = document.getElementById('reviewsTrack');
    const dotsContainer = document.getElementById('reviewsDots');
    if (!track || !dotsContainer) return;
    
    const slides = track.querySelectorAll('.review-slide');
    
    // Create dots
    let slidesPerView = 3;
    if (window.innerWidth <= 768) slidesPerView = 1;
    else if (window.innerWidth <= 992) slidesPerView = 2;
    
    const numDots = slides.length - slidesPerView + 1;
    
    dotsContainer.innerHTML = '';
    for (let i = 0; i < numDots; i++) {
        const dot = document.createElement('div');
        dot.classList.add('review-dot');
        if (i === 0) dot.classList.add('active');
        dot.onclick = () => {
            currentReviewIndex = i;
            moveReviews(0);
        };
        dotsContainer.appendChild(dot);
    }
}

// Initialize on load and resize
document.addEventListener('DOMContentLoaded', () => {
    initReviewsCarousel();
    window.addEventListener('resize', initReviewsCarousel);
    initContactForm();
});

// Contact Form Validation
function initContactForm() {
    const form = document.getElementById('contactForm');
    const errorMsg = document.getElementById('formError');
    
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const inputs = form.querySelectorAll('input[required], textarea[required]');
        let allFilled = true;
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                allFilled = false;
                input.style.borderColor = '#c62828';
            } else {
                input.style.borderColor = '#eee';
            }
        });
        
        if (!allFilled) {
            errorMsg.style.display = 'block';
            errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
            errorMsg.style.display = 'none';
            // Here you would normally send the form data
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerText;
            
            submitBtn.innerText = 'ENVIANDO...';
            submitBtn.disabled = true;
            
            // Simulate API call
            setTimeout(() => {
                form.innerHTML = `
                    <div style="text-align: center; padding: 40px 0;">
                        <i class="fas fa-check-circle" style="font-size: 4rem; color: var(--primary-color); margin-bottom: 20px;"></i>
                        <h3 style="font-size: 1.8rem; margin-bottom: 10px;">¡Mensaje Enviado!</h3>
                        <p style="color: var(--text-light);">Gracias por contactar con nosotros. En breve nos pondremos en contacto con usted.</p>
                        <button onclick="location.reload()" class="btn btn-primary" style="margin-top: 25px;">VOLVER A EMPEZAR</button>
                    </div>
                `;
            }, 1500);
        }
    });

    // Clear error on input
    form.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('input', () => {
            if (input.value.trim()) {
                input.style.borderColor = '#eee';
            }
            if (form.querySelectorAll('input[required]:not(:placeholder-shown), textarea[required]:not(:placeholder-shown)').length === 4) {
                errorMsg.style.display = 'none';
            }
        });
    });
}


