// const API_BASE_URL = 'http://localhost:3000/api'; 

// document.addEventListener('DOMContentLoaded', () => {

//     // ==========================================
//     // 1. HELPER FUNCTIONS
//     // ==========================================
    
//     // Determine the style based on the notification message
//     function getNotificationStyle(message) {
//         const msg = message.toLowerCase();
//         if (msg.includes('resolved') || msg.includes('successfully')) {
//             return { border: 'border-green', icon: 'fa-circle-check icon-green', btn: 'btn-green', title: 'Update:' };
//         } else if (msg.includes('assigned') || msg.includes('registered')) {
//             return { border: 'border-blue', icon: 'fa-bullhorn icon-blue', btn: 'btn-blue', title: 'Complaint Update:' };
//         } else if (msg.includes('rejected') || msg.includes('warning')) {
//             return { border: 'border-orange', icon: 'fa-triangle-exclamation icon-orange', btn: 'btn-orange', title: 'Alert:' };
//         }
//         return { border: 'border-blue', icon: 'fa-circle-info icon-blue', btn: 'btn-blue', title: 'Notice:' };
//     }


//     // ==========================================
//     // 2. FETCH & RENDER NOTIFICATIONS
//     // ==========================================
//     async function loadNotifications() {
//         const token = localStorage.getItem('authToken');
        
//         if (!token) {
//             window.location.href = 'login.html';
//             return;
//         }

//         const container = document.getElementById('notifications-container');

//         try {
//             const response = await fetch(`${API_BASE_URL}/notification/get-user-notifications`, {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                     'Authorization': `Bearer ${token}`
//                 },
//                 body: JSON.stringify({ page: 1, limit: 20 })
//             });

//             const result = await response.json();

//             if (response.ok && result.status) {
//                 renderNotifications(result.data, container);
//                 // THE TOAST ALERT CALL HAS BEEN REMOVED FROM HERE
//             } else {
//                 container.innerHTML = `<div style="text-align:center; padding:40px; color:red;">${result.message || 'Failed to load notifications.'}</div>`;
//             }

//         } catch (error) {
//             console.error("Error fetching notifications:", error);
//             container.innerHTML = '<div style="text-align:center; padding:40px; color:red;">Server error. Please try again later.</div>';
//         }
//     }

//     function renderNotifications(notifications, container) {
//         if (!notifications || notifications.length === 0) {
//             container.innerHTML = `
//                 <div style="text-align:center; padding:60px 20px; color:#666;">
//                     <i class="fa-regular fa-bell-slash" style="font-size: 3.5rem; color: #ccc; margin-bottom: 15px;"></i>
//                     <h3 style="color:#333; margin-bottom:10px;">No New Notifications</h3>
//                     <p style="font-size:0.9rem;">You're all caught up!</p>
//                 </div>
//             `;
//             return;
//         }

//         let html = '';
        
//         notifications.forEach(notif => {
//             const style = getNotificationStyle(notif.message);
            
//             // Format Date (e.g., Oct 26, 11:00 AM)
//             const dateObj = new Date(notif.sent_at || notif.createdAt);
//             const dateString = dateObj.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

//             // Check if there is a linked complaint to show the "View Details" button
//             let actionButton = '';
//             if (notif.complaint && notif.complaint.id) {
//                 actionButton = `<button class="btn-action ${style.btn} view-details-btn" data-id="${notif.complaint.id}">View Details</button>`;
//             }

//             html += `
//                 <div class="notif-card ${style.border}">
//                     <div class="notif-header">
//                         <i class="fa-solid ${style.icon}"></i>
//                         <h3>${style.title}</h3>
//                     </div>
//                     <div class="notif-body">
//                         <p>${notif.message}</p>
//                     </div>
//                     <div class="notif-footer">
//                         <span class="timestamp">(${dateString})</span>
//                         ${actionButton}
//                     </div>
//                 </div>
//             `;
//         });

//         html += '<div class="bottom-spacer"></div>';
//         container.innerHTML = html;

//         // Attach event listeners to dynamic buttons
//         document.querySelectorAll('.view-details-btn').forEach(btn => {
//             btn.addEventListener('click', function() {
//                 const complaintId = this.getAttribute('data-id');
//                 window.location.href = `eachcomplaint.html?id=${complaintId}`;
//             });
//         });
//     }

//     // Trigger data fetch on load
//     loadNotifications();

//     // ==========================================
//     // 3. NAVIGATION LISTENERS
//     // ==========================================
//     const backBtn = document.getElementById('back-btn');
//     if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'home.html');

//     const homeNav = document.querySelector('.nav-item .fa-house')?.parentElement;
//     if (homeNav) homeNav.addEventListener('click', () => window.location.href = 'home.html');

//     const statusNav = document.querySelector('.fa-list-ul')?.closest('.nav-item');
//     if (statusNav) statusNav.addEventListener('click', () => window.location.href = 'mycomplaints.html');

//     const profileNav = document.querySelector('.fa-user')?.closest('.nav-item');
//     if (profileNav) profileNav.addEventListener('click', () => window.location.href = 'profile.html');

// });

