// CONFIGURATION: Ensure this matches your backend URL
// const API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', () => {
    
    // Global variable to hold the ID of the complaint we are about to delete
    let complaintToDeleteId = null; 

    // ==========================================
    // 1. HELPER FUNCTIONS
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

    function getStatusData(statusStr) {
        // Use the actual status from DB, default to 'Open' if empty
        const rawStatus = statusStr || 'Open'; 
        const s = rawStatus.toLowerCase();
        
        // Capitalize the first letter nicely for the UI (e.g., "ASSIGNED" becomes "Assigned")
        const displayText = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

        // Check for specific colors/icons based on status
        if (s === 'resolved' || s === 'closed') {
            return { class: 'resolved', icon: 'fa-circle-check', text: displayText };
        } 
        if (s === 'rejected') {
            return { class: 'rejected', icon: 'fa-circle-xmark', text: displayText };
        } 
        // --- THIS LINE FIXES THE "ASSIGNED" COLOR ISSUE ---
        if (s === 'pending' || s === 'in progress' || s === 'in_progress' || s === 'assigned') {
            return { class: 'pending', icon: 'fa-clock', text: displayText };
        }
        
        // For 'open' or any other new status, use the blue badge but show the REAL text from the DB
        return { class: 'submitted', icon: 'fa-file-lines', text: displayText };
    }


    // ==========================================
    // 2. FETCH & RENDER COMPLAINTS
    // ==========================================
    async function loadComplaints() {
        const token = localStorage.getItem('authToken');
        const userDataStr = localStorage.getItem('userData');

        if (!token || !userDataStr) {
            window.location.href = 'login.html';
            return;
        }

        const citizen = JSON.parse(userDataStr);
        const container = document.getElementById('complaints-container') || document.querySelector('.content-scroll');

        try {
            container.innerHTML = '<div style="text-align:center; padding:40px; color:#666;"><i class="fa-solid fa-spinner fa-spin" style="font-size:2rem;"></i><p style="margin-top:10px;">Loading your complaints...</p></div>';

            const response = await fetch(`${API_BASE_URL}/complaint/get-complaints-ofcitizen`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ citizen_id: citizen.id, page: 1, limit: 50 })
            });

            const result = await response.json();

            if (response.ok && result.status) {
                renderComplaints(result.data, container);
            } else {
                container.innerHTML = `<div style="text-align:center; padding:40px; color:red;">${result.message || 'Failed to load complaints.'}</div>`;
            }

        } catch (error) {
            console.error("Error fetching complaints:", error);
            container.innerHTML = '<div style="text-align:center; padding:40px; color:red;">Server error. Please try again later.</div>';
        }
    }

    function renderComplaints(complaints, container) {
        if (!complaints || complaints.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:60px 20px; color:#666;">
                    <i class="fa-solid fa-folder-open" style="font-size: 3.5rem; color: #ccc; margin-bottom: 15px;"></i>
                    <h3 style="color:#333; margin-bottom:10px;">No Complaints Found</h3>
                    <p style="font-size:0.9rem; margin-bottom:20px;">You haven't registered any complaints yet.</p>
                    <button onclick="window.location.href='registercomplaint.html'" style="padding:12px 20px; background-color:var(--primary-blue); color:white; border:none; border-radius:8px; font-weight:600; cursor:pointer;">Register New Complaint</button>
                </div>
            `;
            return;
        }

        let html = '';
        
        complaints.forEach(complaint => {
            const cNumber = complaint.complaint_number || `#${complaint.id}`;
            const categoryName = complaint.category ? complaint.category.category_name : 'General Issue';
            const deptName = complaint.department ? complaint.department.department_name : '';
            
            const iconClass = getDepartmentIcon(deptName, categoryName);
            const statusData = getStatusData(complaint.status);
            
            const dateObj = new Date(complaint.created_at || complaint.createdAt);
            const dateString = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

            html += `
                <div class="complaint-card" data-id="${complaint.id}">
                    <div class="card-header">
                        <div class="header-info">
                            <i class="${iconClass} dept-icon"></i>
                            <span class="complaint-id">Complaint ID: ${cNumber}</span>
                        </div>
                        <div class="status-badge ${statusData.class}">
                            <i class="fa-solid ${statusData.icon}"></i>
                            <span>${statusData.text}</span>
                        </div>
                    </div>
                    <div class="divider"></div>
                    <div class="card-body">
                        <p>Category: ${categoryName}</p>
                        <p>Date: ${dateString}</p>
                        
                        <div class="kebab-menu-container">
                            <button class="kebab-menu-btn" data-id="${complaint.id}">
                                <i class="fa-solid fa-ellipsis-vertical"></i>
                            </button>
                            <div class="dropdown-menu" id="dropdown-${complaint.id}">
                                <button class="dropdown-item edit-btn" data-id="${complaint.id}">
                                    <i class="fa-solid fa-pen"></i> Edit
                                </button>
                                <button class="dropdown-item delete delete-btn" data-id="${complaint.id}">
                                    <i class="fa-solid fa-trash-can"></i> Delete
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            `;
        });

        html += '<div class="bottom-spacer"></div>';
        container.innerHTML = html;
        attachCardEvents();
    }

    // ==========================================
    // 3. EVENT ATTACHMENTS FOR CARDS
    // ==========================================
    function attachCardEvents() {
        
        // A. Handle Card Click (Redirect to details)
        document.querySelectorAll('.complaint-card').forEach(card => {
            card.addEventListener('click', function(e) {
                // Prevent redirection if clicking on the menu button or dropdown items
                if (e.target.closest('.kebab-menu-btn') || e.target.closest('.dropdown-menu')) {
                    return;
                }
                const id = this.getAttribute('data-id');
                window.location.href = `eachcomplaint.html?id=${id}`;
            });
        });

        // B. Toggle Dropdown Menu
        document.querySelectorAll('.kebab-menu-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation(); // Prevents card click
                const id = this.getAttribute('data-id');
                const dropdown = document.getElementById(`dropdown-${id}`);
                
                // Close all other dropdowns first
                document.querySelectorAll('.dropdown-menu').forEach(menu => {
                    if (menu !== dropdown) menu.classList.remove('show');
                });
                
                dropdown.classList.toggle('show');
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.remove('show'));
        });

        // C. Edit Button Action
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                const id = this.getAttribute('data-id');
                alert(`Edit functionality for complaint #${id} is coming soon!`);
                document.getElementById(`dropdown-${id}`).classList.remove('show');
            });
        });

        // D. Delete Button Action (Show Modal)
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                complaintToDeleteId = this.getAttribute('data-id');
                document.getElementById(`dropdown-${complaintToDeleteId}`).classList.remove('show');
                
                // Show the custom modal
                document.getElementById('delete-modal').style.display = 'flex';
            });
        });
    }

    // ==========================================
    // 4. DELETE MODAL LOGIC & API INTEGRATION
    // ==========================================
    const deleteModal = document.getElementById('delete-modal');
    const btnCancelDelete = document.getElementById('btn-cancel-delete');
    const btnConfirmDelete = document.getElementById('btn-confirm-delete');

    // "No" Button
    if (btnCancelDelete) {
        btnCancelDelete.addEventListener('click', () => {
            deleteModal.style.display = 'none';
            complaintToDeleteId = null;
        });
    }

    // "Yes, Delete" Button
    if (btnConfirmDelete) {
        btnConfirmDelete.addEventListener('click', async () => {
            if (!complaintToDeleteId) return;

            const token = localStorage.getItem('authToken');
            const originalText = btnConfirmDelete.innerText;

            btnConfirmDelete.innerText = 'Deleting...';
            btnConfirmDelete.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/complaint/delete-complaint`, {
                    method: 'POST', // Method matches your backend requirement
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ id: complaintToDeleteId })
                });

                const result = await response.json();

                if (response.ok && result.status) {
                    deleteModal.style.display = 'none';
                    loadComplaints(); // Reload the list so the card disappears!
                } else {
                    alert(result.message || 'Failed to delete complaint.');
                }
            } catch (error) {
                console.error("Delete API Error:", error);
                alert("Server error while deleting.");
            } finally {
                btnConfirmDelete.innerText = originalText;
                btnConfirmDelete.disabled = false;
                complaintToDeleteId = null; // Reset
                deleteModal.style.display = 'none';
            }
        });
    }

    // Initialize fetching
    loadComplaints();


    // ==========================================
    // 5. NAVIGATION LISTENERS
    // ==========================================
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'home.html');

    const homeNav = document.querySelector('.nav-item .fa-house')?.parentElement;
    if (homeNav) homeNav.addEventListener('click', () => window.location.href = 'home.html');

    const notifNav = document.querySelector('.fa-bell')?.closest('.nav-item');
    if (notifNav) notifNav.addEventListener('click', () => window.location.href = 'notifications.html');

    const profileNav = document.querySelector('.fa-user')?.closest('.nav-item');
    if (profileNav) profileNav.addEventListener('click', () => window.location.href = 'profile.html');

});