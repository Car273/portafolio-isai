document.addEventListener('DOMContentLoaded', () => {
    // =========================================
    // MENÚ MÓVIL (CELULAR)
    // =========================================
    const navbar = document.querySelector('.navbar');
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (navbar && menuToggle) {
        let lastToggleTime = 0;

        const setMenuState = (open) => {
            navbar.classList.toggle('is-open', open);
            menuToggle.setAttribute('aria-expanded', String(open));
        };

        const handleToggle = (e) => {
            e.preventDefault();
            e.stopPropagation();

            // Evita doble disparo en pantallas táctiles (pointerdown + click)
            const now = Date.now();
            if (now - lastToggleTime < 250) return;
            lastToggleTime = now;

            const isOpen = navbar.classList.contains('is-open');
            setMenuState(!isOpen);
        };

        menuToggle.addEventListener('pointerdown', handleToggle);
        menuToggle.addEventListener('click', handleToggle);

        navLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target)) {
                setMenuState(false);
            }
        });
    }

    // =========================================
    // 0.5 CARRUSEL WEB EN VERSIÓN CELULAR
    // =========================================
    const webSlides = document.querySelectorAll('.web-carousel .web-project-card');
    const carouselButtons = document.querySelectorAll('.web-carousel-controls .carousel-btn');

    if (webSlides.length > 0 && carouselButtons.length > 0) {
        let currentSlide = 0; // 0 = Departamentos Cortázar, 1 = Sistema C.D.A

        const updateCarousel = (index, animateTurn = false, forcedDirection = null) => {
            const nextSlide = (index + webSlides.length) % webSlides.length;
            const changed = nextSlide !== currentSlide;

            const directionClass =
                forcedDirection || (nextSlide < currentSlide ? 'turn-left' : 'turn-right');

            currentSlide = nextSlide;

            webSlides.forEach((slide, i) => {
                slide.classList.remove('turn-left', 'turn-right');
                const isActive = i === currentSlide;
                slide.classList.toggle('is-active-slide', isActive);

                if (isActive && animateTurn && changed) {
                    void slide.offsetWidth;
                    slide.classList.add(directionClass);
                }
            });

            carouselButtons.forEach((btn) => {
                if (btn.dataset.slide !== undefined) {
                    const btnIndex = Number(btn.dataset.slide);
                    btn.classList.toggle('is-current', btnIndex === currentSlide);
                }
            });
        };

        webSlides.forEach((slide) => {
            slide.addEventListener('animationend', (e) => {
                if (e.target === slide) {
                    slide.classList.remove('turn-left', 'turn-right');
                }
            });
        });

        carouselButtons.forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                if (btn.dataset.slide !== undefined) {
                    const targetIndex = Number(btn.dataset.slide);
                    const dir = btn.classList.contains('btn-green')
                        ? 'turn-left'
                        : btn.classList.contains('btn-blue')
                          ? 'turn-right'
                          : targetIndex < currentSlide
                            ? 'turn-left'
                            : 'turn-right';

                    updateCarousel(targetIndex, true, dir);
                    return;
                }

                const delta = btn.dataset.dir === 'prev' ? -1 : 1;
                updateCarousel(currentSlide + delta, true, delta < 0 ? 'turn-left' : 'turn-right');
            });
        });

        updateCarousel(currentSlide, false);
    }

    // =========================================
    // ABRIR ENLACES DE TARJETAS WEB
    // =========================================
    document.querySelectorAll('.web-project-card[data-url]').forEach((card) => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.carousel-btn')) return;
            const url = card.dataset.url;
            if (url) {
                window.open(url, '_blank', 'noopener,noreferrer');
            }
        });
    });
});