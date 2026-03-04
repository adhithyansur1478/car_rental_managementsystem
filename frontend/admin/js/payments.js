// frontend/admin/js/payments.js
requireAdminAuth();
setAdminUser();

let allPayments = [];

fetch('../../backend/admin/get_payments.php')
    .then(r => r.json())
    .then(d => {
        if (d.status !== 'success') { showAdminToast('Failed to load payments', 'error'); return; }
        allPayments = d.payments;
        document.getElementById('paymentCount').textContent = `(${allPayments.length} total)`;
        renderPayments(allPayments);
    })
    .catch(() => showAdminToast('Network error', 'error'));

function renderPayments(list) {
    const tbody = document.getElementById('paymentsTableBody');
    if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:36px;color:rgba(255,255,255,0.3);">No payments found.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(p => `
        <tr>
            <td style="color:rgba(255,255,255,0.4);font-family:monospace;font-size:0.78rem;">#${p.booking_id}</td>
            <td>
                <div style="font-weight:500;">${p.user_name || '—'}</div>
                <div style="font-size:0.72rem;color:rgba(255,255,255,0.4);">${p.user_email || ''}</div>
            </td>
            <td style="font-weight:500;">${p.brand} ${p.car_name}</td>
            <td style="font-weight:700;font-size:0.95rem;color:#5ddf85;">₹${parseFloat(p.total_price || 0).toFixed(0)}</td>
            <td style="font-family:monospace;font-size:0.75rem;color:rgba(255,255,255,0.5);">${p.transaction_id || '—'}</td>
            <td>${paymentBadge(p.payment_status || 'pending')}</td>
            <td style="font-size:0.78rem;color:rgba(255,255,255,0.5);">${fmtDate(p.payment_date)}</td>
        </tr>
    `).join('');
}

function filterPayments() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    renderPayments(allPayments.filter(p =>
        (p.user_name || '').toLowerCase().includes(q) ||
        (p.car_name || '').toLowerCase().includes(q) ||
        (p.transaction_id || '').toLowerCase().includes(q)
    ));
}
