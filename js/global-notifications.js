// js/global-notifications.js

// const GLOBAL_API_BASE_URL = 'http://localhost:3000/api'; 

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Automatically Inject the Toast HTML and CSS into the current page
    injectGlobalToast();

    // 2. We have completely REMOVED checkNewNotifications() from here.
    // The app will no longer automatically check the API for notifications.
});

// --- HELPER FUNCTIONS ---

function injectGlobalToast() {
    // Prevent injecting twice if it already exists
    if (document.getElementById('global-toast-alert')) return;

    // Inject the CSS
    const style = document.createElement('style');
    style.innerHTML = `
        #global-toast-alert {
            position: fixed; top: -100px; left: 5%; width: 90%; max-width: 450px;
            background: white; border-radius: 10px; padding: 15px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.3);
            display: flex; align-items: center; gap: 15px;
            border-left: 4px solid #1C4481;
            z-index: 9999; /* Always on top */
            transition: top 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            cursor: pointer;
        }
        #global-toast-alert.show { top: 20px; }
        .g-toast-icon {
            background: #F2F4F7; color: #1C4481; width: 40px; height: 40px;
            border-radius: 50%; display: flex; justify-content: center; align-items: center; font-size: 1.2rem;
            flex-shrink: 0;
        }
        .g-toast-content { flex: 1; }
        .g-toast-content h4 { font-size: 0.95rem; color: #333; margin-bottom: 4px; font-family: sans-serif; }
        .g-toast-content p { font-size: 0.85rem; color: #666; font-family: sans-serif; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin: 0;}
        .g-toast-close { color: #aaa; cursor: pointer; padding: 5px; font-size: 1.2rem;}
        .g-toast-close:hover { color: #333; }
    `;
    document.head.appendChild(style);

    // Inject the HTML
    const toastDiv = document.createElement('div');
    toastDiv.id = 'global-toast-alert';
    toastDiv.innerHTML = `
        <div class="g-toast-icon"><i class="fa-solid fa-bell"></i></div>
        <div class="g-toast-content" id="g-toast-text-area">
            <h4>New Update</h4>
            <p id="global-toast-message">Message goes here</p>
        </div>
        <div class="g-toast-close" id="global-toast-close"><i class="fa-solid fa-xmark"></i></div>
    `;
    document.body.appendChild(toastDiv);

    // Clicking the text area takes you to notifications page
    document.getElementById('g-toast-text-area').addEventListener('click', () => {
        window.location.href = 'notifications.html';
    });

    // Close button logic
    document.getElementById('global-toast-close').addEventListener('click', (e) => {
        e.stopPropagation();
        toastDiv.classList.remove('show');
    });
}

// Keeping this function available in the code just in case you want to trigger it manually later, 
// but it will NOT run automatically anymore.
async function checkNewNotifications() {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
        const response = await fetch(`${API_BASE_URL}/notification/get-user-notifications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ page: 1, limit: 1 }) 
        });

        const result = await response.json();

        if (response.ok && result.status && result.data.length > 0) {
            const latestNotif = result.data[0];
            const lastSeenId = localStorage.getItem('lastSeenNotifId');

            if (lastSeenId != latestNotif.id) {
                const isNotifPage = window.location.pathname.includes('notifications.html');
                if (!isNotifPage) {
                    showGlobalToast(latestNotif.message);
                }
                localStorage.setItem('lastSeenNotifId', latestNotif.id);
            }
        }
    } catch (error) {
        console.error("Global Notification Check Error:", error);
    }
}

function showGlobalToast(message) {
    const toast = document.getElementById('global-toast-alert');
    const toastMsg = document.getElementById('global-toast-message');

    if (toast && toastMsg) {
        toastMsg.innerText = message;
        toast.classList.add('show');

        // Auto close after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
        }, 5000);
    }
}