// const API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. HELPER FUNCTIONS
    // ==========================================
    
    // Determine the style based on the notification message
    function getNotificationStyle(message) {
        const msg = message.toLowerCase();
        if (msg.includes('resolved') || msg.includes('successfully')) {
            return { border: 'border-green', icon: 'fa-circle-check icon-green', btn: 'btn-green', title: 'Update:' };
        } else if (msg.includes('assigned') || msg.includes('registered')) {
            return { border: 'border-blue', icon: 'fa-bullhorn icon-blue', btn: 'btn-blue', title: 'Complaint Update:' };
        } else if (msg.includes('rejected') || msg.includes('warning')) {
            return { border: 'border-orange', icon: 'fa-triangle-exclamation icon-orange', btn: 'btn-orange', title: 'Alert:' };
        }
        return { border: 'border-blue', icon: 'fa-circle-info icon-blue', btn: 'btn-blue', title: 'Notice:' };
    }

    // Top Popup Alert (Toast) Logic
    function showToastAlert(message) {
        const toast = document.getElementById('toast-alert');
        const toastMsg = document.getElementById('toast-message');
        const toastClose = document.getElementById('toast-close');

        if (toast && toastMsg) {
            toastMsg.innerText = message;
            toast.classList.add('show');

            // Auto close after 4 seconds
            const timeout = setTimeout(() => {
                toast.classList.remove('show');
            }, 4000);

            // Manual close
            if (toastClose) {
                toastClose.onclick = () => {
                    toast.classList.remove('show');
                    clearTimeout(timeout);
                };
            }
        }
    }


    // ==========================================
    // 2. FETCH & RENDER NOTIFICATIONS
    // ==========================================
    async function loadNotifications() {
        const token = localStorage.getItem('authToken');
        
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        const container = document.getElementById('notifications-container');

        try {
            const response = await fetch(`${API_BASE_URL}/notification/get-user-notifications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ page: 1, limit: 20 })
            });

            const result = await response.json();

            if (response.ok && result.status) {
                renderNotifications(result.data, container);
                
                // --- SMART ALERT LOGIC ---
                if (result.data.length > 0) {
                    const latestNotif = result.data[0];
                    const lastSeenId = localStorage.getItem('lastSeenNotifId');

                    // Only show the alert if this is a genuinely NEW notification
                    if (lastSeenId != latestNotif.id) {
                        showToastAlert(latestNotif.message);
                        // Save this new ID so we don't alert them again for the same one
                        localStorage.setItem('lastSeenNotifId', latestNotif.id);
                    }
                }
                
            } else {
                container.innerHTML = `<div style="text-align:center; padding:40px; color:red;">${result.message || 'Failed to load notifications.'}</div>`;
            }

        } catch (error) {
            console.error("Error fetching notifications:", error);
            container.innerHTML = '<div style="text-align:center; padding:40px; color:red;">Server error. Please try again later.</div>';
        }
    }

    function renderNotifications(notifications, container) {
        if (!notifications || notifications.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:60px 20px; color:#666;">
                    <i class="fa-regular fa-bell-slash" style="font-size: 3.5rem; color: #ccc; margin-bottom: 15px;"></i>
                    <h3 style="color:#333; margin-bottom:10px;">No New Notifications</h3>
                    <p style="font-size:0.9rem;">You're all caught up!</p>
                </div>
            `;
            return;
        }

        let html = '';
        
        notifications.forEach(notif => {
            const style = getNotificationStyle(notif.message);
            
            // Format Date (e.g., Oct 26, 11:00 AM)
            const dateObj = new Date(notif.sent_at || notif.createdAt);
            const dateString = dateObj.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

            // Check if there is a linked complaint to show the "View Details" button
            let actionButton = '';
            if (notif.complaint && notif.complaint.id) {
                actionButton = `<button class="btn-action ${style.btn} view-details-btn" data-id="${notif.complaint.id}">View Details</button>`;
            }

            html += `
                <div class="notif-card ${style.border}">
                    <div class="notif-header">
                        <i class="fa-solid ${style.icon}"></i>
                        <h3>${style.title}</h3>
                    </div>
                    <div class="notif-body">
                        <p>${notif.message}</p>
                    </div>
                    <div class="notif-footer">
                        <span class="timestamp">(${dateString})</span>
                        ${actionButton}
                    </div>
                </div>
            `;
        });

        html += '<div class="bottom-spacer"></div>';
        container.innerHTML = html;

        // Attach event listeners to dynamic buttons
        document.querySelectorAll('.view-details-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const complaintId = this.getAttribute('data-id');
                window.location.href = `eachcomplaint.html?id=${complaintId}`;
            });
        });
    }

    // Trigger data fetch on load
    loadNotifications();

    // ==========================================
    // 3. NAVIGATION LISTENERS
    // ==========================================
    const backBtn = document.getElementById('back-btn');
    if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'home.html');

    const homeNav = document.querySelector('.nav-item .fa-house')?.parentElement;
    if (homeNav) homeNav.addEventListener('click', () => window.location.href = 'home.html');

    const statusNav = document.querySelector('.fa-list-ul')?.closest('.nav-item');
    if (statusNav) statusNav.addEventListener('click', () => window.location.href = 'mycomplaints.html');

    const profileNav = document.querySelector('.fa-user')?.closest('.nav-item');
    if (profileNav) profileNav.addEventListener('click', () => window.location.href = 'profile.html');

});