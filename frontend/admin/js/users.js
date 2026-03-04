// frontend/admin/js/users.js
requireAdminAuth();
setAdminUser();

let allUsers = [];

fetch('../../backend/admin/get_users.php')
    .then(r => r.json())
    .then(d => {
        if (d.status !== 'success') { showAdminToast('Failed to load users', 'error'); return; }
        allUsers = d.users;
        renderUsers(allUsers);
        document.getElementById('userCount').textContent = `(${allUsers.length} total)`;
    })
    .catch(() => showAdminToast('Network error', 'error'));

function renderUsers(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!users.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:36px;color:rgba(255,255,255,0.3);">No users found.</td></tr>';
        return;
    }
    tbody.innerHTML = users.map((u, i) => `
        <tr>
            <td style="color:rgba(255,255,255,0.4);">${u.id}</td>
            <td>
                <div style="display:flex;align-items:center;gap:10px;">
                    <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#4361ee,#7b9cff);display:flex;align-items:center;justify-content:center;font-size:0.78rem;font-weight:700;flex-shrink:0;">
                        ${(u.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <span style="font-weight:500;">${u.name || '—'}</span>
                </div>
            </td>
            <td style="color:rgba(255,255,255,0.6);">${u.email || '—'}</td>
            <td style="color:rgba(255,255,255,0.6);">${u.phone || '—'}</td>
            <td style="color:rgba(255,255,255,0.5);font-size:0.78rem;">${fmtDate(u.created_at)}</td>
        </tr>
    `).join('');
}

function filterUsers() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    renderUsers(allUsers.filter(u =>
        (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q)
    ));
}
