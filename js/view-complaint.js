// Configuration: Production URLs
// const API_BASE_URL = 'https://api.complaintdev.ilserver.space/api'; 
// const IMAGE_BASE_URL = 'https://api.complaintdev.ilserver.space/uploads';

// Configuration inherited from js/config.js

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. SESSION PROTECTION CHECK ---
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.replace('admin_login.html');
        return; 
    }

    const urlParams = new URLSearchParams(window.location.search);
    const complaintId = urlParams.get('id');

    // Status Modal Elements
    const statusModal = document.getElementById('statusModal');
    const updateBtnTrigger = document.querySelector('.timeline-actions button:first-child'); 
    const closeBtn = document.getElementById('closeStatusModal');
    const submitBtn = document.getElementById('submitStatusUpdate');
    const successModal = document.getElementById('update-success-modal');

    // Assign Modal Elements
    const assignModal = document.getElementById('assign-modal');
    const assignBtnTrigger = document.getElementById('assignDeptBtn'); 
    const closeAssignCross = document.getElementById('closeAssignModalCross');
    const closeAssignBtn = document.getElementById('closeAssignModalBtn');
    const assignForm = document.getElementById('assign-form');

    // Logout Elements
    const logoutBtn = document.getElementById('logoutBtn');
    const logoutModal = document.getElementById('logout-modal');
    const confirmLogoutBtn = document.getElementById('confirm-logout');
    const cancelLogoutBtn = document.getElementById('cancel-logout');

    let currentStatusValue = "";

    if (!complaintId) {
        alert("No Complaint ID found!");
        window.location.href = 'complaints.html';
        return;
    }

    // --- 2. DATA FETCHING ---
    async function fetchDetails() {
        try {
            const response = await fetch(`${API_BASE_URL}/complaint/get-complaint-byid-foradmin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ id: complaintId })
            });
            const result = await response.json();
            
            if (response.status === 401 || response.status === 403) {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminData');
                window.location.replace('admin_login.html');
                return;
            }

            if (result.status && result.data) {
                currentStatusValue = result.data.status; 
                populateUI(result.data);
            }
        } catch (error) { console.error("API Error:", error); }
    }

    function populateUI(data) {
        document.getElementById('titleNumber').innerText = `View Complaint: ${data.complaint_number || 'N/A'}`;
        document.getElementById('displayCompNo').innerText = data.complaint_number || 'N/A';
        document.getElementById('displayCategory').innerText = data.category?.category_name || 'N/A';
        document.getElementById('displayIssueType').innerText = data.issueType?.issue_type_name || 'N/A';
        document.getElementById('displayDept').innerText = data.department?.department_name || 'N/A';
        document.getElementById('displayPriority').innerText = data.priority || 'MEDIUM';

        const citizen = data.citizen;
        document.getElementById('displayCitizen').innerText = citizen ? `${citizen.first_name} ${citizen.last_name}` : 'Unknown';
        document.getElementById('displayContact').innerText = citizen?.phone_no || 'N/A';

        document.getElementById('lat').innerText = data.latitude || '0.0';
        document.getElementById('lng').innerText = data.longitude || '0.0';
        document.getElementById('displayAddress').innerText = `${data.ward?.ward_number || ''}, ${data.nagarParishad?.parishad_name || ''}, ${data.city?.city_name || ''}, ${data.state?.state_name || ''}`;
        document.getElementById('displayDesc').innerText = data.description || "No description provided.";
        document.getElementById('displayDate').innerText = new Date(data.createdAt).toLocaleString();

        const statusEl = document.getElementById('displayStatus');
        const status = (data.status || "").toUpperCase();
        statusEl.innerText = status;
        statusEl.className = 'status-pill ' + (status === 'RESOLVED' ? 'bg-resolved' : 'bg-assigned');

        const gallery = document.getElementById('imageGallery');
        gallery.innerHTML = '';
        if (data.images && data.images.length > 0) {
            data.images.forEach(img => {
                const imgTag = document.createElement('img');
                imgTag.src = `${IMAGE_BASE_URL}/${img.path}`; 
                imgTag.className = 'evidence-img';
                imgTag.onclick = () => window.open(imgTag.src, '_blank');
                gallery.appendChild(imgTag);
            });
        }
    }

    // --- 3. MODAL HANDLERS ---
    
    // Status Modal
    if (updateBtnTrigger) {
        updateBtnTrigger.onclick = () => {
            document.getElementById('newStatusSelect').value = currentStatusValue.toUpperCase();
            statusModal.style.display = 'flex';
        };
    }
    if (closeBtn) closeBtn.onclick = () => statusModal.style.display = 'none';

    if (submitBtn) {
        submitBtn.onclick = async () => {
            const newStatus = document.getElementById('newStatusSelect').value;
            submitBtn.innerText = "Updating...";
            submitBtn.disabled = true;
            try {
                const response = await fetch(`${API_BASE_URL}/complaint/update-complaint-foradmin`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ id: parseInt(complaintId), status: newStatus })
                });
                const result = await response.json();
                if (result.status) {
                    statusModal.style.display = 'none';
                    successModal.style.display = 'flex';
                    setTimeout(() => window.location.reload(), 1600);
                }
            } catch (e) { console.error(e); }
            finally { submitBtn.innerText = "Update Status"; submitBtn.disabled = false; }
        };
    }

    // Assign Modal
    if (assignBtnTrigger) {
        assignBtnTrigger.onclick = () => {
            const statusPill = assignModal.querySelector('.status-pill-pending');
            if (statusPill) statusPill.innerText = currentStatusValue;
            assignModal.style.display = 'flex';
        };
    }
    [closeAssignCross, closeAssignBtn].forEach(btn => {
        if (btn) btn.onclick = () => assignModal.style.display = 'none';
    });

    if (assignForm) {
        assignForm.onsubmit = async (e) => {
            e.preventDefault();
            const btn = assignForm.querySelector('.btn-assign');
            btn.innerText = "Assigning...";
            btn.disabled = true;
            try {
                const response = await fetch(`${API_BASE_URL}/complaint/assign-complaint-foradmin`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                    body: JSON.stringify({ 
                        id: parseInt(complaintId), 
                        department_name: document.getElementById('assign-dept').value,
                        assigned_officer: document.getElementById('assign-officer').value
                    })
                });
                const result = await response.json();
                if (result.status) {
                    assignModal.style.display = 'none';
                    successModal.style.display = 'flex';
                    setTimeout(() => window.location.reload(), 1600);
                }
            } catch (e) { console.error(e); }
        };
    }

    // Logout & Map
    document.getElementById('openMap').onclick = () => {
        window.open(`https://www.google.com/maps/search/?api=1&query=${document.getElementById('lat').innerText},${document.getElementById('lng').innerText}`, '_blank');
    };
    if (logoutBtn) logoutBtn.onclick = () => logoutModal.style.display = 'flex';
    if (cancelLogoutBtn) cancelLogoutBtn.onclick = () => logoutModal.style.display = 'none';
    if (confirmLogoutBtn) {
        confirmLogoutBtn.onclick = () => {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminData');
            window.location.replace('admin_login.html');
        };
    }

    fetchDetails();
});