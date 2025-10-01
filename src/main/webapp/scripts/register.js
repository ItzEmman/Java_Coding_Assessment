class ManulifeRegisterForm {
    constructor() {
        this.form = document.getElementById('registerForm');
        this.usernameInput = document.getElementById('username');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.confirmPasswordInput = document.getElementById('confirmPassword');
        this.passwordToggle = document.getElementById('passwordToggle');
        this.submitButton = document.querySelector('.login-btn');
        this.successMessage = document.getElementById('successMessage');
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupPasswordToggle();
    }

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (this.usernameInput) {
            this.usernameInput.addEventListener('blur', () => this.validateUsername());
            this.usernameInput.addEventListener('input', () => this.clearError('username'));
        }

        if (this.emailInput) {
            this.emailInput.addEventListener('blur', () => this.validateEmail());
            this.emailInput.addEventListener('input', () => this.clearError('email'));
        }

        if (this.passwordInput) {
            this.passwordInput.addEventListener('blur', () => this.validatePassword());
            this.passwordInput.addEventListener('input', () => this.clearError('password'));
        }

        if (this.confirmPasswordInput) {
            this.confirmPasswordInput.addEventListener('blur', () => this.validateConfirmPassword());
            this.confirmPasswordInput.addEventListener('input', () => this.clearError('confirmPassword'));
        }
    }

    setupPasswordToggle() {
        if (this.passwordToggle && this.passwordInput) {
            this.passwordToggle.addEventListener('click', () => {
                const type = this.passwordInput.type === 'password' ? 'text' : 'password';
                this.passwordInput.type = type;

                const toggleText = this.passwordToggle.querySelector('.toggle-text');
                if (toggleText) {
                    toggleText.textContent = type === 'password' ? 'SHOW' : 'HIDE';
                }
            });
        }
    }

    validateUsername() {
        const username = this.usernameInput?.value.trim();
        if (!username) {
            this.showError('username', 'Username is required');
            return false;
        }
        this.clearError('username');
        return true;
    }

    validateEmail() {
        const email = this.emailInput?.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            this.showError('email', 'Email address is required');
            return false;
        }

        if (!emailRegex.test(email)) {
            this.showError('email', 'Please enter a valid email address');
            return false;
        }

        this.clearError('email');
        return true;
    }

    validatePassword() {
        const password = this.passwordInput?.value;

        if (!password) {
            this.showError('password', 'Password is required');
            return false;
        }

        if (password.length < 6) {
            this.showError('password', 'Password must be at least 6 characters long');
            return false;
        }

        this.clearError('password');
        return true;
    }

    validateConfirmPassword() {
        const password = this.passwordInput?.value;
        const confirmPassword = this.confirmPasswordInput?.value;

        if (!confirmPassword) {
            this.showError('confirmPassword', 'Please confirm your password');
            return false;
        }

        if (password !== confirmPassword) {
            this.showError('confirmPassword', 'Passwords do not match');
            return false;
        }

        this.clearError('confirmPassword');
        return true;
    }

    showError(field, message) {
        const input = document.getElementById(field);
        const formGroup = input?.closest('.form-group');
        const errorElement = document.getElementById(`${field}Error`);

        if (formGroup && errorElement) {
            formGroup.classList.add('error');
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
    }

    clearError(field) {
        const input = document.getElementById(field);
        const formGroup = input?.closest('.form-group');
        const errorElement = document.getElementById(`${field}Error`);

        if (formGroup && errorElement) {
            formGroup.classList.remove('error');
            errorElement.classList.remove('show');
            setTimeout(() => {
                errorElement.textContent = '';
            }, 300);
        }
    }

    async handleSubmit(e) {
        e.preventDefault();

        const isUsernameValid = this.validateUsername();
        const isEmailValid = this.validateEmail();
        const isPasswordValid = this.validatePassword();
        const isConfirmValid = this.validateConfirmPassword();

        if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmValid) {
            return;
        }

        this.setLoading(true);

        try {
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    username: this.usernameInput.value.trim(),
                    password: this.passwordInput.value,
                    confirmPassword: this.confirmPasswordInput.value,
                    email: this.emailInput.value.trim()
                })
            });

            const data = await response.text();
            this.responseValidation(data);
        } catch (error) {
            this.showError('confirmPassword', 'Registration failed. Please try again.');
        } finally {
            this.setLoading(false);
        }
    }

    responseValidation(data) {
        try {
            const response = JSON.parse(data);
            this.successMessage.textContent = response.message;
            this.successMessage.className = '';

            if (response.status === 'success-register' && response.redirectUrl) {
                this.successMessage.classList.add('text-success');
                setTimeout(() => {
                    window.location.href = response.redirectUrl;
                }, 500);
            } else {
                this.successMessage.classList.add('text-danger');
            }
        } catch (e) {
            console.error('Invalid JSON from server:', data);
            this.successMessage.textContent = "Unexpected server response.";
            this.successMessage.className = "text-warning";
        }
    }

    setLoading(loading) {
        if (this.submitButton) {
            this.submitButton.classList.toggle('loading', loading);
            this.submitButton.disabled = loading;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ManulifeRegisterForm();
});
