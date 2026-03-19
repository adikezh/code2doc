'use strict';

class ProjectFilter {
    constructor(gridSelector, filterSelector) {
        this.grid = document.querySelector(gridSelector);
        this.filterContainer = document.querySelector(filterSelector);
        this.cards = [];
        this.activeFilter = 'all';
        this.isAnimating = false;

        if (this.grid) {
            this.init();
        }
    }

    init() {
        this.cards = Array.from(this.grid.querySelectorAll('.project-card'));
        this.setupFilters();
        this.setupCardHoverEffects();
        this.setupSearchFilter();
    }

    setupFilters() {
        if (!this.filterContainer) return;

        const buttons = this.filterContainer.querySelectorAll('.filter-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.isAnimating) return;

                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.dataset.filter;
                this.filterCards(filter);
            });
        });
    }

    filterCards(category) {
        if (this.isAnimating || category === this.activeFilter) return;

        this.isAnimating = true;
        this.activeFilter = category;

        const visibleCards = [];
        const hiddenCards = [];

        this.cards.forEach(card => {
            const cardCategory = card.dataset.category;
            if (category === 'all' || cardCategory === category) {
                visibleCards.push(card);
            } else {
                hiddenCards.push(card);
            }
        });

        hiddenCards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.8)';
        });

        setTimeout(() => {
            hiddenCards.forEach(card => {
                card.style.display = 'none';
            });

            visibleCards.forEach((card, index) => {
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, index * 80);
            });

            setTimeout(() => {
                this.isAnimating = false;
            }, visibleCards.length * 80 + 300);
        }, 300);
    }

    setupCardHoverEffects() {
        this.cards.forEach(card => {
            card.addEventListener('mouseenter', (e) => {
                this.handleTiltEffect(card, e, true);
            });

            card.addEventListener('mousemove', (e) => {
                this.handleTiltEffect(card, e);
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
                card.style.boxShadow = '';
            });
        });
    }

    handleTiltEffect(card, event, isEnter = false) {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -5;
        const rotateY = ((x - centerX) / centerX) * 5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        card.style.boxShadow = `${-rotateY}px ${rotateX}px 30px rgba(0,0,0,0.15)`;
    }

    setupSearchFilter() {
        const searchInput = document.querySelector('#portfolio-search');
        if (!searchInput) return;

        let debounceTimer;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                this.searchCards(e.target.value.toLowerCase().trim());
            }, 300);
        });
    }

    searchCards(query) {
        if (!query) {
            this.cards.forEach(card => {
                card.style.display = 'block';
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            });
            return;
        }

        this.cards.forEach(card => {
            const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
            const description = card.querySelector('p')?.textContent.toLowerCase() || '';
            const tags = Array.from(card.querySelectorAll('.project-tag'))
                .map(tag => tag.textContent.toLowerCase());

            const matches = title.includes(query) ||
                description.includes(query) ||
                tags.some(tag => tag.includes(query));

            if (matches) {
                card.style.display = 'block';
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    getVisibleCards() {
        return this.cards.filter(card => card.style.display !== 'none');
    }

    sortCards(compareFn) {
        const sorted = [...this.cards].sort(compareFn);
        sorted.forEach(card => {
            this.grid.appendChild(card);
        });
    }

    shuffleCards() {
        const shuffled = [...this.cards];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        shuffled.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'scale(0.8)';
            setTimeout(() => {
                this.grid.appendChild(card);
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            }, index * 100);
        });
    }
}

class ProjectModal {
    constructor() {
        this.modal = null;
        this.isOpen = false;
        this.setupModal();
    }

    setupModal() {
        this.modal = document.createElement('div');
        this.modal.classList.add('project-modal');
        this.modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content">
                <button class="modal-close" aria-label="Close modal">&times;</button>
                <div class="modal-body"></div>
            </div>
        `;

        this.modal.style.cssText = `
            display: none; position: fixed; top: 0; left: 0;
            width: 100%; height: 100%; z-index: 2000;
        `;

        document.body.appendChild(this.modal);

        const overlay = this.modal.querySelector('.modal-overlay');
        const closeBtn = this.modal.querySelector('.modal-close');

        overlay.addEventListener('click', () => this.close());
        closeBtn.addEventListener('click', () => this.close());

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }

    open(projectCard) {
        if (this.isOpen) return;
        this.isOpen = true;

        const title = projectCard.querySelector('h3')?.textContent || '';
        const description = projectCard.querySelector('p')?.textContent || '';
        const tags = projectCard.querySelector('.project-tags')?.innerHTML || '';

        const body = this.modal.querySelector('.modal-body');
        body.innerHTML = `
            <h2>${this.escapeHtml(title)}</h2>
            <p>${this.escapeHtml(description)}</p>
            <div class="project-tags">${tags}</div>
        `;

        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden';

        requestAnimationFrame(() => {
            this.modal.classList.add('active');
        });
    }

    close() {
        if (!this.isOpen) return;
        this.isOpen = false;

        this.modal.classList.remove('active');
        document.body.style.overflow = '';

        setTimeout(() => {
            this.modal.style.display = 'none';
        }, 300);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const projectFilter = new ProjectFilter('#portfolio-grid', '.portfolio-filters');
    const projectModal = new ProjectModal();

    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('a')) {
                projectModal.open(card);
            }
        });
    });
});
