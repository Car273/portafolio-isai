// =========================================
    // MENÚ MÓVIL (CELULAR)
    // =========================================
    const navbar = document.querySelector('.navbar');
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (navbar && menuToggle) {
        const setMenuState = (open) => {
            navbar.classList.toggle('is-open', open);
            menuToggle.setAttribute('aria-expanded', String(open));
        };

        menuToggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = navbar.classList.contains('is-open');
            setMenuState(!isOpen);
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        document.addEventListener('click', (e) => {
            if (!navbar.contains(e.target)) {
                setMenuState(false);
            }
        });
    }