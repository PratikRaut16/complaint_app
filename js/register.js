// CONFIGURATION: Check your backend URL
// const API_BASE_URL = 'http://localhost:3000'; 

document.addEventListener('DOMContentLoaded', async () => {

    // Elements
    const stateSelect = document.getElementById('state');
    const citySelect = document.getElementById('city');
    const nagarSelect = document.getElementById('nagar');
    const wardSelect = document.getElementById('ward');
    const registerBtn = document.getElementById('register-btn');

    // ==========================================
    // 1. VALIDATION HELPERS
    // ==========================================

    function showError(inputId, errorId, message) {
        const inputEl = document.getElementById(inputId);
        const errorEl = document.getElementById(errorId);
        
        if (inputEl) inputEl.classList.add('input-error');
        if (errorEl) {
            if(message) errorEl.innerText = message;
            errorEl.classList.add('visible');
        } 
    }

    function clearErrors() {
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
        document.querySelectorAll('.error-msg').forEach(el => el.classList.remove('visible'));
    }

    function attachInputListeners() {
        const inputs = document.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', function() {
                this.classList.remove('input-error');
                const parent = this.closest('.form-group');
                if(parent) {
                    const error = parent.querySelector('.error-msg');
                    if(error) error.classList.remove('visible');
                }
                const wrapper = this.closest('.mobile-input-wrapper, .password-input-wrapper');
                if(wrapper) wrapper.classList.remove('input-error');
            });
        });
    }
    attachInputListeners();


    // ==========================================
    // 2. FETCH DROPDOWN DATA
    // ==========================================

    async function fetchStates() {
        if (!stateSelect) return;
        try {
            const response = await fetch(`${API_BASE_URL}/states/get-state-forselect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ search: '' }) 
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id;
                    option.textContent = item.state_name;
                    stateSelect.appendChild(option);
                });
            }
        } catch (error) { console.error("Error fetching states:", error); }
    }

    async function fetchCities(stateId) {
        if (!citySelect) return;
        citySelect.innerHTML = '<option value="">Select City</option>';
        citySelect.disabled = true;
        if (nagarSelect) { nagarSelect.innerHTML = '<option value="">Select City First</option>'; nagarSelect.disabled = true; }
        if (wardSelect) { wardSelect.innerHTML = '<option value="">Select Nagar Parishad First</option>'; wardSelect.disabled = true; }

        if (!stateId) return;

        try {
            const response = await fetch(`${API_BASE_URL}/cities/get-all-citiesforselect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ state_id: stateId, search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id;
                    option.textContent = item.city_name;
                    citySelect.appendChild(option);
                });
                citySelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching cities:", error); }
    }

    async function fetchNagarParishads(cityId) {
        if (!nagarSelect) return;
        nagarSelect.innerHTML = '<option value="">Select Nagar Parishad</option>';
        nagarSelect.disabled = true;
        if (wardSelect) { wardSelect.innerHTML = '<option value="">Select Nagar Parishad First</option>'; wardSelect.disabled = true; }

        if (!cityId) return;

        try {
            const response = await fetch(`${API_BASE_URL}/nagarParishads/get-nagarParishad-forselect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ city_id: cityId, search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id;
                    option.textContent = item.parishad_name;
                    nagarSelect.appendChild(option);
                });
                nagarSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching nagar parishads:", error); }
    }

    async function fetchWards(nagarId) {
        if (!wardSelect) return;
        wardSelect.innerHTML = '<option value="">Select Ward Number</option>';
        wardSelect.disabled = true;

        if (!nagarId) return;

        try {
            const response = await fetch(`${API_BASE_URL}/ward/get-ward-for-select`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nagar_parishad_id: nagarId })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id;
                    option.textContent = item.ward_number;
                    wardSelect.appendChild(option);
                });
                wardSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching wards:", error); }
    }

    // Attach Listeners
    await fetchStates();
    if (stateSelect) stateSelect.addEventListener('change', function() { fetchCities(this.value); });
    if (citySelect) citySelect.addEventListener('change', function() { fetchNagarParishads(this.value); });
    if (nagarSelect) nagarSelect.addEventListener('change', function() { fetchWards(this.value); });


    // ==========================================
    // 3. REGISTER LOGIC
    // ==========================================
    if (registerBtn) {
        registerBtn.addEventListener('click', async () => {
            
            clearErrors(); 

            // A. Gather Data
            const fname = document.getElementById('fname').value.trim();
            const lname = document.getElementById('lname').value.trim();
            const dob = document.getElementById('dob').value;
            const genderEl = document.querySelector('input[name="gender"]:checked');
            const gender = genderEl ? genderEl.value : "";
            const mobile = document.getElementById('mobile').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            const stateId = document.getElementById('state').value;
            const cityId = document.getElementById('city').value;
            const nagarId = document.getElementById('nagar').value;
            const wardId = document.getElementById('ward').value;

            // B. VALIDATION CHECKS
            let isValid = true;

            if (!fname) { showError('fname', 'err-fname'); isValid = false; }
            if (!lname) { showError('lname', 'err-lname'); isValid = false; }
            if (!dob) { showError('dob', 'err-dob'); isValid = false; }
            if (!gender) { document.getElementById('err-gender').classList.add('visible'); isValid = false; }

            // Mobile Validation
            if (!mobile) { 
                showError(null, 'err-mobile', 'Mobile number is required'); 
                document.getElementById('mobile-wrapper').classList.add('input-error');
                isValid = false; 
            } else if (mobile.length < 10) {
                 showError(null, 'err-mobile', 'Enter a valid 10-digit number');
                 document.getElementById('mobile-wrapper').classList.add('input-error');
                 isValid = false;
            }

            // Email Validation (Mandatory)
            if (!email) {
                showError('email', 'err-email', 'Email is required');
                isValid = false;
            } else if (!email.includes('@') || !email.includes('.')) {
                showError('email', 'err-email', 'Please enter a valid email');
                isValid = false;
            }

            // Password
            if (!password) { 
                showError(null, 'err-password'); 
                document.getElementById('password-wrapper').classList.add('input-error');
                isValid = false; 
            }

            // Location
            if (!stateId) { showError(null, 'err-state'); document.getElementById('state').closest('.select-wrapper').classList.add('input-error'); isValid = false; }
            if (!cityId) { showError(null, 'err-city'); document.getElementById('city').closest('.select-wrapper').classList.add('input-error'); isValid = false; }
            if (!nagarId) { showError(null, 'err-nagar'); document.getElementById('nagar').closest('.select-wrapper').classList.add('input-error'); isValid = false; }
            if (!wardId) { showError(null, 'err-ward'); document.getElementById('ward').closest('.select-wrapper').classList.add('input-error'); isValid = false; }

            // STOP IF INVALID
            if (!isValid) return;

            // C. Create Payload
            const payload = {
                first_name: fname,
                last_name: lname,
                email: email, 
                password: password,
                phone_no: mobile,
                gender: gender,
                date_of_birth: dob,
                state_id: stateId,
                city_id: cityId,
                nagar_parishad_id: nagarId,
                ward_id: wardId
            };

            // D. Call API
            const originalText = registerBtn.innerText;
            registerBtn.innerText = "Registering...";
            registerBtn.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/citizen-auth/citizen-register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (response.ok && result.status) {
                    // Success Modal
                    document.getElementById('success-modal').style.display = 'flex';
                } else {
                    alert(result.message || "Registration failed. Please try again.");
                }

            } catch (error) {
                console.error("API Error:", error);
                alert("Server error. Please check your connection.");
            } finally {
                registerBtn.innerText = originalText;
                registerBtn.disabled = false;
            }
        });
    }

    // Modal OK Button
    const btnModalOk = document.getElementById('btn-modal-ok');
    if (btnModalOk) {
        btnModalOk.addEventListener('click', () => {
            window.location.href = 'login.html';
        });
    }
    

    // Password Toggle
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