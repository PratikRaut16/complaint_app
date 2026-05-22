const API_URL = 'https://api.complaintdev.ilserver.space/api/complaint/get-all-complaints-foradmin';

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. SESSION PROTECTION CHECK ---
    // Check if token exists immediately on page load
    const token = localStorage.getItem('adminToken');
    if (!token) {
        // If no token, redirect to login immediately
        window.location.href = 'admin_login.html';
        return; // Stop further execution
    }

    const tableBody = document.getElementById('complaintsBody');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const limitSelect = document.getElementById('limitSelect');
    const paginationContainer = document.getElementById('paginationControls');

    const logoutBtn = document.getElementById('logoutBtn');
    const logoutModal = document.getElementById('logout-modal');
    const confirmLogoutBtn = document.getElementById('confirm-logout');
    const cancelLogoutBtn = document.getElementById('cancel-logout');

    let currentPage = 1;

    // Core Fetch Function
    // --- Inside complaints.js ---

// --- Inside complaints.js ---

// --- Inside complaints.js ---

async function loadComplaints() {
    const activeToken = localStorage.getItem('adminToken');
    if (!activeToken) {
        window.location.replace('admin_login.html');
        return;
    }

    // Capture the current values of ALL filters simultaneously
    const statusVal = document.getElementById('statusFilter').value;
    const deptVal = document.getElementById('deptFilter').value;
    const searchVal = document.getElementById('searchInput').value;

    const payload = {
        page: currentPage,
        limit: parseInt(limitSelect.value),
        search: searchVal,
        status: statusVal || "",      // Sends empty string if "All Status" is selected
        department: deptVal || ""    // Sends empty string if "All Departments" is selected
    };

    try {
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:20px;">Filtering data...</td></tr>';
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${activeToken}` 
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (result.status) {
            renderTable(result.data);
            renderPagination(result.pagination);
        } else {
            tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:red;">${result.message}</td></tr>`;
            if (response.status === 401 || response.status === 403) {
                localStorage.clear();
                window.location.replace('admin_login.html');
            }
        }
    } catch (error) {
        console.error('Fetch Error:', error);
        tableBody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:red;">Server Connection Failed</td></tr>';
    }
}

// Unified Event Listeners: Every change triggers a fresh load with all current filter values
document.getElementById('statusFilter').addEventListener('change', () => { 
    currentPage = 1; 
    loadComplaints(); 
});

document.getElementById('deptFilter').addEventListener('change', () => { 
    currentPage = 1; 
    loadComplaints(); 
});

document.getElementById('searchInput').addEventListener('input', () => { 
    currentPage = 1; 
    loadComplaints(); 
});

    // Table Rendering
    function renderTable(complaints) {
        tableBody.innerHTML = '';
        if (!complaints || complaints.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;">No records found matching your criteria.</td></tr>';
            return;
        }

        complaints.forEach((item, index) => {
            const citizenName = item.citizen ? `${item.citizen.first_name} ${item.citizen.last_name}` : 'N/A';
            const category = item.category ? item.category.category_name : 'General';
            const type = item.issueType ? item.issueType.issue_type_name : 'N/A';
            const department = item.department ? item.department.department_name : 'N/A';
            
            const status = (item.status || "").toUpperCase();
            let statusClass = "bg-pending";
            if (status === "RESOLVED") statusClass = "bg-resolved";
            if (status === "ASSIGNED" || status === "IN PROGRESS" || status === "OPEN") statusClass = "bg-progress";

            const row = `
                <tr>
                    <td>${(currentPage - 1) * parseInt(limitSelect.value) + (index + 1)}</td>
                    <td><strong>${item.complaint_number}</strong></td>
                    <td>${citizenName}</td>
                    <td>${category}</td>
                    <td>${type}</td>
                    <td>${department}</td>
                    <td><span class="status-pill ${statusClass}">${item.status}</span></td>
                    <td>
                        <i class="fa-solid fa-eye btn-action view-icon" title="View" onclick="viewComplaint('${item.id}')"></i>
                        <i class="fa-solid fa-pen-to-square btn-action edit-icon" title="Edit"></i>
                        <i class="fa-solid fa-trash-can btn-action delete-icon" title="Delete"></i>
                    </td>
                </tr>
            `;
            tableBody.insertAdjacentHTML('beforeend', row);
        });
    }

    window.viewComplaint = (id) => {
        window.location.href = `view-complaint.html?id=${id}`;
    };

    function renderPagination(meta) {
        paginationContainer.innerHTML = '';
        if (!meta) return;
        const totalPages = Math.ceil(meta.total / meta.limit);

        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.innerText = i;
            if (i === currentPage) btn.classList.add('active');
            btn.onclick = () => { 
                currentPage = i; 
                loadComplaints(); 
            };
            paginationContainer.appendChild(btn);
        }
    }

    searchInput.addEventListener('input', () => { currentPage = 1; loadComplaints(); });
    statusFilter.addEventListener('change', () => { currentPage = 1; loadComplaints(); });
    limitSelect.addEventListener('change', () => { currentPage = 1; loadComplaints(); });

    // --- 3. SECURE LOGOUT ---
    if (logoutBtn) {
        logoutBtn.onclick = (e) => {
            e.preventDefault();
            if (logoutModal) logoutModal.style.display = 'flex';
        };
    }

    if (cancelLogoutBtn) {
        cancelLogoutBtn.onclick = () => {
            if (logoutModal) logoutModal.style.display = 'none';
        };
    }

    if (confirmLogoutBtn) {
        confirmLogoutBtn.onclick = () => {
            // Clear credentials
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminData');
            // Use replace instead of href to prevent "going back" to this screen
            window.location.replace('admin_login.html');
        };
    }

    // Initial Load
    loadComplaints();
});