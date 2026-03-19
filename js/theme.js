class ThemeToggle {
  constructor(toggleBtn) {
    this.toggleBtn = document.querySelector(toggleBtn);
    this.currentTheme = localStorage.getItem('theme') || 'light';
    this.init();
  }

  init() {
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    this.updateButton();

    if (this.toggleBtn) {
      this.toggleBtn.addEventListener('click', () => this.toggle());
    }
  }

  toggle() {
    this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.currentTheme);
    localStorage.setItem('theme', this.currentTheme);
    this.updateButton();
    this.dispatchEvent();
  }

  updateButton() {
    if (!this.toggleBtn) return;
    const icon = this.currentTheme === 'light' ? '🌙' : '☀️';
    this.toggleBtn.textContent = icon;
  }

  dispatchEvent() {
    const event = new CustomEvent('themechange', {
      detail: { theme: this.currentTheme }
    });
    document.dispatchEvent(event);
  }

  getTheme() {
    return this.currentTheme;
  }
}

function initTheme() {
  const toggle = new ThemeToggle('#theme-toggle');
  return toggle;
}
