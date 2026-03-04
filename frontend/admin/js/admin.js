/* frontend/admin/js/admin.js - Shared utilities */

// Auth guard - redirect to login if not authenticated
function requireAdminAuth() {
    const token = localStorage.getItem('admin_token');
    if (!token) {
        window.location.href = 'admin_login.html';
    }
}

// Logout
function adminLogout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_username');
    window.location.href = 'admin_login.html';
}

// Show toast
function showAdminToast(msg, type = 'success') {
    const el = document.getElementById('adminToast');
    if (!el) return;
    el.textContent = (type === 'success' ? '✅ ' : '❌ ') + msg;
    el.className = `admin-toast show ${type}`;
    setTimeout(() => { el.className = 'admin-toast'; }, 3500);
}

// Get badge HTML by status
function statusBadge(status) {
    const map = {
        active: 'badge-active', completed: 'badge-completed',
        cancelled: 'badge-cancelled', confirmed: 'badge-active'
    };
    return `<span class="badge-status ${map[status] || 'badge-active'}">${status}</span>`;
}
function paymentBadge(status) {
    return `<span class="badge-status ${status === 'paid' ? 'badge-paid' : 'badge-pending'}">${status}</span>`;
}

// Format date
function fmtDate(dt) {
    if (!dt) return '—';
    const d = String(dt).split(' ')[0];
    const [y, m, dy] = d.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${parseInt(dy)} ${months[parseInt(m) - 1]} ${y}`;
}

// Set admin username in topbar
function setAdminUser() {
    const el = document.getElementById('adminUserName');
    if (el) el.textContent = localStorage.getItem('admin_username') || 'Admin';
}
