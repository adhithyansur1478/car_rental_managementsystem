/* frontend/js/payment_history.js */

document.addEventListener('DOMContentLoaded', () => {
    // Protect Page & Get User
    const userStr = localStorage.getItem("user");
    if (!userStr) {
        window.location.href = "login.html";
        return;
    }
    const user = JSON.parse(userStr);
    const userId = user.id;

    AOS.init({ once: true, duration: 600 });

    // Sidebar toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => sidebar.classList.toggle('active'));
        document.addEventListener('click', e => {
            if (window.innerWidth <= 991 && !sidebar.contains(e.target) && !menuToggle.contains(e.target))
                sidebar.classList.remove('active');
        });
    }

    // ===========================
    // State
    // ===========================
    let allPayments = [];
    let filteredPayments = [];

    // ===========================
    // Fetch
    // ===========================
    function fetchPayments() {
        showLoader(true);
        fetch(`../backend/api/get_payment_history.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                showLoader(false);
                if (data.status === 'success') {
                    allPayments = data.payments;
                    updateStats();
                    applyFilter();
                } else {
                    showNoData(data.message);
                }
            })
            .catch(err => {
                showLoader(false);
                console.error(err);
                showNoData('Network error loading payment history.');
            });
    }

    // ===========================
    // Stats
    // ===========================
    function updateStats() {
        const total = allPayments.length;
        const amount = allPayments.reduce((s, p) => s + parseFloat(p.total_price || 0), 0);
        const success = allPayments.filter(p => ['paid', 'success'].includes((p.payment_status || '').toLowerCase())).length;
        const cars = new Set(allPayments.map(p => p.car_name)).size;

        document.getElementById('statTotal').textContent = total;
        document.getElementById('statAmount').textContent = '₹' + amount.toLocaleString('en-IN');
        document.getElementById('statSuccess').textContent = success;
        document.getElementById('statCars').textContent = cars;

        gsap.fromTo('.ph-stat-value', { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.5 });
    }

    // ===========================
    // Filter + Search
    // ===========================
    function applyFilter() {
        const search = document.getElementById('phSearchInput').value.toLowerCase().trim();
        const filter = document.getElementById('phFilterSelect').value;

        filteredPayments = allPayments.filter(p => {
            const status = (p.payment_status || '').toLowerCase();
            const matchFilter = (filter === 'all') || status === filter ||
                (filter === 'paid' && status === 'success');
            const matchSearch = !search
                || `${p.brand} ${p.car_name}`.toLowerCase().includes(search)
                || (p.transaction_id || '').toLowerCase().includes(search)
                || (p.created_at || '').includes(search);
            return matchFilter && matchSearch;
        });

        const label = document.getElementById('phCountLabel');
        if (label) label.textContent = `${filteredPayments.length} transaction(s)`;

        if (filteredPayments.length === 0) {
            showNoData();
        } else {
            renderTable(filteredPayments);
        }
    }

    // ===========================
    // Render Table
    // ===========================
    function renderTable(payments) {
        const tbody = document.getElementById('phTableBody');
        tbody.innerHTML = '';

        payments.forEach((p, idx) => {
            const row = document.createElement('tr');
            const status = (p.payment_status || 'pending').toLowerCase();
            const badgeClass = `pay-${status === 'success' ? 'paid' : status}`;
            const txnShort = p.transaction_id ? p.transaction_id.slice(0, 16) + '...' : '—';
            const payDate = formatDate(p.created_at);
            const startFmt = formatDate(p.start_datetime);
            const endFmt = formatDate(p.end_datetime);
            const amount = '₹' + parseFloat(p.total_price).toLocaleString('en-IN');

            // Build row using DOM to avoid any template-literal rendering issues
            const cells = [
                { html: `<span class="font-monospace" style="font-size:0.78rem;color:#4cc9f0;">TXN-${p.booking_id}</span>` },
                {
                    html: p.image
                        ? `<div class="d-flex align-items-center gap-2"><img src="${p.image}" style="width:40px;height:30px;object-fit:cover;border-radius:6px;"><span class="fw-semibold">${p.brand} ${p.car_name}</span></div>`
                        : `<span class="fw-semibold">${p.brand} ${p.car_name}</span>`
                },
                { text: capitalize(p.rental_type || 'daily') },
                { text: startFmt, style: 'color:#1a1a2e;font-size:0.85rem;white-space:nowrap;font-weight:600;' },
                { text: endFmt, style: 'color:#1a1a2e;font-size:0.85rem;white-space:nowrap;font-weight:600;' },
                { html: `<span class="fw-bold" style="color:#4cc9f0;">₹${parseFloat(p.total_price).toLocaleString('en-IN')}</span>` },
                { html: `<span class="font-monospace text-info" style="font-size:0.78rem;" title="${p.transaction_id}">${txnShort}</span>` },
                { html: `<span class="pay-badge ${badgeClass}">${status === 'success' ? 'Paid' : capitalize(status)}</span>` },
                { text: payDate, style: 'color:#1a1a2e;font-size:0.85rem;white-space:nowrap;font-weight:600;' },
                { html: `<button class="btn-ph-dl" onclick="downloadReceipt(${p.booking_id})"><i class="fas fa-download me-1"></i>Receipt</button>` },
            ];

            cells.forEach(c => {
                const td = document.createElement('td');
                if (c.style) td.setAttribute('style', c.style);
                if (c.html !== undefined) td.innerHTML = c.html;
                else td.textContent = c.text ?? '—';
                row.appendChild(td);
            });
            tbody.appendChild(row);
        });

        document.getElementById('phTableContainer').classList.remove('d-none');
        document.getElementById('phNoData').classList.add('d-none');

        gsap.fromTo('#phTableBody tr',
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power2.out' }
        );
    }

    // ===========================
    // jsPDF Receipt
    // ===========================
    window.downloadReceipt = function (bookingId) {
        const p = allPayments.find(x => x.booking_id == bookingId);
        if (!p) return;

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
        const W = doc.internal.pageSize.getWidth();
        let y = 18;

        // Header bar
        doc.setFillColor(67, 97, 238);
        doc.roundedRect(10, 10, W - 20, 22, 3, 3, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(17);
        doc.setTextColor(255, 255, 255);
        doc.text('AutoRent', W / 2, 23, { align: 'center' });
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text('Payment Receipt', W / 2, 29, { align: 'center' });
        y = 42;

        // Paid chip
        doc.setFillColor(40, 167, 69);
        doc.roundedRect(W / 2 - 18, y, 36, 8, 2, 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('✓  PAID', W / 2, y + 5.5, { align: 'center' });
        y += 16;

        // Divider
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(10, y, W - 10, y);
        y += 8;

        // Details
        const rows = [
            ['Booking ID', `#${p.booking_id}`],
            ['Transaction ID', p.transaction_id || '—'],
            ['Car', `${p.brand} ${p.car_name}`],
            ['Rental Type', capitalize(p.rental_type || 'daily')],
            ['Start Date', formatDate(p.start_datetime)],
            ['End Date', formatDate(p.end_datetime)],
            ['Payment Status', capitalize(p.payment_status || 'paid')],
            ['Payment Date', formatDate(p.created_at)],
        ];

        doc.setFontSize(9);
        rows.forEach(([label, val]) => {
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(130, 130, 130);
            doc.text(label, 14, y);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(30, 30, 30);
            doc.text(val, W - 14, y, { align: 'right' });
            y += 8;
        });

        // Total box
        y += 4;
        doc.setFillColor(240, 244, 255);
        doc.roundedRect(10, y, W - 20, 14, 3, 3, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(67, 97, 238);
        doc.text('Total Amount Paid', 16, y + 9);
        doc.setFontSize(13);
        doc.text(`Rs. ${parseFloat(p.total_price).toLocaleString('en-IN')}`, W - 14, y + 9, { align: 'right' });
        y += 22;

        // Footer
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(160, 160, 160);
        doc.text('Thank you for choosing AutoRent!', W / 2, y, { align: 'center' });
        doc.text('This is a computer-generated receipt — no signature required.', W / 2, y + 5, { align: 'center' });

        doc.save(`AutoRent_Receipt_${p.booking_id}.pdf`);
    };

    // ===========================
    // CSV Export
    // ===========================
    document.getElementById('exportCsvBtn').addEventListener('click', () => {
        if (filteredPayments.length === 0) { alert('No data to export.'); return; }

        const headers = ['Booking ID', 'Car Name', 'Rental Type', 'Start Date', 'End Date', 'Amount Paid', 'Transaction ID', 'Payment Status', 'Payment Date'];
        const rows = filteredPayments.map(p => [
            `#${p.booking_id}`,
            `${p.brand} ${p.car_name}`,
            p.rental_type || 'daily',
            formatDate(p.start_datetime),
            formatDate(p.end_datetime),
            `Rs.${parseFloat(p.total_price).toFixed(2)}`,
            p.transaction_id || '—',
            p.payment_status || 'pending',
            formatDate(p.created_at)
        ]);

        const csvContent = [headers, ...rows]
            .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AutoRent_Payment_History_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    });

    // ===========================
    // Helpers
    // ===========================
    function formatDate(dt) {
        if (!dt) return '—';
        try {
            const datePart = String(dt).trim().split(' ')[0];
            if (!datePart) return String(dt);
            const [yr, mo, dy] = datePart.split('-');
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return `${parseInt(dy, 10)} ${months[parseInt(mo, 10) - 1] || mo} ${yr}`;
        } catch (e) { return String(dt); }
    }
    function capitalize(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

    function showLoader(show) {
        document.getElementById('phLoader').classList.toggle('d-none', !show);
        if (show) {
            document.getElementById('phTableContainer').classList.add('d-none');
            document.getElementById('phNoData').classList.add('d-none');
        }
    }
    function showNoData(msg) {
        document.getElementById('phTableContainer').classList.add('d-none');
        document.getElementById('phNoData').classList.remove('d-none');
        const label = document.getElementById('phCountLabel');
        if (label) label.textContent = '0 transaction(s)';
    }

    // Listeners
    document.getElementById('phSearchInput').addEventListener('input', applyFilter);
    document.getElementById('phFilterSelect').addEventListener('change', applyFilter);

    // Logout Functionality
    const btnGlow = document.querySelector('.btn-glow');
    if (btnGlow) {
        btnGlow.addEventListener('click', function (e) {
            let x = e.clientX - e.target.getBoundingClientRect().left;
            let y = e.clientY - e.target.getBoundingClientRect().top;
            let ripple = document.createElement('span');
            ripple.style.cssText = `position:absolute; background:rgba(255,255,255,0.4); border-radius:50%; transform:scale(0); animation:ripple 0.6s linear; pointer-events:none; width:100px; height:100px; margin-top:-50px; margin-left:-50px; left:${x}px; top:${y}px;`;
            this.appendChild(ripple);
            setTimeout(() => {
                ripple.remove();
                localStorage.removeItem("user");
                window.location.href = "login.html";
            }, 600);
        });
    }

    // Kick off
    fetchPayments();
});
