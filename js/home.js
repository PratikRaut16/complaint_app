// CONFIGURATION: Ensure this matches your backend URL
// const API_BASE_URL = 'http://localhost:3000/api'; 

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
        return; // Stop running the rest of the script
    }

    // ==========================================
    // 1. POPULATE USER DATA (Welcome Message)
    // ==========================================
    const userDataStr = localStorage.getItem('userData');
    let citizenId = null;

    if (userDataStr) {
        try {
            const user = JSON.parse(userDataStr);
            citizenId = user.id; // Capture ID for potential API calls
            
            const firstName = user.first_name || "";
            const lastName = user.last_name || "";
            const fullName = `${firstName} ${lastName}`.trim() || "Citizen";

            const welcomeHeader = document.querySelector('.welcome-section h2');
            if (welcomeHeader) {
                welcomeHeader.innerText = `Welcome, ${fullName.toUpperCase()}`;
            }

        } catch (error) {
            console.error("Error parsing user data for Home screen:", error);
        }
    }

    // ==========================================
    // 2. HELPER FUNCTIONS FOR CARDS
    // ==========================================
    function getDepartmentIcon(deptName, categoryName) {
        const searchString = `${deptName || ''} ${categoryName || ''}`.toLowerCase();
        if (searchString.includes('waste') || searchString.includes('garbage')) return 'fa-solid fa-trash-can';
        if (searchString.includes('water') || searchString.includes('pipeline')) return 'fa-solid fa-droplet';
        if (searchString.includes('traffic') || searchString.includes('signal')) return 'fa-solid fa-traffic-light';
        if (searchString.includes('pwd') || searchString.includes('road')) return 'fa-solid fa-road';
        if (searchString.includes('electric') || searchString.includes('power')) return 'fa-solid fa-bolt';
        if (searchString.includes('health') || searchString.includes('medical')) return 'fa-solid fa-heart-pulse';
        if (searchString.includes('utilit')) return 'fa-solid fa-screwdriver-wrench'; 
        return 'fa-solid fa-circle-exclamation';
    }

    // UPDATED: Perfectly matches mycomplaints.js logic for consistent coloring
    function getStatusData(statusStr) {
        const rawStatus = statusStr || 'OPEN'; 
        const s = rawStatus.toLowerCase();
        
        // Capitalize the first letter nicely for the UI
        const displayText = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

        // Check for specific colors/icons based on status
        if (s === 'resolved' || s === 'closed') {
            return { class: 'resolved', icon: 'fa-circle-check', text: displayText };
        } 
        if (s === 'rejected') {
            return { class: 'rejected', icon: 'fa-circle-xmark', text: displayText };
        } 
        if (s === 'pending' || s === 'assigned' || s === 'in progress' || s === 'in_progress') {
            return { class: 'pending', icon: 'fa-clock', text: displayText };
        }
        
        // For 'OPEN' or 'SUBMITTED', use the blue styling
        return { class: 'submitted', icon: 'fa-file-lines', text: displayText };
    }


    // ==========================================
    // 3. FETCH DASHBOARD STATISTICS
    // ==========================================
    async function fetchDashboardStats() {
        if (!token) return;

        try {
            const response = await fetch(`${API_BASE_URL}/complaint/get-complaint-stats`, {
                method: 'POST', // Make sure this matches your backend (POST/GET)
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            // SECURITY: Handle Expired Token
            if (response.status === 401) {
                localStorage.clear();
                window.location.replace('login.html');
                return;
            }

            const result = await response.json();

            if (response.ok && result.status && result.data) {
                const stats = result.data;
                document.getElementById('stat-total').innerText = stats.total_complaints || 0;
                document.getElementById('stat-resolved').innerText = stats.resolved_complaints || 0;
                document.getElementById('stat-pending').innerText = stats.pending_complaints || 0;
            }
        } catch (error) {
            console.error("API Error fetching dashboard stats:", error);
        }
    }


    // ==========================================
    // 4. FETCH RECENT ACTIVITY (NEW API)
    // ==========================================
    async function fetchRecentActivity() {
        if (!token) return;

        const container = document.getElementById('recent-activity-container');
        if (!container) return;

        try {
            const response = await fetch(`${API_BASE_URL}/complaint/recent-two-days-complaints`, {
                method: 'POST', // Or 'GET' based on your backend route setup
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            // SECURITY: Handle Expired Token
            if (response.status === 401) {
                localStorage.clear();
                window.location.replace('login.html');
                return;
            }

            const result = await response.json();

            if (response.ok && result.status) {
                renderRecentActivity(result.data, container);
            } else {
                container.innerHTML = `<div style="text-align:center; padding:20px; color:#666;">No recent activity found.</div>`;
            }
        } catch (error) {
            console.error("API Error fetching recent activity:", error);
            container.innerHTML = `<div style="text-align:center; padding:20px; color:red;">Failed to load activity.</div>`;
        }
    }

    function renderRecentActivity(complaints, container) {
        if (!complaints || complaints.length === 0) {
            container.innerHTML = '<div style="text-align:center; padding:30px 20px; color:#666; font-size: 0.9rem;">No complaints registered in the last 2 days.</div>';
            return;
        }

        let html = '';

        complaints.forEach(complaint => {
            const cNumber = complaint.complaint_number || `#${complaint.id}`;
            const categoryName = complaint.category ? complaint.category.category_name : 'General Issue';
            const deptName = complaint.department ? complaint.department.department_name : '';
            
            // Get accurate icon and status classes
            const iconClass = getDepartmentIcon(deptName, categoryName);
            const statusData = getStatusData(complaint.status); 
            
            const dateObj = new Date(complaint.createdAt || complaint.created_at);
            const dateString = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            html += `
            <div class="activity-card clickable-card" data-id="${complaint.id}" style="cursor: pointer;">
                <div class="card-header">
                    <div class="header-left">
                        <i class="${iconClass} icon-category" style="color: var(--primary-blue); font-size: 1.2rem; margin-right: 8px;"></i>
                        <span class="complaint-id" style="font-weight: bold; color: #333;">${cNumber}</span>
                    </div>
                    <div class="status-badge ${statusData.class}">
                        <i class="fa-solid ${statusData.icon}"></i>
                        <span>${statusData.text}</span>
                    </div>
                </div>
                <div class="divider"></div>
                <div class="card-body">
                    <p style="margin-bottom: 5px; color: #555; font-size: 0.9rem;">Category: ${categoryName}</p>
                    <p style="color: #888; font-size: 0.85rem;">Date: ${dateString}</p>
                </div>
            </div>
            `;
        });

        container.innerHTML = html;

        // Attach click listeners to dynamically generated cards
        const cards = container.querySelectorAll('.clickable-card');
        cards.forEach(card => {
            card.addEventListener('click', function() {
                const id = this.getAttribute('data-id');
                window.location.href = `eachcomplaint.html?id=${id}`;
            });
        });
    }

    // Call API functions immediately on load
    fetchDashboardStats();
    fetchRecentActivity();


    // ==========================================
    // 5. DASHBOARD INTERACTIONS
    // ==========================================
    
    // User Profile Icon Click -> Go to Profile
    const profileIcon = document.querySelector('.profile-icon');
    if (profileIcon) {
        profileIcon.style.cursor = 'pointer'; 
        profileIcon.addEventListener('click', () => {
            window.location.href = 'profile.html';
        });
    }

    // Register New Complaint Button
    const registerBtn = document.getElementById('register-btn');
    if (registerBtn) {
        registerBtn.addEventListener('click', () => {
            window.location.href = 'registercomplaint.html';
        });
    }


    // ==========================================
    // 6. BOTTOM NAVIGATION
    // ==========================================
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const label = this.querySelector('span').innerText.trim();
            
            if (label === 'Home') window.scrollTo({ top: 0, behavior: 'smooth' });
            else if (label === 'Status') window.location.href = 'mycomplaints.html';
            else if (label === 'Notifications') window.location.href = 'notifications.html';
            else if (label === 'Profile') window.location.href = 'profile.html';
        });
    });
});