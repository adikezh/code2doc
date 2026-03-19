class LazyLoader {
  constructor(selector = 'img[data-src]') {
    this.selector = selector;
    this.observer = null;
    this.loaded = 0;
    this.init();
  }

  init() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => this.onIntersect(entries),
        { rootMargin: '200px 0px' }
      );
      this.observe();
    } else {
      this.loadAll();
    }
  }

  observe() {
    const images = document.querySelectorAll(this.selector);
    images.forEach(img => this.observer.observe(img));
  }

  onIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.loadImage(entry.target);
        this.observer.unobserve(entry.target);
      }
    });
  }

  loadImage(img) {
    const src = img.dataset.src;
    if (!src) return;

    img.src = src;
    img.removeAttribute('data-src');
    img.classList.add('loaded');
    this.loaded++;
  }

  loadAll() {
    const images = document.querySelectorAll(this.selector);
    images.forEach(img => this.loadImage(img));
  }

  getStats() {
    return { loaded: this.loaded };
  }
}

class ResourcePreloader {
  constructor() {
    this.preloaded = new Set();
  }

  preloadImage(url) {
    if (this.preloaded.has(url)) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    document.head.appendChild(link);
    this.preloaded.add(url);
  }

  preloadFont(url) {
    if (this.preloaded.has(url)) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.href = url;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
    this.preloaded.add(url);
  }

  prefetchPage(url) {
    if (this.preloaded.has(url)) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
    this.preloaded.add(url);
  }
}

class PerformanceMonitor {
  constructor() {
    this.metrics = {};
  }

  measure(name, fn) {
    const start = performance.now();
    const result = fn();
    const duration = performance.now() - start;
    this.metrics[name] = duration;
    return result;
  }

  async measureAsync(name, fn) {
    const start = performance.now();
    const result = await fn();
    const duration = performance.now() - start;
    this.metrics[name] = duration;
    return result;
  }

  getMetrics() {
    return { ...this.metrics };
  }

  logMetrics() {
    Object.entries(this.metrics).forEach(([name, duration]) => {
      console.log(`${name}: ${duration.toFixed(2)}ms`);
    });
  }
}

function initPerformance() {
  const loader = new LazyLoader();
  const preloader = new ResourcePreloader();
  const monitor = new PerformanceMonitor();
  return { loader, preloader, monitor };
}
