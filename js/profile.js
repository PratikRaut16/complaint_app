// CONFIGURATION: Ensure this matches your backend URL
// const API_BASE_URL = 'https://api.complaintdev.ilserver.space/api'; 

// ==========================================
// SECURITY: Catch "Back" button cache (BFCache)
// ==========================================
window.addEventListener('pageshow', function (event) {
    if (event.persisted || !localStorage.getItem('authToken')) {
        if (!localStorage.getItem('authToken')) {
            window.location.replace('login.html');
        }
    }
});

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // SECURITY: Check token on normal page load
    // ==========================================
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.replace('login.html');
        return; 
    }

    // ==========================================
    // 1. POPULATE PROFILE DATA
    // ==========================================
    const userDataStr = localStorage.getItem('userData');

    if (userDataStr) {
        try {
            const user = JSON.parse(userDataStr);
            const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
            document.querySelector('.user-name').innerText = fullName || "Citizen";
            
            const phone = user.phone_no || "";
            document.querySelector('.user-phone').innerText = phone.startsWith('+') ? phone : `+91 ${phone}`;

            document.getElementById('disp-state').innerText = user.state || "N/A";
            document.getElementById('disp-city').innerText = user.city || "N/A";
            document.getElementById('disp-nagar').innerText = user.nagar_parishad || "N/A";
            document.getElementById('disp-ward').innerText = user.ward_number || "N/A";
            document.getElementById('disp-userid').innerText = `UIM${user.id}` || "N/A";

        } catch (error) {
            console.error("Error parsing user data:", error);
        }
    }

    // ==========================================
    // 2. FETCH COMPLAINT STATS
    // ==========================================
    async function fetchProfileStats() {
        if (!token) return;

        try {
            const response = await fetch(`${API_BASE_URL}/complaint/get-complaint-stats`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });
            
            // SECURITY: Handle Expired Token
            if (response.status === 401) {
                // MODIFIED: Clear only Citizen data on expiry
                localStorage.removeItem('authToken');
                localStorage.removeItem('userData');
                window.location.replace('login.html');
                return;
            }

            const result = await response.json();
            if (response.ok && result.status && result.data) {
                const stats = result.data;
                document.getElementById('prof-stat-total').innerText = stats.total_complaints || 0;
                document.getElementById('prof-stat-resolved').innerText = stats.resolved_complaints || 0;
                document.getElementById('prof-stat-pending').innerText = stats.pending_complaints || 0;
            }
        } catch (error) {
            console.error("API Error:", error);
        }
    }

    fetchProfileStats();

    // ==========================================
    // 3. PAGE INTERACTIONS
    // ==========================================
    
    // Logout Modal Logic
    const btnLogout = document.getElementById('btn-logout');
    const modal = document.getElementById('logout-modal');
    const btnYes = document.getElementById('modal-yes');
    const btnNo = document.getElementById('modal-no');

    if (btnLogout && modal) btnLogout.addEventListener('click', () => modal.style.display = 'flex');
    if (btnNo && modal) btnNo.addEventListener('click', () => modal.style.display = 'none');
    
    if (btnYes) {
        btnYes.addEventListener('click', () => {
            // FIX: Use removeItem instead of clear() to protect Admin session
            localStorage.removeItem('authToken'); 
            localStorage.removeItem('userData'); 
            
            // Overwrites history
            window.location.replace('login.html'); 
        });
    }

    // Navigation & Other Buttons
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'home.html');

    const btnMyComplaints = document.getElementById('btn-my-complaints');
    if (btnMyComplaints) btnMyComplaints.addEventListener('click', () => window.location.href = 'mycomplaints.html');

    const actionItems = document.querySelectorAll('.action-item');
    actionItems.forEach(item => {
        if (item.id === 'btn-my-complaints' || item.id === 'btn-logout') return;
        const textSpan = item.querySelector('span');
        if(textSpan && textSpan.innerText === 'Edit Profile') {
            item.addEventListener('click', () => window.location.href = 'editprofile.html');
        }
    });

    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const label = this.querySelector('span').innerText.trim();
            if (label === 'Home') window.location.href = 'home.html';
            else if (label === 'Status') window.location.href = 'mycomplaints.html';
            else if (label === 'Notifications') window.location.href = 'notifications.html';
        });
    });
});