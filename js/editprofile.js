// CONFIGURATION: Ensure this matches your backend URL
// const API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', async () => {

    // ==========================================
    // 0. AUTHENTICATION SECURITY CHECK
    // ==========================================
    const token = localStorage.getItem('authToken');
    const userDataStr = localStorage.getItem('userData');
    
    // If there is no token or user data (e.g., they logged out), redirect instantly
    if (!token || !userDataStr) {
        window.location.replace('login.html'); // replace() prevents them from using the back button to return here
        return; // Stop running the rest of the script
    }

    let currentUser = null;
    try {
        currentUser = JSON.parse(userDataStr);
    } catch (error) {
        console.error("Error parsing user data:", error);
        localStorage.clear();
        window.location.replace('login.html');
        return;
    }


    // ==========================================
    // 1. SELECT ELEMENTS
    // ==========================================
    const stateSelect = document.getElementById('state-select');
    const citySelect = document.getElementById('city-select');
    const nagarSelect = document.getElementById('nagar-select');
    const wardSelect = document.getElementById('ward-select');


    // ==========================================
    // 2. HELPER: FETCH DROPDOWN DATA
    // ==========================================
    
    // Fetch States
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
                    option.value = item.state_name; // Display text for UI logic
                    option.textContent = item.state_name;
                    option.dataset.id = item.id;    // STORE THE ID HERE
                    stateSelect.appendChild(option);
                });
            }
        } catch (error) { console.error("Error fetching states:", error); }
    }

    // Fetch Cities
    async function fetchCities(stateId) {
        if (!citySelect) return;
        citySelect.innerHTML = '<option value="">Select City</option>';
        citySelect.disabled = true;
        
        // Reset lower dropdowns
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
                    option.value = item.city_name;
                    option.textContent = item.city_name;
                    option.dataset.id = item.id; // STORE THE ID HERE
                    citySelect.appendChild(option);
                });
                citySelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching cities:", error); }
    }

    // Fetch Nagar Parishads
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
                    option.value = item.parishad_name;
                    option.textContent = item.parishad_name;
                    option.dataset.id = item.id; // STORE THE ID HERE
                    nagarSelect.appendChild(option);
                });
                nagarSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching nagar parishads:", error); }
    }

    // Fetch Wards
    async function fetchWards(nagarId) {
        if (!wardSelect) return;
        wardSelect.innerHTML = '<option value="">Select Ward</option>';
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
                    option.value = item.ward_number;
                    option.textContent = item.ward_number;
                    option.dataset.id = item.id; // STORE THE ID HERE
                    wardSelect.appendChild(option);
                });
                wardSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching wards:", error); }
    }


    // ==========================================
    // 3. LISTENERS (For Cascading)
    // ==========================================
    if (stateSelect) {
        stateSelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            // Only fetch if we have a valid ID (skip the placeholder option)
            if(selectedOption && selectedOption.dataset.id) {
                fetchCities(selectedOption.dataset.id);
            }
        });
    }

    if (citySelect) {
        citySelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            if(selectedOption && selectedOption.dataset.id) {
                fetchNagarParishads(selectedOption.dataset.id);
            }
        });
    }

    if (nagarSelect) {
        nagarSelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            if(selectedOption && selectedOption.dataset.id) {
                fetchWards(selectedOption.dataset.id);
            }
        });
    }


    // ==========================================
    // 4. INITIALIZATION (Pre-fill)
    // ==========================================
    await fetchStates();

    // Pre-fill Text Fields
    const fullName = `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim();
    if(document.getElementById('citizen-name')) document.getElementById('citizen-name').value = fullName;

    const phone = currentUser.phone_no || "";
    const fmtPhone = phone.startsWith('+') ? phone : `+91 ${phone}`;
    if(document.getElementById('mobile-number')) document.getElementById('mobile-number').value = fmtPhone;
    if(document.getElementById('user-id')) document.getElementById('user-id').value = `UIM${currentUser.id}` || "";

    // Pre-fill Dropdowns (Cascading Logic)
    if(currentUser.state && stateSelect) {
        stateSelect.value = currentUser.state;
        const stateOpt = stateSelect.options[stateSelect.selectedIndex];
        
        if(stateOpt && stateOpt.dataset.id) {
            await fetchCities(stateOpt.dataset.id);

            if(currentUser.city && citySelect) {
                citySelect.value = currentUser.city;
                const cityOpt = citySelect.options[citySelect.selectedIndex];

                if(cityOpt && cityOpt.dataset.id) {
                    await fetchNagarParishads(cityOpt.dataset.id);

                    if(currentUser.nagar_parishad && nagarSelect) {
                        nagarSelect.value = currentUser.nagar_parishad;
                        const nagarOpt = nagarSelect.options[nagarSelect.selectedIndex];

                        if(nagarOpt && nagarOpt.dataset.id) {
                            await fetchWards(nagarOpt.dataset.id);
                            
                            if(currentUser.ward_number && wardSelect) {
                                wardSelect.value = currentUser.ward_number;
                            }
                        }
                    }
                }
            }
        }
    }


    // ==========================================
    // 5. SAVE BUTTON 
    // ==========================================
    const saveBtn = document.getElementById('save-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            
            if (!currentUser || !currentUser.id) {
                alert("User ID not found. Please re-login.");
                return;
            }

            // A. Get Text Values
            const fullNameInput = document.getElementById('citizen-name').value.trim();
            const phoneInput = document.getElementById('mobile-number').value.trim();
            
            const nameParts = fullNameInput.split(' ');
            const firstName = nameParts[0] || "";
            const lastName = nameParts.slice(1).join(' ') || "";
            let rawPhone = phoneInput.replace('+91', '').trim();

            // B. Get IDs from Dropdowns
            const stateOpt = stateSelect.options[stateSelect.selectedIndex];
            const cityOpt = citySelect.options[citySelect.selectedIndex];
            const nagarOpt = nagarSelect.options[nagarSelect.selectedIndex];
            const wardOpt = wardSelect.options[wardSelect.selectedIndex];

            const stateId = stateOpt ? stateOpt.dataset.id : null;
            const cityId = cityOpt ? cityOpt.dataset.id : null;
            const nagarId = nagarOpt ? nagarOpt.dataset.id : null;
            const wardId = wardOpt ? wardOpt.dataset.id : null;

            // C. Create Payload 
            const updatePayload = {
                id: currentUser.id,
                first_name: firstName,
                last_name: lastName,
                phone_no: rawPhone,
                state_id: stateId,            
                city_id: cityId,              
                nagar_parishad_id: nagarId,   
                ward_id: wardId               
            };

            // D. Send Request
            const originalText = saveBtn.innerText;
            saveBtn.innerText = "Saving...";
            saveBtn.disabled = true;

            try {
                // If the token is expired, this request will fail and trigger the catch block or return an error status
                const response = await fetch(`${API_BASE_URL}/citizen/update-citizen`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}` // ADDED TOKEN TO API CALL
                    },
                    body: JSON.stringify(updatePayload)
                });

                // If the backend responds with a 401 Unauthorized (expired token)
                if (response.status === 401) {
                    alert("Your session has expired. Please log in again.");
                    localStorage.clear();
                    window.location.replace('login.html');
                    return;
                }

                const result = await response.json();

                if (response.ok && result.status) {
                    
                    // E. Update LocalStorage 
                    const updatedUser = { 
                        ...currentUser, 
                        first_name: firstName,
                        last_name: lastName,
                        phone_no: rawPhone,
                        state_id: stateId,
                        city_id: cityId,
                        nagar_parishad_id: nagarId,
                        ward_id: wardId,
                        state: stateSelect.value, 
                        city: citySelect.value,
                        nagar_parishad: nagarSelect.value,
                        ward_number: wardSelect.value 
                    };
                    
                    localStorage.setItem('userData', JSON.stringify(updatedUser));

                    alert("Profile updated successfully!");
                    window.location.href = 'profile.html';
                } else {
                    alert(result.message || "Failed to update profile.");
                }

            } catch (error) {
                console.error("Update API Error:", error);
                alert("Server error. Please try again later.");
            } finally {
                saveBtn.innerText = originalText;
                saveBtn.disabled = false;
            }
        });
    }

    // Navigation
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'profile.html');

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const label = this.querySelector('span').innerText.trim();
            if (label === 'Home') window.location.href = 'home.html';
            else if (label === 'Status') window.location.href = 'mycomplaints.html';
            else if (label === 'Notifications') window.location.href = 'notifications.html';
            else if (label === 'Profile') window.location.href = 'profile.html';
        });
    });
});