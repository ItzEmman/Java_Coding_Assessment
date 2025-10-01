class ManulifeLoginForm {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        this.passwordToggle = document.getElementById('passwordToggle');
        this.submitButton = document.querySelector('.login-btn');
        this.successMessage = document.getElementById('successMessage');
        this.socialButtons = document.querySelectorAll('.social-btn');
        this.validationMessage = document.getElementById('successMessage');

        this.init();
    }

    init() {
        this.bindEvents();
        this.setupPasswordToggle();
        this.setupSocialButtons();
    }

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (this.usernameInput) {
            this.usernameInput.addEventListener('blur', () => this.validateUsername());
            this.usernameInput.addEventListener('input', () => this.clearError('username'));
        }

        if (this.passwordInput) {
            this.passwordInput.addEventListener('blur', () => this.validatePassword());
            this.passwordInput.addEventListener('input', () => this.clearError('password'));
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

    setupSocialButtons() {
        if (this.socialButtons.length > 0) {
            this.socialButtons.forEach(button => {
                button.addEventListener('click', () => {
                    const socialText = button.querySelector('.social-text')?.textContent || 'Unknown';
                    this.handleSocialLogin(socialText, button);
                });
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
        const isPasswordValid = this.validatePassword();

        if (!isUsernameValid || !isPasswordValid) {
            console.warn("Validation failed. Username or password is invalid.");
            return;
        }

        const username = this.usernameInput.value.trim();
        const password = this.passwordInput.value.trim();

        console.log("Submitting login with:", { username, password });

        this.setLoading(true);

        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({ username, password })
            });

            const data = await response.text();
            console.log("Raw server response:", data);
            this.responseValidation(data);
        } catch (error) {
            console.error('Login request failed:', error);
            this.showError('password', 'Authentication failed. Please try again.');
        } finally {
            this.setLoading(false);
        }
    }

    responseValidation(data) {
        try {
            const response = JSON.parse(data);
            console.log("Parsed response:", response);

            this.validationMessage.textContent = response.message;
            this.validationMessage.className = '';

            if (response.status === 'success-login') {
                this.validationMessage.classList.add('text-success');
                this.showSuccess();
            } else {
                this.validationMessage.classList.add('text-danger');
            }
        } catch (e) {
            console.error('Failed to parse server response:', data);
            this.validationMessage.textContent = "Unexpected server response.";
            this.validationMessage.className = "text-warning";
        }
    }

    async handleSocialLogin(provider, button) {
        console.log(`Initiating ${provider} authentication...`);
        button.style.pointerEvents = 'none';
        button.style.opacity = '0.7';

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            console.log(`Redirecting to ${provider} authentication...`);
        } catch (error) {
            console.error(`${provider} authentication failed: ${error.message}`);
        } finally {
            button.style.pointerEvents = 'auto';
            button.style.opacity = '1';
        }
    }

    setLoading(loading) {
        if (this.submitButton) {
            this.submitButton.classList.toggle('loading', loading);
            this.submitButton.disabled = loading;
        }

        this.socialButtons.forEach(button => {
            button.style.pointerEvents = loading ? 'none' : 'auto';
            button.style.opacity = loading ? '0.6' : '1';
        });
    }

    showSuccess() {
        if (this.form) {
            this.form.style.transform = 'scale(0.95)';
            this.form.style.opacity = '0';

            setTimeout(() => {
                this.form.style.display = 'none';
                const socialLogin = document.querySelector('.social-login');
                const signupLink = document.querySelector('.signup-link');

                if (socialLogin) socialLogin.style.display = 'none';
                if (signupLink) signupLink.style.display = 'none';

                if (this.successMessage) {
                    this.successMessage.classList.add('show');
                }
            }, 300);

            setTimeout(() => {
                console.log('Redirecting to dashboard...');
            }, 3000);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ManulifeLoginForm();
});