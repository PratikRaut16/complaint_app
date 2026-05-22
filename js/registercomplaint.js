// CONFIGURATION: Ensure this matches your backend URL
// const API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', async () => {

    // 1. SELECT ELEMENTS
    const stateSelect = document.getElementById('state-select');
    const citySelect = document.getElementById('city-select');
    const nagarSelect = document.getElementById('nagar-select');
    const wardSelect = document.getElementById('ward-select');
    
    const departmentSelect = document.getElementById('department-select');
    const categorySelect = document.getElementById('category-select');
    const issueTypeSelect = document.getElementById('issue-type-select');

    const cameraInput = document.getElementById('camera-input');
    const btnTriggerCamera = document.getElementById('btn-trigger-camera');
    const photoPreviewArea = document.getElementById('photo-preview-area');
    const photoPreviewImg = document.getElementById('photo-preview');
    
    const btnCaptureMap = document.getElementById('btn-capture-map');
    const gpsCoords = document.getElementById('gps-coords');
    const gpsIcon = document.getElementById('gps-icon');
    const latInput = document.getElementById('lat-input');
    const lngInput = document.getElementById('lng-input');
    
    const descriptionInput = document.getElementById('description');
    const complaintForm = document.getElementById('complaint-form');
    const submitBtn = document.getElementById('submit-btn');


    // ==========================================
    // 2. VALIDATION HELPERS
    // ==========================================
    function showError(elementId, errorId, customMsg = null) {
        if (elementId) {
            document.getElementById(elementId).classList.add('input-error');
        }
        const errEl = document.getElementById(errorId);
        if (errEl) {
            if (customMsg) errEl.innerText = customMsg;
            errEl.classList.add('visible');
        }
    }

    function clearErrors() {
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
        document.querySelectorAll('.error-msg').forEach(el => el.classList.remove('visible'));
    }

    document.querySelectorAll('select, textarea').forEach(el => {
        el.addEventListener('change', function() {
            this.classList.remove('input-error');
            const group = this.closest('.form-group');
            if (group) {
                const err = group.querySelector('.error-msg');
                if (err) err.classList.remove('visible');
            }
        });
        el.addEventListener('input', function() {
            this.classList.remove('input-error');
            const group = this.closest('.form-group');
            if (group) {
                const err = group.querySelector('.error-msg');
                if (err) err.classList.remove('visible');
            }
        });
    });


    // ==========================================
    // 3. FETCH DROPDOWN DATA
    // ==========================================
    async function fetchStates() {
        if (!stateSelect) return;
        try {
            const response = await fetch(`${API_BASE_URL}/states/get-state-forselect`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.state_name;
                    stateSelect.appendChild(option);
                });
            }
        } catch (error) { console.error("Error fetching states:", error); }
    }

    async function fetchCities(stateId) {
        citySelect.innerHTML = '<option value="">Select City</option>'; citySelect.disabled = true;
        nagarSelect.innerHTML = '<option value="">Select City First</option>'; nagarSelect.disabled = true;
        wardSelect.innerHTML = '<option value="">Select Nagar Parishad First</option>'; wardSelect.disabled = true;

        if (!stateId) return;
        try {
            const response = await fetch(`${API_BASE_URL}/cities/get-all-citiesforselect`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ state_id: stateId, search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.city_name;
                    citySelect.appendChild(option);
                });
                citySelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching cities:", error); }
    }

    async function fetchNagarParishads(cityId) {
        nagarSelect.innerHTML = '<option value="">Select Nagar Parishad</option>'; nagarSelect.disabled = true;
        wardSelect.innerHTML = '<option value="">Select Nagar Parishad First</option>'; wardSelect.disabled = true;

        if (!cityId) return;
        try {
            const response = await fetch(`${API_BASE_URL}/nagarParishads/get-nagarParishad-forselect`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ city_id: cityId, search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.parishad_name;
                    nagarSelect.appendChild(option);
                });
                nagarSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching nagar parishads:", error); }
    }

    async function fetchWards(nagarId) {
        wardSelect.innerHTML = '<option value="">Select Ward</option>'; wardSelect.disabled = true;

        if (!nagarId) return;
        try {
            const response = await fetch(`${API_BASE_URL}/ward/get-ward-for-select`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nagar_parishad_id: nagarId })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.ward_number;
                    wardSelect.appendChild(option);
                });
                wardSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching wards:", error); }
    }

    async function fetchDepartments() {
        if (!departmentSelect) return;
        try {
            const response = await fetch(`${API_BASE_URL}/departments/get-departments-for-select`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.department_name || item.name || `Department ${item.id}`; 
                    departmentSelect.appendChild(option);
                });
            }
        } catch (error) { console.error("Error fetching departments:", error); }
    }

    async function fetchCategories(departmentId) {
        categorySelect.innerHTML = '<option value="">Select Category</option>'; categorySelect.disabled = true;
        issueTypeSelect.innerHTML = '<option value="">Select Category First</option>'; issueTypeSelect.disabled = true;

        if (!departmentId) return;
        try {
            const response = await fetch(`${API_BASE_URL}/issue-category/get-issue-category-for-select`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ department_id: departmentId, search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.category_name || item.name || `Category ${item.id}`;
                    categorySelect.appendChild(option);
                });
                categorySelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching categories:", error); }
    }

    async function fetchIssueTypes(categoryId) {
        issueTypeSelect.innerHTML = '<option value="">Select Issue Type</option>'; issueTypeSelect.disabled = true;

        if (!categoryId) return;
        try {
            const response = await fetch(`${API_BASE_URL}/issuetype/get-issue-type-for-select`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ category_id: categoryId, search: '' })
            });
            const result = await response.json();
            if (result.status && Array.isArray(result.data)) {
                result.data.forEach(item => {
                    const option = document.createElement('option');
                    option.value = item.id; option.textContent = item.issue_type_name || item.name || `Issue Type ${item.id}`;
                    issueTypeSelect.appendChild(option);
                });
                issueTypeSelect.disabled = false;
            }
        } catch (error) { console.error("Error fetching issue types:", error); }
    }

    // Dropdown Listeners
    if(stateSelect) stateSelect.addEventListener('change', function() { fetchCities(this.value); });
    if(citySelect) citySelect.addEventListener('change', function() { fetchNagarParishads(this.value); });
    if(nagarSelect) nagarSelect.addEventListener('change', function() { fetchWards(this.value); });
    if(departmentSelect) departmentSelect.addEventListener('change', function() { fetchCategories(this.value); });
    if(categorySelect) categorySelect.addEventListener('change', function() { fetchIssueTypes(this.value); });

    await fetchStates();
    await fetchDepartments();


    // ==========================================
    // 4. CAPTURE LOCATION & CAMERA LOGIC
    // ==========================================
    // ==========================================
    // 4. CAPTURE LOCATION & CAMERA LOGIC
    // ==========================================
    if (btnCaptureMap) {
        btnCaptureMap.addEventListener('click', () => {
            
            if (latInput.value && lngInput.value) {
                const mapUrl = `https://www.google.com/maps?q=${latInput.value},${lngInput.value}`;
                window.open(mapUrl, '_blank');
                return;
            }

            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser"); return;
            }

            btnCaptureMap.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Locating...';
            gpsIcon.className = "fa-solid fa-circle-check icon-pending";

            // FIXED: Mobile-specific options to force GPS and handle slow connections
            const geoOptions = {
                enableHighAccuracy: true, // Forces device to use GPS hardware
                timeout: 15000,           // Increased to 15s for better mobile reliability
                maximumAge: 0             // Prevents the use of old cached locations
            };

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    latInput.value = lat;
                    lngInput.value = lng;
                    gpsCoords.innerHTML = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}<br><small>(Location Captured)</small>`;
                    gpsIcon.className = "fa-solid fa-circle-check icon-success";
                    
                    btnCaptureMap.innerHTML = '<i class="fa-solid fa-location-dot"></i> View on Map';
                    
                    btnCaptureMap.classList.remove('input-error');
                    document.getElementById('err-gps').classList.remove('visible');
                },
                (error) => {
                    // Mobile specific error messages for debugging
                    let errorMsg = "Unable to retrieve location.";
                    if (error.code === 1) errorMsg = "Please allow location access in your mobile settings.";
                    else if (error.code === 3) errorMsg = "GPS Timeout. Please try again in an open area.";
                    
                    alert(errorMsg);
                    btnCaptureMap.innerHTML = '<i class="fa-solid fa-location-dot"></i> Capture Location';
                },
                geoOptions // Applying the fixed options here
            );
        });
    }

    if (btnTriggerCamera && cameraInput) {
        btnTriggerCamera.addEventListener('click', () => cameraInput.click());
        
        cameraInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const file = this.files[0];

                // --- NEW 5MB SIZE CHECK ---
                const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
                if (file.size > maxSizeInBytes) {
                    // Show error using your existing helper function
                    showError('btn-trigger-camera', 'err-photo', 'Image size must be less than 5MB.');
                    
                    // Clear the file input and reset the UI so they have to try again
                    this.value = ''; 
                    photoPreviewArea.classList.add('hidden');
                    btnTriggerCamera.innerHTML = '<i class="fa-solid fa-camera"></i> Capture Photo / Upload';
                    btnTriggerCamera.style.borderColor = ""; 
                    return; // Stop running the rest of the code
                }
                // --------------------------

                const reader = new FileReader();
                reader.onload = function(e) {
                    photoPreviewImg.src = e.target.result;
                    photoPreviewArea.classList.remove('hidden');
                    btnTriggerCamera.innerHTML = '<i class="fa-solid fa-check"></i> Photo Captured';
                    btnTriggerCamera.style.borderColor = "var(--success-green)";
                    
                    // Clear Error if they successfully upload a valid image
                    btnTriggerCamera.classList.remove('input-error');
                    document.getElementById('err-photo').classList.remove('visible');
                }
                reader.readAsDataURL(file);
            }
        });
    }


    // ==========================================
    // 5. SUBMIT COMPLAINT API INTEGRATION
    // ==========================================
    if (complaintForm) {
        complaintForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            clearErrors(); 
            let isValid = true;

            const token = localStorage.getItem('authToken');
            const userDataStr = localStorage.getItem('userData');
            
            if (!token || !userDataStr) {
                alert("You are not logged in. Please login to register a complaint.");
                window.location.href = 'login.html';
                return;
            }

            const citizen = JSON.parse(userDataStr);
            const descriptionText = descriptionInput.value.trim();
            const file = cameraInput.files[0];

            // 1. Validate Dropdowns
            if (!stateSelect.value) { showError('state-select', 'err-state'); isValid = false; }
            if (!citySelect.value) { showError('city-select', 'err-city'); isValid = false; }
            if (!nagarSelect.value) { showError('nagar-select', 'err-nagar'); isValid = false; }
            if (!wardSelect.value) { showError('ward-select', 'err-ward'); isValid = false; }
            
            if (!departmentSelect.value) { showError('department-select', 'err-department'); isValid = false; }
            if (!categorySelect.value) { showError('category-select', 'err-category'); isValid = false; }
            if (!issueTypeSelect.value) { showError('issue-type-select', 'err-issue-type'); isValid = false; }

            // 2. Validate Media & GPS
            if (!file) { showError('btn-trigger-camera', 'err-photo'); isValid = false; }
            if (!latInput.value || !lngInput.value) { showError('btn-capture-map', 'err-gps'); isValid = false; }

            // 3. Validate Description
            if (!descriptionText) { showError('description', 'err-description'); isValid = false; }

            // STOP SUBMISSION IF ERRORS EXIST
            if (!isValid) {
                document.querySelector('.content-scroll').scrollTo({ top: 0, behavior: 'smooth' });
                return; 
            }

            // Payload
            const complaintPayload = {
                citizen_id: citizen.id,
                department_id: departmentSelect.value,
                category_id: categorySelect.value,
                issue_type_id: issueTypeSelect.value,
                state_id: stateSelect.value,
                city_id: citySelect.value,
                nagar_parishad_id: nagarSelect.value,
                ward_id: wardSelect.value,
                description: descriptionText,
                latitude: latInput.value,
                longitude: lngInput.value
            };

            const originalBtnText = submitBtn.innerText;
            submitBtn.innerText = "Creating Complaint...";
            submitBtn.disabled = true;

            try {
                // STEP 1: CREATE TEXT COMPLAINT 
                const complaintRes = await fetch(`${API_BASE_URL}/complaint/create-complaint`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify(complaintPayload)
                });

                const complaintResult = await complaintRes.json();
                if (!complaintRes.ok || !complaintResult.status) {
                    throw new Error(complaintResult.message || "Failed to register complaint.");
                }

                const newComplaintId = complaintResult.data.id; 

                // STEP 2: UPLOAD IMAGE
                submitBtn.innerText = "Uploading Image...";

                const formData = new FormData();
                formData.append('complaint_id', newComplaintId);
                formData.append('image', file); 

                const imageRes = await fetch(`${API_BASE_URL}/complaintMedia/upload-complaint-image`, {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }, 
                    body: formData
                });

                const imageResult = await imageRes.json();

                if (!imageRes.ok || !imageResult.success) {
                    // Show error but image failed
                    alert("Complaint registered, but image upload failed: " + imageResult.message);
                    window.location.href = `complaintdetails.html?id=${newComplaintId}`;
                } else {
                    
                    // SUCCESS: Show Modal
                    const modal = document.getElementById('success-modal');
                    if(modal) modal.style.display = 'flex';
                    
                    // Wait 2.5 seconds, then redirect to the specific complaint details page
                    setTimeout(() => {
                        window.location.href = `eachcomplaint.html?id=${newComplaintId}`;
                    }, 2500);
                }

            } catch (error) {
                console.error("Submission Error:", error);
                alert("Error: " + error.message);
                
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            } 
        });
    }

    // Navigation
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'home.html');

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