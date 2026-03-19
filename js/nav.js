'use strict';

class MobileNavigation {
    constructor(navSelector, toggleSelector, linksSelector) {
        this.nav = document.querySelector(navSelector);
        this.toggle = document.querySelector(toggleSelector);
        this.linksContainer = document.querySelector(linksSelector);
        this.isOpen = false;
        this.scrollThreshold = 50;
        this.lastScrollY = 0;
        this.ticking = false;

        if (this.nav && this.toggle) {
            this.init();
        }
    }

    init() {
        this.toggle.addEventListener('click', () => this.toggleMenu());
        this.setupScrollBehavior();
        this.setupActiveLink();
        this.setupClickOutside();
        this.setupKeyboardNavigation();
    }

    toggleMenu() {
        this.isOpen = !this.isOpen;
        this.linksContainer.classList.toggle('active', this.isOpen);
        this.toggle.classList.toggle('active', this.isOpen);
        document.body.style.overflow = this.isOpen ? 'hidden' : '';
        this.toggle.setAttribute('aria-expanded', String(this.isOpen));
    }

    closeMenu() {
        if (this.isOpen) {
            this.isOpen = false;
            this.linksContainer.classList.remove('active');
            this.toggle.classList.remove('active');
            document.body.style.overflow = '';
            this.toggle.setAttribute('aria-expanded', 'false');
        }
    }

    setupScrollBehavior() {
        const header = this.nav.closest('.header') || this.nav;

        window.addEventListener('scroll', () => {
            if (!this.ticking) {
                window.requestAnimationFrame(() => {
                    const currentScrollY = window.scrollY;

                    if (currentScrollY > this.scrollThreshold) {
                        header.classList.add('scrolled');
                    } else {
                        header.classList.remove('scrolled');
                    }

                    if (currentScrollY > this.lastScrollY && currentScrollY > 200) {
                        header.style.transform = 'translateY(-100%)';
                    } else {
                        header.style.transform = 'translateY(0)';
                    }

                    this.lastScrollY = currentScrollY;
                    this.ticking = false;
                });
                this.ticking = true;
            }
        }, { passive: true });
    }

    setupActiveLink() {
        const sections = document.querySelectorAll('.section[id]');
        const navLinks = this.linksContainer.querySelectorAll('a[href^="#"]');

        const observerOptions = {
            rootMargin: '-20% 0px -80% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const activeId = entry.target.id;
                    navLinks.forEach(link => {
                        link.classList.toggle(
                            'active',
                            link.getAttribute('href') === `#${activeId}`
                        );
                    });
                }
            });
        }, observerOptions);

        sections.forEach(section => observer.observe(section));

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetSection = document.querySelector(targetId);

                if (targetSection) {
                    const headerHeight = this.nav.offsetHeight;
                    const targetPosition = targetSection.offsetTop - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }

                this.closeMenu();
            });
        });
    }

    setupClickOutside() {
        document.addEventListener('click', (e) => {
            if (this.isOpen &&
                !this.linksContainer.contains(e.target) &&
                !this.toggle.contains(e.target)) {
                this.closeMenu();
            }
        });
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.closeMenu();
                this.toggle.focus();
            }
        });

        const links = this.linksContainer.querySelectorAll('a');
        links.forEach((link, index) => {
            link.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextIndex = (index + 1) % links.length;
                    links[nextIndex].focus();
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevIndex = (index - 1 + links.length) % links.length;
                    links[prevIndex].focus();
                }
            });
        });
    }
}

class SmoothScrollManager {
    constructor() {
        this.links = document.querySelectorAll('a[href^="#"]');
        this.init();
    }

    init() {
        this.links.forEach(link => {
            link.addEventListener('click', (e) => this.handleClick(e, link));
        });
    }

    handleClick(event, link) {
        const href = link.getAttribute('href');
        if (href === '#') return;

        event.preventDefault();
        const target = document.querySelector(href);

        if (target) {
            const offset = this.calculateOffset();
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - offset;

            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });

            history.pushState(null, null, href);
        }
    }

    calculateOffset() {
        const header = document.querySelector('.header');
        return header ? header.offsetHeight + 10 : 0;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const mobileNav = new MobileNavigation('.nav', '.nav-toggle', '.nav-links');
    const smoothScroll = new SmoothScrollManager();
});
