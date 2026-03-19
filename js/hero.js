'use strict';

class TypeWriter {
    constructor(element, words, options = {}) {
        this.element = typeof element === 'string'
            ? document.querySelector(element)
            : element;
        this.words = words;
        this.currentWordIndex = 0;
        this.currentCharIndex = 0;
        this.isDeleting = false;
        this.isWaiting = false;

        this.typeSpeed = options.typeSpeed || 100;
        this.deleteSpeed = options.deleteSpeed || 50;
        this.waitTime = options.waitTime || 2000;
        this.loop = options.loop !== undefined ? options.loop : true;
        this.cursor = options.cursor !== undefined ? options.cursor : true;

        if (this.element) {
            this.init();
        }
    }

    init() {
        if (this.cursor) {
            const cursorSpan = document.createElement('span');
            cursorSpan.classList.add('typing-cursor');
            this.element.parentNode.insertBefore(cursorSpan, this.element.nextSibling);
        }
        this.type();
    }

    type() {
        const currentWord = this.words[this.currentWordIndex];
        let displayText;

        if (this.isDeleting) {
            this.currentCharIndex--;
            displayText = currentWord.substring(0, this.currentCharIndex);
        } else {
            this.currentCharIndex++;
            displayText = currentWord.substring(0, this.currentCharIndex);
        }

        this.element.textContent = displayText;

        let nextDelay = this.isDeleting ? this.deleteSpeed : this.typeSpeed;

        if (!this.isDeleting && this.currentCharIndex === currentWord.length) {
            nextDelay = this.waitTime;
            this.isDeleting = true;
        } else if (this.isDeleting && this.currentCharIndex === 0) {
            this.isDeleting = false;
            this.currentWordIndex++;

            if (this.currentWordIndex >= this.words.length) {
                if (this.loop) {
                    this.currentWordIndex = 0;
                } else {
                    return;
                }
            }
            nextDelay = 500;
        }

        this.timeout = setTimeout(() => this.type(), nextDelay);
    }

    stop() {
        if (this.timeout) {
            clearTimeout(this.timeout);
        }
    }

    reset() {
        this.stop();
        this.currentWordIndex = 0;
        this.currentCharIndex = 0;
        this.isDeleting = false;
        this.element.textContent = '';
        this.type();
    }
}

class HeroAnimation {
    constructor(heroSelector) {
        this.hero = document.querySelector(heroSelector);
        this.particles = [];
        this.animationFrame = null;
        this.canvas = null;
        this.ctx = null;

        if (this.hero) {
            this.init();
        }
    }

    init() {
        this.createCanvas();
        this.generateParticles(50);
        this.animate();
        this.handleResize();
        this.setupGreetingAnimation();
    }

    createCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.position = 'absolute';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none';
        this.canvas.style.zIndex = '0';

        this.hero.style.position = 'relative';
        this.hero.insertBefore(this.canvas, this.hero.firstChild);

        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
    }

    resizeCanvas() {
        this.canvas.width = this.hero.offsetWidth;
        this.canvas.height = this.hero.offsetHeight;
    }

    generateParticles(count) {
        this.particles = [];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,
                opacity: Math.random() * 0.5 + 0.1,
                color: this.getRandomColor()
            });
        }
    }

    getRandomColor() {
        const colors = ['108, 92, 231', '0, 206, 201', '253, 121, 168', '162, 155, 254'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((particle, index) => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;

            if (particle.x < 0 || particle.x > this.canvas.width) particle.speedX *= -1;
            if (particle.y < 0 || particle.y > this.canvas.height) particle.speedY *= -1;

            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${particle.color}, ${particle.opacity})`;
            this.ctx.fill();

            this.particles.forEach((otherParticle, otherIndex) => {
                if (index === otherIndex) return;
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 150) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(otherParticle.x, otherParticle.y);
                    this.ctx.strokeStyle = `rgba(${particle.color}, ${0.1 * (1 - distance / 150)})`;
                    this.ctx.lineWidth = 0.5;
                    this.ctx.stroke();
                }
            });
        });

        this.animationFrame = requestAnimationFrame(() => this.animate());
    }

    handleResize() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.resizeCanvas();
                this.generateParticles(50);
            }, 250);
        });
    }

    setupGreetingAnimation() {
        const greeting = this.hero.querySelector('.hero-greeting');
        const name = this.hero.querySelector('.hero-name');
        const cta = this.hero.querySelector('.hero-cta');

        const elements = [greeting, name, cta].filter(Boolean);

        elements.forEach((el, index) => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = `opacity 0.8s ease ${index * 0.2}s, transform 0.8s ease ${index * 0.2}s`;

            setTimeout(() => {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
            }, 100);
        });
    }

    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const typeWriter = new TypeWriter('.hero-title', [
        'Frontend Developer',
        'UI/UX Designer',
        'Creative Thinker',
        'Problem Solver'
    ], {
        typeSpeed: 80,
        deleteSpeed: 40,
        waitTime: 2500
    });

    const heroAnimation = new HeroAnimation('.hero');
});
