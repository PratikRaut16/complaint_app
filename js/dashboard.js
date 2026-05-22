// Note: API_BASE_URL is inherited from js/config.js

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. SECURITY: SESSION PROTECTION ---
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.replace('admin_login.html');
        return; 
    }

    // --- 2. SELECT ELEMENTS ---
    const logoutBtn = document.getElementById('logoutBtn'); // The icon in the header
    const logoutModal = document.getElementById('logout-modal');
    const confirmLogoutBtn = document.getElementById('confirm-logout');
    const cancelLogoutBtn = document.getElementById('cancel-logout');

    // --- 3. FETCH ADMIN STATISTICS (POST METHOD) ---
    async function fetchDashboardStats() {
        try {
            const response = await fetch(`${API_BASE_URL}/complaint/get-complaint-stats-foradmin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({}) 
            });
            
            // SECURITY: Handle Expired or Invalid Token
            if (response.status === 401 || response.status === 403) {
                // Targeted removal to prevent logging out the Citizen portal
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminData');
                window.location.replace('admin_login.html');
                return;
            }

            const result = await response.json();

            if (result.status && result.data) {
                const stats = result.data;
                
                // Injecting real API data into your HTML IDs
                document.getElementById('stat-total').innerText = stats.total_complaints || 0;
                document.getElementById('stat-pending').innerText = stats.pending_complaints || 0;
                document.getElementById('stat-progress').innerText = stats.in_progress_complaints || 0;
                document.getElementById('stat-resolved').innerText = stats.resolved_complaints || 0;
            } else {
                console.warn("Could not fetch dashboard stats:", result.message);
            }
        } catch (error) {
            console.error("API Error fetching dashboard stats:", error);
        }
    }

    // Run fetch immediately on load
    fetchDashboardStats();

    // --- 4. SECURE LOGOUT LOGIC (FIXED) ---
    
    // Trigger the modal to show when clicking the logout icon
    if (logoutBtn) {
        logoutBtn.onclick = (e) => {
            e.preventDefault();
            if (logoutModal) {
                logoutModal.style.display = 'flex';
            }
        };
    }

    // Cancel and hide the modal
    if (cancelLogoutBtn) {
        cancelLogoutBtn.onclick = () => {
            if (logoutModal) {
                logoutModal.style.display = 'none';
            }
        };
    }

    // Perform targeted logout
    if (confirmLogoutBtn) {
        confirmLogoutBtn.onclick = () => {
            // Remove only Admin credentials to protect Citizen session
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminData');
            
            // Overwrite history to prevent "Back" button access after logout
            window.location.replace('admin_login.html'); 
        };
    }

    // --- 5. SIDEBAR NAVIGATION ---
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            if (this.getAttribute('href') === '#') {
                e.preventDefault();
                navItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
});