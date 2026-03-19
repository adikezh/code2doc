'use strict';

class SkillBar {
    constructor(element) {
        this.element = element;
        this.fill = element.querySelector('.skill-fill');
        this.level = parseInt(element.dataset.level, 10) || 0;
        this.animated = false;
        this.counterElement = null;
    }

    animate() {
        if (this.animated || !this.fill) return;
        this.animated = true;

        requestAnimationFrame(() => {
            this.fill.style.width = `${this.level}%`;
        });

        this.animateCounter();
    }

    animateCounter() {
        const nameEl = this.element.querySelector('.skill-name');
        if (!nameEl) return;

        this.counterElement = document.createElement('span');
        this.counterElement.classList.add('skill-percentage');
        this.counterElement.style.marginLeft = '0.5rem';
        this.counterElement.style.fontWeight = '400';
        this.counterElement.style.fontSize = '0.8rem';
        this.counterElement.style.color = 'var(--text-secondary)';
        nameEl.appendChild(this.counterElement);

        const duration = 1500;
        const startTime = performance.now();
        const startValue = 0;
        const endValue = this.level;

        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const eased = this.easeOutCubic(progress);
            const currentValue = Math.round(startValue + (endValue - startValue) * eased);

            this.counterElement.textContent = `${currentValue}%`;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };

        requestAnimationFrame(updateCounter);
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    reset() {
        this.animated = false;
        if (this.fill) {
            this.fill.style.width = '0';
        }
        if (this.counterElement) {
            this.counterElement.remove();
            this.counterElement = null;
        }
    }
}

class SkillsManager {
    constructor(containerSelector) {
        this.container = document.querySelector(containerSelector);
        this.skillBars = [];
        this.observer = null;
        this.statsAnimated = false;

        if (this.container) {
            this.init();
        }
    }

    init() {
        this.createSkillBars();
        this.setupObserver();
        this.setupStatCounters();
    }

    createSkillBars() {
        const items = this.container.querySelectorAll('.skill-item');
        items.forEach(item => {
            this.skillBars.push(new SkillBar(item));
        });
    }

    setupObserver() {
        const options = {
            root: null,
            rootMargin: '0px',
            threshold: 0.3
        };

        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.animateAllBars();
                    this.animateStats();
                }
            });
        }, options);

        this.observer.observe(this.container);
    }

    animateAllBars() {
        this.skillBars.forEach((bar, index) => {
            setTimeout(() => {
                bar.animate();
            }, index * 150);
        });
    }

    setupStatCounters() {
        this.statNumbers = document.querySelectorAll('.stat-number[data-count]');
    }

    animateStats() {
        if (this.statsAnimated) return;
        this.statsAnimated = true;

        this.statNumbers.forEach(el => {
            const target = parseInt(el.dataset.count, 10);
            this.countUp(el, 0, target, 2000);
        });
    }

    countUp(element, start, end, duration) {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            const eased = 1 - Math.pow(1 - progress, 4);
            const current = Math.round(start + (end - start) * eased);

            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };

        requestAnimationFrame(update);
    }

    getSkillLevels() {
        return this.skillBars.map(bar => ({
            skill: bar.element.dataset.skill,
            level: bar.level,
            animated: bar.animated
        }));
    }

    updateSkillLevel(skillName, newLevel) {
        const bar = this.skillBars.find(b => b.element.dataset.skill === skillName);
        if (bar) {
            bar.level = Math.max(0, Math.min(100, newLevel));
            bar.reset();
            bar.animate();
        }
    }

    addSkill(name, level) {
        const skillItem = document.createElement('div');
        skillItem.classList.add('skill-item');
        skillItem.dataset.skill = name.toLowerCase().replace(/\s+/g, '-');
        skillItem.dataset.level = String(level);

        skillItem.innerHTML = `
            <span class="skill-name">${this.escapeHtml(name)}</span>
            <div class="skill-bar">
                <div class="skill-fill"></div>
            </div>
        `;

        this.container.appendChild(skillItem);
        const newBar = new SkillBar(skillItem);
        this.skillBars.push(newBar);

        setTimeout(() => newBar.animate(), 100);
        return newBar;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }
        this.skillBars.forEach(bar => bar.reset());
        this.skillBars = [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const skillsManager = new SkillsManager('#skills-container');
});
