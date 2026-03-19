'use strict';

class FormValidator {
    constructor(formSelector) {
        this.form = document.querySelector(formSelector);
        this.fields = new Map();
        this.errors = new Map();
        this.isSubmitting = false;

        if (this.form) {
            this.init();
        }
    }

    init() {
        this.registerFields();
        this.setupRealTimeValidation();
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }

    registerFields() {
        const inputs = this.form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            const rules = this.getFieldRules(input);
            this.fields.set(input.name, { element: input, rules });
        });
    }

    getFieldRules(input) {
        const rules = [];
        const type = input.type || input.tagName.toLowerCase();
        const name = input.name;

        if (input.required || input.dataset.required === 'true') {
            rules.push({
                type: 'required',
                message: `${this.getFieldLabel(name)} is required`
            });
        }

        if (type === 'email' || name === 'email') {
            rules.push({
                type: 'email',
                message: 'Please enter a valid email address'
            });
        }

        if (input.minLength > 0) {
            rules.push({
                type: 'minLength',
                value: input.minLength,
                message: `Must be at least ${input.minLength} characters`
            });
        }

        if (input.maxLength > 0 && input.maxLength < 524288) {
            rules.push({
                type: 'maxLength',
                value: input.maxLength,
                message: `Must be no more than ${input.maxLength} characters`
            });
        }

        if (input.pattern) {
            rules.push({
                type: 'pattern',
                value: new RegExp(input.pattern),
                message: input.title || 'Invalid format'
            });
        }

        if (name === 'phone') {
            rules.push({
                type: 'phone',
                message: 'Please enter a valid phone number'
            });
        }

        return rules;
    }

    getFieldLabel(fieldName) {
        const labels = {
            name: 'Name',
            email: 'Email',
            subject: 'Subject',
            message: 'Message',
            phone: 'Phone number'
        };
        return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
    }

    validateField(name) {
        const field = this.fields.get(name);
        if (!field) return true;

        const { element, rules } = field;
        const value = element.value.trim();
        const fieldErrors = [];

        for (const rule of rules) {
            const error = this.checkRule(value, rule);
            if (error) {
                fieldErrors.push(error);
            }
        }

        if (fieldErrors.length > 0) {
            this.errors.set(name, fieldErrors);
            this.showFieldError(element, fieldErrors[0]);
            return false;
        }

        this.errors.delete(name);
        this.clearFieldError(element);
        return true;
    }

    checkRule(value, rule) {
        switch (rule.type) {
            case 'required':
                if (!value) return rule.message;
                break;

            case 'email': {
                const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                if (value && !emailRegex.test(value)) return rule.message;
                break;
            }

            case 'minLength':
                if (value && value.length < rule.value) return rule.message;
                break;

            case 'maxLength':
                if (value && value.length > rule.value) return rule.message;
                break;

            case 'pattern':
                if (value && !rule.value.test(value)) return rule.message;
                break;

            case 'phone': {
                const phoneRegex = /^[+]?[\d\s()-]{7,15}$/;
                if (value && !phoneRegex.test(value)) return rule.message;
                break;
            }

            default:
                break;
        }
        return null;
    }

    showFieldError(element, message) {
        const group = element.closest('.form-group');
        if (!group) return;

        group.classList.add('error');
        group.classList.remove('success');

        let errorEl = group.querySelector('.form-error');
        if (!errorEl) {
            errorEl = document.createElement('span');
            errorEl.classList.add('form-error');
            group.appendChild(errorEl);
        }
        errorEl.textContent = message;
        errorEl.style.display = 'block';

        element.setAttribute('aria-invalid', 'true');
        element.setAttribute('aria-describedby', `${element.name}-error`);
        errorEl.id = `${element.name}-error`;
    }

    clearFieldError(element) {
        const group = element.closest('.form-group');
        if (!group) return;

        group.classList.remove('error');
        group.classList.add('success');

        const errorEl = group.querySelector('.form-error');
        if (errorEl) {
            errorEl.style.display = 'none';
        }

        element.removeAttribute('aria-invalid');
        element.removeAttribute('aria-describedby');
    }

    setupRealTimeValidation() {
        this.fields.forEach((field, name) => {
            const { element } = field;

            element.addEventListener('blur', () => {
                this.validateField(name);
            });

            element.addEventListener('input', () => {
                if (this.errors.has(name)) {
                    this.validateField(name);
                }
            });
        });
    }

    validateAll() {
        let isValid = true;

        this.fields.forEach((_field, name) => {
            if (!this.validateField(name)) {
                isValid = false;
            }
        });

        return isValid;
    }

    async handleSubmit(event) {
        event.preventDefault();

        if (this.isSubmitting) return;

        if (!this.validateAll()) {
            const firstError = this.form.querySelector('.form-group.error input, .form-group.error textarea');
            if (firstError) {
                firstError.focus();
            }
            return;
        }

        this.isSubmitting = true;
        const submitBtn = this.form.querySelector('[type="submit"]');
        const originalText = submitBtn?.textContent;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
        }

        try {
            const formData = this.getFormData();
            await this.submitForm(formData);
            this.showSuccess('Your message has been sent successfully!');
            this.form.reset();
            this.fields.forEach((_field, name) => {
                const el = this.fields.get(name).element;
                this.clearFieldError(el);
                el.closest('.form-group')?.classList.remove('success');
            });
        } catch (error) {
            this.showError('Failed to send message. Please try again later.');
        } finally {
            this.isSubmitting = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    }

    getFormData() {
        const data = {};
        this.fields.forEach((field, name) => {
            data[name] = field.element.value.trim();
        });
        return data;
    }

    async submitForm(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({ success: true, data });
            }, 1500);
        });
    }

    showSuccess(message) {
        let successEl = this.form.querySelector('.form-success');
        if (!successEl) {
            successEl = document.createElement('div');
            successEl.classList.add('form-success');
            this.form.appendChild(successEl);
        }
        successEl.textContent = message;
        successEl.style.display = 'block';

        setTimeout(() => {
            successEl.style.display = 'none';
        }, 5000);
    }

    showError(message) {
        let errorEl = this.form.querySelector('.form-submit-error');
        if (!errorEl) {
            errorEl = document.createElement('div');
            errorEl.classList.add('form-submit-error');
            errorEl.style.cssText = 'padding: 1rem; background: var(--error); color: #fff; border-radius: 8px; text-align: center; margin-top: 1rem;';
            this.form.appendChild(errorEl);
        }
        errorEl.textContent = message;
        errorEl.style.display = 'block';

        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    }
}

class CharacterCounter {
    constructor(textareaSelector, maxLength) {
        this.textarea = document.querySelector(textareaSelector);
        this.maxLength = maxLength;
        this.counter = null;

        if (this.textarea) {
            this.init();
        }
    }

    init() {
        this.counter = document.createElement('span');
        this.counter.classList.add('char-counter');
        this.counter.style.cssText = 'display: block; text-align: right; font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;';

        this.textarea.parentNode.appendChild(this.counter);
        this.update();

        this.textarea.addEventListener('input', () => this.update());
    }

    update() {
        const remaining = this.maxLength - this.textarea.value.length;
        this.counter.textContent = `${remaining} characters remaining`;

        if (remaining < 20) {
            this.counter.style.color = 'var(--error)';
        } else if (remaining < 50) {
            this.counter.style.color = 'var(--warning)';
        } else {
            this.counter.style.color = 'var(--text-secondary)';
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const formValidator = new FormValidator('#contact-form');
    const charCounter = new CharacterCounter('#contact-message', 500);
});
