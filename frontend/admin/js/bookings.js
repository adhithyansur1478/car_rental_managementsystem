// frontend/admin/js/bookings.js
requireAdminAuth();
setAdminUser();

let allBookings = [];

function loadBookings() {
    fetch('../../backend/admin/get_bookings.php')
        .then(r => r.json())
        .then(d => {
            if (d.status !== 'success') { showAdminToast('Failed to load bookings', 'error'); return; }
            allBookings = d.bookings;
            document.getElementById('bookingCount').textContent = `(${allBookings.length} total)`;
            renderBookings(allBookings);
        })
        .catch(() => showAdminToast('Network error', 'error'));
}
loadBookings();

function renderBookings(list) {
    const tbody = document.getElementById('bookingsTableBody');
    if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:36px;color:rgba(255,255,255,0.3);">No bookings found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(b => `
        <tr>
            <td style="color:rgba(255,255,255,0.4);font-size:0.75rem;">#${b.id}</td>
            <td>
                <div style="font-weight:500;">${b.user_name || '—'}</div>
                <div style="font-size:0.72rem;color:rgba(255,255,255,0.4);">${b.user_email || ''}</div>
            </td>
            <td style="font-weight:500;">${b.brand} ${b.car_name}</td>
            <td style="text-transform:capitalize;color:rgba(255,255,255,0.7);">${b.rental_type || '—'}</td>
            <td style="font-size:0.78rem;color:rgba(255,255,255,0.6);">${fmtDate(b.start_datetime)}</td>
            <td style="font-size:0.78rem;color:rgba(255,255,255,0.6);">${fmtDate(b.end_datetime)}</td>
            <td style="font-weight:600;color:#5ddf85;">₹${parseFloat(b.total_price || 0).toFixed(0)}</td>
            <td>${statusBadge(b.status || 'active')}</td>
            <td style="font-size:0.72rem;color:rgba(255,255,255,0.45);font-family:monospace;">${b.transaction_id || '—'}</td>
            <td>
                ${b.status !== 'completed' && b.status !== 'cancelled'
            ? `<button class="btn-admin btn-success" onclick="markCompleted(${b.id})"><i class="fas fa-check"></i> Returned</button>`
            : `<span style="color:rgba(255,255,255,0.25);font-size:0.78rem;">—</span>`}
            </td>
        </tr>
    `).join('');
}

function filterBookings() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    renderBookings(allBookings.filter(b =>
        (b.user_name || '').toLowerCase().includes(q) ||
        (b.car_name || '').toLowerCase().includes(q) ||
        (b.brand || '').toLowerCase().includes(q)
    ));
}

function markCompleted(id) {
    fetch('../../backend/admin/mark_completed.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: id })
    })
        .then(r => r.json())
        .then(d => {
            if (d.status === 'success') {
                showAdminToast('Booking marked as completed!', 'success');
                loadBookings();
            } else {
                showAdminToast(d.message || 'Error', 'error');
            }
        })
        .catch(() => showAdminToast('Network error', 'error'));
}
