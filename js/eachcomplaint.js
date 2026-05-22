// CONFIGURATION: Ensure this matches your backend URL
// const API_BASE_URL = 'http://localhost:3000/api'; 
// Assuming your express app serves static files from '/uploads'
// const IMAGE_BASE_URL = 'http://localhost:3000/uploads'; 

// Function to handle Bottom Navigation switching
function setActive(element) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    element.classList.add('active');
}

document.addEventListener('DOMContentLoaded', async () => {
    
    // ==========================================
    // 1. NAVIGATION & EVENT LISTENERS
    // ==========================================
    
    const backBtn = document.getElementById('back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.location.href = 'mycomplaints.html';
        });
    }

    const followUpBtn = document.getElementById('follow-up-btn');
    if (followUpBtn) {
        followUpBtn.addEventListener('click', () => {
            followUpBtn.textContent = "Opening...";
            setTimeout(() => {
                alert('Open "Add Comment" Modal feature coming soon!');
                followUpBtn.textContent = "Add Follow-up Comment";
            }, 300);
        });
    }

    const homeNav = document.querySelector('.nav-item .fa-house')?.parentElement;
    if (homeNav) homeNav.addEventListener('click', () => window.location.href = 'home.html');

    const notifNav = document.querySelector('.fa-bell')?.closest('.nav-item');
    if (notifNav) notifNav.addEventListener('click', () => window.location.href = 'notifications.html');

    const profileNav = document.querySelector('.fa-user')?.closest('.nav-item');
    if (profileNav) profileNav.addEventListener('click', () => window.location.href = 'profile.html');


    // ==========================================
    // 2. FETCH COMPLAINT DATA
    // ==========================================
    
    const urlParams = new URLSearchParams(window.location.search);
    const complaintId = urlParams.get('id');
    const token = localStorage.getItem('authToken');

    if (!complaintId) {
        alert("Complaint ID missing!");
        window.location.href = 'mycomplaints.html';
        return;
    }

    if (!token) {
        alert("Please login to view complaint details.");
        window.location.href = 'login.html';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/complaint/get-complaint-byid`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ id: complaintId })
        });

        const result = await response.json();

        if (response.ok && result.status && result.data) {
            populateUI(result.data);
        } else {
            alert("Error: " + (result.message || "Failed to load complaint."));
            window.location.href = 'mycomplaints.html';
        }

    } catch (error) {
        console.error("Fetch Error:", error);
        document.querySelector('.app-header h1').innerText = "Error Loading Data";
        document.querySelector('.status-banner span').innerText = "Status: Error";
        alert("Error retrieving complaint: " + error.message);
    }
});


// ==========================================
// 3. MAP API DATA TO HTML
// ==========================================
function populateUI(data) {
    
    // --- Header ---
    const cNumber = data.complaint_number || `#${data.id}`;
    document.querySelector('.app-header h1').innerText = `Complaint Details: ${cNumber}`;

    // --- Status Banner ---
    const statusBanner = document.querySelector('.status-banner');
    const statusText = statusBanner.querySelector('span');
    const statusIcon = statusBanner.querySelector('i');
    
    const rawStatus = data.status || 'OPEN';
    const currentStatus = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

    statusText.innerText = `Status: ${currentStatus}`;
    
    if (rawStatus === 'RESOLVED' || rawStatus === 'CLOSED') {
        statusBanner.style.backgroundColor = '#28a745'; // Green
        statusIcon.className = 'fa-solid fa-circle-check';
    } else if (rawStatus === 'REJECTED') {
        statusBanner.style.backgroundColor = '#d32f2f'; // Red
        statusIcon.className = 'fa-solid fa-circle-xmark';
    } else if (rawStatus === 'OPEN' || rawStatus === 'SUBMITTED') {
        statusBanner.style.backgroundColor = 'var(--primary-blue)'; // Blue
        statusIcon.className = 'fa-solid fa-file-lines';
    } else {
        statusBanner.style.backgroundColor = 'var(--status-orange)'; // Orange for Pending
        statusIcon.className = 'fa-solid fa-clock';
    }

    // --- Extract Data Values ---
    const deptName = data.department?.department_name || 'N/A';
    const catName = data.category?.category_name || 'N/A';
    const issueTypeName = data.issueType?.issue_type_name || 'N/A';
    
    // --- Info Card Injection ---
    
    // 1. Department
    const infoRow = document.querySelector('.info-row');
    const iconClass = getDepartmentIcon(deptName, catName);
    infoRow.innerHTML = `<i class="${iconClass} icon-category"></i> <p><strong>Department:</strong> ${deptName}</p>`;
    
    // 2. Text Container updates
    const infoTextContainer = document.querySelector('.info-text');
    
    const fullAddress = [
        data.ward?.ward_number, 
        data.nagarParishad?.parishad_name, 
        data.city?.city_name, 
        data.state?.state_name
    ].filter(Boolean).join(', ') || 'N/A';
    
    const dateObj = new Date(data.createdAt || data.created_at);
    const dateString = dateObj.toLocaleString('en-US', { 
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' 
    });

    // Handle Geo Location and Map Button
    let geoText = "N/A";
    let mapButtonHTML = "";
    
    if (data.latitude && data.longitude) {
        geoText = `${data.latitude}, ${data.longitude}`;
        // Standard Google maps link format
        const mapUrl = `https://www.google.com/maps?q=${data.latitude},${data.longitude}`;
        mapButtonHTML = `<a href="${mapUrl}" target="_blank" style="background-color: var(--primary-blue); color: white; padding: 4px 12px; border-radius: 6px; text-decoration: none; font-size: 0.8rem; margin-left: 10px; display: inline-flex; align-items: center; gap: 5px; font-weight: 500;"><i class="fa-solid fa-map-location-dot"></i> View on Map</a>`;
    }

    infoTextContainer.innerHTML = `
        <p><strong>Issue Category:</strong> ${catName}</p>
        <p><strong>Issue Type:</strong> ${issueTypeName}</p>
        <p><strong>Location:</strong> ${fullAddress}</p>
        <p style="display: flex; align-items: center; flex-wrap: wrap; margin-top: 5px; margin-bottom: 5px;">
            <strong>Geo Location:</strong> <span style="margin-left:5px;">${geoText}</span> ${mapButtonHTML}
        </p>
        <p><strong>Date Submitted:</strong> ${dateString}</p>
        <p class="description"><strong>Description:</strong> "${data.description || 'No description provided.'}"</p>
    `;

    // --- Image Handling ---
    const mediaContainer = document.querySelector('.media-container');
    const mediaCard = mediaContainer.closest('.card'); 

    if (data.images && data.images.length > 0) {
        const imgPath = data.images[0].path || data.images[0].filename;
        const fullImgUrl = `${IMAGE_BASE_URL}/${imgPath}`;

        mediaContainer.innerHTML = `
            <div class="thumbnail" style="cursor: pointer;" onclick="window.open('${fullImgUrl}', '_blank')">
                <div class="img-placeholder">
                    <img src="${fullImgUrl}" alt="Complaint Image">
                    <div class="camera-overlay">
                        <i class="fa-solid fa-magnifying-glass-plus"></i>
                    </div>
                </div>
                <span>Photo 1 (Evidence)</span>
            </div>
        `;
        mediaCard.style.display = 'block';
    } else {
        mediaCard.style.display = 'none';
    }

    // --- Timeline ---
    const timelineContainer = document.querySelector('.timeline');
    
    let markerColor = 'orange'; 
    if (rawStatus === 'RESOLVED' || rawStatus === 'CLOSED') markerColor = 'green';
    if (rawStatus === 'REJECTED') markerColor = 'red';

    timelineContainer.innerHTML = `
        <div class="timeline-item">
            <div class="timeline-marker blue"></div>
            <div class="timeline-content">
                <span class="date">${dateString}</span>
                <p class="activity">Complaint Submitted</p>
            </div>
        </div>
        <div class="timeline-item last">
            <div class="timeline-marker ${markerColor}"></div>
            <div class="timeline-content">
                <p class="current-status"><strong>Current Status:</strong> ${currentStatus}</p>
            </div>
        </div>
    `;
}

// Helper function to map departments to icons
function getDepartmentIcon(deptName, categoryName) {
    const searchString = `${deptName || ''} ${categoryName || ''}`.toLowerCase();
    if (searchString.includes('waste') || searchString.includes('garbage')) return 'fa-solid fa-trash-can';
    if (searchString.includes('water') || searchString.includes('pipeline')) return 'fa-solid fa-droplet';
    if (searchString.includes('traffic') || searchString.includes('signal')) return 'fa-solid fa-traffic-light';
    if (searchString.includes('pwd') || searchString.includes('road')) return 'fa-solid fa-road';
    if (searchString.includes('electric') || searchString.includes('power')) return 'fa-solid fa-bolt';
    if (searchString.includes('health') || searchString.includes('medical')) return 'fa-solid fa-heart-pulse';
    if (searchString.includes('utilit')) return 'fa-solid fa-screwdriver-wrench'; 
    return 'fa-solid fa-building'; // generic building icon fallback
}