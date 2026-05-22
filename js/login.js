// CONFIGURATION: Make sure this matches your backend URL exactly
// const API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', () => {

    const loginForm = document.getElementById('login-form');
    const loginBtn = document.getElementById('login-btn');

    // 1. Helper Function to Show Error
    function showError(wrapperId, errorMsgId, message) {
        const wrapper = document.getElementById(wrapperId);
        const errorSpan = document.getElementById(errorMsgId);
        
        if (wrapper) wrapper.classList.add('input-error');
        if (errorSpan) {
            errorSpan.innerText = message;
            errorSpan.classList.add('visible');
        }
    }

    // 2. Helper Function to Clear Errors
    function clearErrors() {
        document.querySelectorAll('.mobile-input-wrapper, .password-input-wrapper').forEach(el => {
            el.classList.remove('input-error');
        });
        document.querySelectorAll('.error-msg').forEach(el => {
            el.classList.remove('visible');
        });
    }

    // 3. Clear errors when user types
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('input', clearErrors);
    });

    // 4. Submit Handler
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            
            e.preventDefault(); 
            clearErrors(); 

            const mobileInput = document.getElementById('mobile');
            const passwordInput = document.getElementById('password');
            
            const phone_no = mobileInput.value.trim();
            const password = passwordInput.value.trim();
            
            let isValid = true;

            // --- Validation Logic ---
            if (!phone_no) {
                showError('mobile-wrapper', 'error-mobile', 'Mobile number is required');
                isValid = false;
            } else if (phone_no.length < 10) {
                showError('mobile-wrapper', 'error-mobile', 'Enter valid 10-digit number');
                isValid = false;
            }

            if (!password) {
                showError('password-wrapper', 'error-password', 'Password is required');
                isValid = false;
            }

            if (!isValid) return;

            // --- API Call ---
            const originalBtnText = loginBtn.innerText;
            loginBtn.innerText = "Verifying...";
            loginBtn.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/citizen-auth/citizen-login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        phone_no: phone_no, 
                        password: password
                    })
                });

                const data = await response.json();

                if (response.ok && data.status) {
                    
                    // 1. Save Data
                    localStorage.setItem('authToken', data.token);
                    localStorage.setItem('userData', JSON.stringify(data.data));

                    // 2. SHOW SUCCESS MODAL
                    const modal = document.getElementById('login-success-modal');
                    if (modal) {
                        modal.style.display = 'flex';
                        
                        // 3. Redirect after 2 seconds
                        setTimeout(() => {
                            window.location.href = 'home.html';
                        }, 2000);
                    } else {
                        // Fallback if modal missing
                        window.location.href = 'home.html';
                    }

                } else {
                    showError('password-wrapper', 'error-password', data.message || 'Invalid credentials');
                    loginBtn.innerText = originalBtnText;
                    loginBtn.disabled = false;
                }

            } catch (error) {
                console.error("Network Error:", error);
                alert('Unable to connect to server.');
                loginBtn.innerText = originalBtnText;
                loginBtn.disabled = false;
            }
        });
    }

    // Toggle Password Visibility Logic
    const togglePassword = document.getElementById('toggle-password');
    const passwordInput = document.getElementById('password');
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            togglePassword.classList.toggle('fa-eye');
            togglePassword.classList.toggle('fa-eye-slash');
        });
    }
});