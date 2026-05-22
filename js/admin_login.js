// const API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('adminLoginForm');
    const loginBtn = document.getElementById('login-btn');
    const roleSelect = document.getElementById('roleSelect');

    function showError(wrapperId, errorMsgId, message) {
        const wrapper = document.getElementById(wrapperId);
        const errorSpan = document.getElementById(errorMsgId);
        if (wrapper) wrapper.classList.add('input-error');
        if (errorSpan) {
            errorSpan.innerText = message;
            errorSpan.classList.add('visible');
        }
    }

    function clearErrors() {
        document.querySelectorAll('.input-field').forEach(el => el.classList.remove('input-error'));
        document.querySelectorAll('.error-msg').forEach(el => el.classList.remove('visible'));
    }

    async function fetchRoles() {
        try {
            const response = await fetch(`${API_BASE_URL}/role/get-all-roles-forselect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({})
            });
            const result = await response.json();
            if (result.status) {
                roleSelect.innerHTML = '<option value="" disabled selected>Select your role</option>';
                result.data.forEach(roleObj => {
                    const option = document.createElement('option');
                    option.value = roleObj.role; 
                    option.textContent = roleObj.label; 
                    roleSelect.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Role Fetch Error:', error);
            roleSelect.innerHTML = '<option value="" disabled>Server error</option>';
        }
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); 
            clearErrors(); 
            const email = document.getElementById('emailInput').value.trim();
            const password = document.getElementById('passInput').value.trim();
            const role = roleSelect.value;
            let isValid = true;

            if (!email) { showError('email-wrapper', 'error-email', 'Email is required'); isValid = false; }
            if (!password) { showError('password-wrapper', 'error-password', 'Password is required'); isValid = false; }
            if (!role) { showError('role-wrapper', 'error-role', 'Please select a role'); isValid = false; }
            if (!isValid) return;

            const originalBtnText = loginBtn.innerText;
            loginBtn.innerText = "Verifying...";
            loginBtn.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/citizen-auth/admin-login-complaint-dashboard`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password, role })
                });
                const data = await response.json();
                // --- Inside login.js: Update the successful login redirect ---
                if (response.ok && data.status) {
                    localStorage.setItem('adminToken', data.token);
                    localStorage.setItem('adminData', JSON.stringify(data.data));
                    const modal = document.getElementById('login-success-modal');
                    if (modal) {
                        modal.style.display = 'flex';
                        setTimeout(() => { 
                            // FIX: Use replace instead of href for better security
                            window.location.replace('dashboard.html'); 
                        }, 1500);
                    }
                }else {
                    showError('password-wrapper', 'error-password', data.message || 'Login failed');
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

    const togglePassword = document.getElementById('viewPassword');
    const passInput = document.getElementById('passInput');
    if (togglePassword && passInput) {
        togglePassword.addEventListener('click', () => {
            const type = passInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passInput.setAttribute('type', type);
            togglePassword.classList.toggle('fa-eye');
            togglePassword.classList.toggle('fa-eye-slash');
        });
    }
    fetchRoles();
});