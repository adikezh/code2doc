class ScrollAnimator {
  constructor(options = {}) {
    this.threshold = options.threshold || 0.1;
    this.rootMargin = options.rootMargin || '0px';
    this.animationClass = options.animationClass || 'animate-in';
    this.observer = null;
    this.init();
  }

  init() {
    this.observer = new IntersectionObserver(
      (entries) => this.handleIntersect(entries),
      {
        threshold: this.threshold,
        rootMargin: this.rootMargin,
      }
    );

    this.observeElements();
  }

  observeElements() {
    const elements = document.querySelectorAll('[data-animate]');
    elements.forEach((el) => {
      el.classList.add('animate-hidden');
      this.observer.observe(el);
    });
  }

  handleIntersect(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.animateDelay || 0;
        const type = el.dataset.animate || 'fadeIn';

        setTimeout(() => {
          el.classList.remove('animate-hidden');
          el.classList.add(this.animationClass, `animate-${type}`);
        }, parseInt(delay));

        this.observer.unobserve(el);
      }
    });
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }
}

class CounterAnimation {
  constructor(element, target, duration = 2000) {
    this.element = element;
    this.target = parseInt(target);
    this.duration = duration;
    this.startTime = null;
    this.currentValue = 0;
  }

  start() {
    this.startTime = performance.now();
    this.animate();
  }

  animate() {
    const elapsed = performance.now() - this.startTime;
    const progress = Math.min(elapsed / this.duration, 1);
    const eased = this.easeOutCubic(progress);

    this.currentValue = Math.floor(eased * this.target);
    this.element.textContent = this.currentValue;

    if (progress < 1) {
      requestAnimationFrame(() => this.animate());
    }
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
}

function initAnimations() {
  const animator = new ScrollAnimator({
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px',
  });
  return animator;
}
