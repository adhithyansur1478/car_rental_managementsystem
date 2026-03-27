/* frontend/js/my_bookings.js */

document.addEventListener('DOMContentLoaded', () => {

    // Protect Page & Get User
    const userStr = localStorage.getItem("user");
    if (!userStr) {
        window.location.href = "login.html";
        return;
    }
    const user = JSON.parse(userStr);
    const userId = user.id;

    // ===================================================
    // Init
    // ===================================================
    AOS.init({ once: true, duration: 600 });

    // Sidebar mobile toggle
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => sidebar.classList.toggle('active'));
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 991 && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }

    // ===================================================
    // State
    // ===================================================
    let allBookings = [];
    let filteredBookings = [];
    let activeTab = 'all';

    let currentViewBooking = null;

    // ===================================================
    // Fetch bookings
    // ===================================================
    function fetchBookings() {
        showLoader(true);
        fetch(`../backend/api/get_user_bookings.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                showLoader(false);
                if (data.status === 'success') {
                    allBookings = data.bookings;
                    updateBadges();
                    applyFiltersAndRender();
                } else {
                    showNoResults('Failed to load bookings: ' + data.message);
                }
            })
            .catch(err => {
                showLoader(false);
                console.error(err);
                showNoResults('Network error loading bookings.');
            });
    }

    // ===================================================
    // Filtering & Search
    // ===================================================
    function applyFiltersAndRender() {
        const search = document.getElementById('bookingSearchInput').value.toLowerCase().trim();
        const sortVal = document.getElementById('sortSelect').value;
        const now = new Date();

        let list = allBookings.filter(b => {
            const status = (b.booking_status || '').toLowerCase();

            let matchTab = false;
            if (activeTab === 'all') {
                matchTab = true;
            } else if (activeTab === 'active') {
                // Active = status is active or confirmed (not yet completed/cancelled)
                matchTab = (status === 'active' || status === 'confirmed');
            } else if (activeTab === 'completed') {
                matchTab = status === 'completed';
            } else if (activeTab === 'cancelled') {
                matchTab = status === 'cancelled';
            }

            const matchSearch = !search
                || `${b.brand} ${b.car_name}`.toLowerCase().includes(search)
                || (b.transaction_id || '').toLowerCase().includes(search);

            return matchTab && matchSearch;
        });

        // Sort
        if (sortVal === 'oldest') list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        else if (sortVal === 'price_high') list.sort((a, b) => b.total_price - a.total_price);
        else if (sortVal === 'price_low') list.sort((a, b) => a.total_price - b.total_price);
        else list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        filteredBookings = list;

        const label = document.getElementById('bookingsCountLabel');
        if (label) label.textContent = `${list.length} booking(s) found`;

        if (list.length === 0) {
            showNoResults();
        } else {
            renderTable(list);
        }
    }

    // ===================================================
    // Badges
    // ===================================================
    function updateBadges() {
        const now = new Date();
        const counts = { active: 0, completed: 0, cancelled: 0, all: allBookings.length };

        allBookings.forEach(b => {
            const status = (b.booking_status || '').toLowerCase();
            if (status === 'active' || status === 'confirmed') {
                counts.active++;
            } else if (status === 'completed') {
                counts.completed++;
            } else if (status === 'cancelled') {
                counts.cancelled++;
            }
        });

        Object.entries(counts).forEach(([tab, count]) => {
            const el = document.getElementById('badge' + tab.charAt(0).toUpperCase() + tab.slice(1));
            if (el) el.textContent = count;
        });
    }

    // ===================================================
    // Render table
    // ===================================================
    function renderTable(bookings) {
        const tbody = document.getElementById('bookingsTableBody');
        tbody.innerHTML = '';

        bookings.forEach((b, idx) => {
            const row = document.createElement('tr');
            row.style.animationDelay = `${idx * 40}ms`;

            const imgHtml = (b.image && b.image.trim() !== '')
                ? `<img src="${b.image}" class="car-thumb" alt="${b.car_name}" onerror="this.outerHTML='<div class=\\'car-thumb-icon\\'><i class=\\'fas fa-car-side\\'></i></div>'">`
                : `<div class="car-thumb-icon"><i class="fas fa-car-side"></i></div>`;

            const startFmt = formatDateTime(b.start_datetime);
            const endFmt = formatDateTime(b.end_datetime);
            const txnShort = b.transaction_id ? b.transaction_id.slice(0, 14) + '...' : '—';

            // Status display: treat confirmed same as active visually
            const displayStatus = (b.booking_status === 'confirmed') ? 'active' : (b.booking_status || 'active');
            const bookingStatusClass = `status-${displayStatus.toLowerCase()}`;
            const paymentStatusClass = `status-${(b.payment_status || 'pending').toLowerCase()}`;

            // Always show Cancel for active/confirmed bookings
            // 4-hour rule is enforced when user clicks the button
            let cancelBtn = '';
            if (b.booking_status === 'active' || b.booking_status === 'confirmed') {
                cancelBtn = `<button class="btn-action btn-cancel" onclick="openCancelModal(${b.booking_id})"><i class="fas fa-ban me-1"></i>Cancel</button>`;
            }

            row.innerHTML = `
                <td data-label="Car">
                    <div class="car-cell">
                        ${imgHtml}
                        <div class="car-cell-info">
                            <h6>${b.brand} ${b.car_name}</h6>
                            <small>#${b.booking_id}</small>
                        </div>
                    </div>
                </td>
                <td data-label="Rental">${capitalize(b.rental_type || 'daily')}</td>
                <td data-label="Pick-up">${startFmt}</td>
                <td data-label="Return">${endFmt}</td>
                <td data-label="Amount" class="fw-bold text-primary">₹${parseFloat(b.total_price).toLocaleString('en-IN')}</td>
                <td data-label="Txn ID"><span class="font-monospace text-info small" title="${b.transaction_id}">${txnShort}</span></td>
                <td data-label="Status"><span class="status-badge ${bookingStatusClass}">${capitalize(displayStatus)}</span></td>
                <td data-label="Payment"><span class="status-badge ${paymentStatusClass}">${capitalize(b.payment_status || 'pending')}</span></td>
                <td data-label="Actions">
                    <div class="action-btns">
                        <button class="btn-action btn-view" onclick="openViewModal(${b.booking_id})"><i class="fas fa-eye me-1"></i>View</button>
                        <button class="btn-action btn-dl" onclick="downloadReceipt(${b.booking_id})"><i class="fas fa-download me-1"></i>Receipt</button>
                        ${cancelBtn}
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });

        document.getElementById('bookingsTableContainer').classList.remove('d-none');
        document.getElementById('noBookingsMsg').classList.add('d-none');

        gsap.fromTo('#bookingsTableBody tr',
            { opacity: 0, y: 15 },
            { opacity: 1, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' }
        );
    }

    // ===================================================
    // View Modal
    // ===================================================
    window.openViewModal = function (bookingId) {
        const b = allBookings.find(x => x.booking_id == bookingId);
        if (!b) return;
        currentViewBooking = b;

        // Image
        const wrap = document.getElementById('viewCarImageWrap');
        if (b.image && b.image.includes('http')) {
            wrap.innerHTML = `<img src="${b.image}" class="img-fluid" alt="${b.car_name}">`;
        } else {
            wrap.innerHTML = `<i class="fas fa-car-side fa-5x text-white-50"></i>`;
        }

        document.getElementById('viewCarName').textContent = `${b.brand} ${b.car_name}`;
        document.getElementById('viewBookingId').textContent = `#${b.booking_id}`;
        document.getElementById('viewRentalType').textContent = capitalize(b.rental_type || 'daily');
        document.getElementById('viewStartDate').textContent = formatDateTime(b.start_datetime);
        document.getElementById('viewEndDate').textContent = formatDateTime(b.end_datetime);
        document.getElementById('viewTotalPrice').textContent = `₹${parseFloat(b.total_price).toLocaleString('en-IN')}`;
        document.getElementById('viewPaymentStatus').innerHTML = `<span class="status-badge status-${b.payment_status}">${capitalize(b.payment_status || 'pending')}</span>`;
        document.getElementById('viewTxnId').textContent = b.transaction_id || '—';

        const modal = new bootstrap.Modal(document.getElementById('viewBookingModal'));
        modal.show();

        gsap.fromTo('.glass-modal', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out' });
    };

    // Download from view modal
    document.getElementById('viewDownloadBtn').addEventListener('click', () => {
        if (currentViewBooking) downloadReceipt(currentViewBooking.booking_id);
    });

    // ===================================================
    // Cancel Modal
    // ===================================================
    window.openCancelModal = function (bookingId) {
        const b = allBookings.find(x => x.booking_id == bookingId);
        if (!b) return;

        if (!canCancelBooking(b)) {
            showPopup('Booking cannot be cancelled within 4 hours of the start time.', 'warning');
            return;
        }

        document.getElementById('cancelBookingIdInput').value = bookingId;
        const modal = new bootstrap.Modal(document.getElementById('cancelConfirmModal'));
        modal.show();
    };

    document.getElementById('confirmCancelBtn').addEventListener('click', () => {
        const bookingId = document.getElementById('cancelBookingIdInput').value;
        const btn = document.getElementById('confirmCancelBtn');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Cancelling...';
        btn.disabled = true;

        fetch('../backend/api/cancel_booking.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ booking_id: parseInt(bookingId) })
        })
            .then(res => res.json())
            .then(data => {
                btn.innerHTML = 'Yes, Cancel';
                btn.disabled = false;

                bootstrap.Modal.getInstance(document.getElementById('cancelConfirmModal')).hide();

                if (data.status === 'success') {
                    // Update local state
                    const b = allBookings.find(x => x.booking_id == bookingId);
                    if (b) b.booking_status = 'cancelled';
                    updateBadges();
                    applyFiltersAndRender();
                    showPopup(data.message, 'success');
                } else {
                    showPopup(data.message, 'error');
                }
            })
            .catch(err => {
                console.error(err);
                btn.innerHTML = 'Yes, Cancel';
                btn.disabled = false;
                showPopup('Network error. Please try again.', 'error');
            });
    });

    // ===================================================
    // jsPDF Receipt Download
    // ===================================================
    window.downloadReceipt = function (bookingId) {
        const b = allBookings.find(x => x.booking_id == bookingId);
        if (!b) return;

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });

        const W = doc.internal.pageSize.getWidth();
        let y = 18;

        // Header
        doc.setFillColor(67, 97, 238);
        doc.roundedRect(10, 10, W - 20, 20, 3, 3, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(255, 255, 255);
        doc.text('AutoRent', W / 2, 22, { align: 'center' });
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.text('Booking Receipt', W / 2, 28, { align: 'center' });
        y = 40;

        // Status chip
        doc.setFillColor(40, 167, 69);
        doc.roundedRect(W / 2 - 18, y, 36, 8, 2, 2, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('✓  PAID', W / 2, y + 5.5, { align: 'center' });
        y += 16;

        // Divider
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.3);
        doc.line(10, y, W - 10, y);
        y += 8;

        // Detail rows
        const rows = [
            ['Booking ID', `#${b.booking_id}`],
            ['Transaction ID', b.transaction_id || '—'],
            ['Car', `${b.brand} ${b.car_name}`],
            ['Rental Type', capitalize(b.rental_type || 'daily')],
            ['Pick-up', formatDateTime(b.start_datetime)],
            ['Return', formatDateTime(b.end_datetime)],
            ['Payment', capitalize(b.payment_status || 'paid')],
        ];

        doc.setFontSize(9);
        rows.forEach(([label, val]) => {
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(120, 120, 120);
            doc.text(label, 14, y);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(30, 30, 30);
            doc.text(val, W - 14, y, { align: 'right' });
            y += 8;
        });

        // Total amount box
        y += 4;
        doc.setFillColor(240, 244, 255);
        doc.roundedRect(10, y, W - 20, 14, 3, 3, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(67, 97, 238);
        doc.text('Total Amount', 16, y + 9);
        doc.setFontSize(13);
        doc.text(`Rs. ${parseFloat(b.total_price).toLocaleString('en-IN')}`, W - 14, y + 9, { align: 'right' });
        y += 22;

        // Footer
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(160, 160, 160);
        doc.text('Thank you for choosing AutoRent!', W / 2, y, { align: 'center' });
        doc.text('This is a computer-generated receipt.', W / 2, y + 5, { align: 'center' });

        doc.save(`AutoRent_Receipt_${b.booking_id}.pdf`);
    };

    // ===================================================
    // Helpers
    // ===================================================
    function canCancelBooking(b) {
        if (!b.start_datetime) return false;
        const startTime = new Date(b.start_datetime.replace(' ', 'T'));
        const now = new Date();
        const diffHours = (startTime - now) / (1000 * 60 * 60);
        return diffHours >= 4;
    }

    function formatDateTime(dt) {
        if (!dt) return '—';
        const d = new Date(dt.replace(' ', 'T'));
        return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    }

    function capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function showLoader(show) {
        document.getElementById('tableLoader').classList.toggle('d-none', !show);
        if (show) {
            document.getElementById('bookingsTableContainer').classList.add('d-none');
            document.getElementById('noBookingsMsg').classList.add('d-none');
        }
    }

    function showNoResults(msg) {
        document.getElementById('bookingsTableContainer').classList.add('d-none');
        document.getElementById('noBookingsMsg').classList.remove('d-none');
        const label = document.getElementById('bookingsCountLabel');
        if (label) label.textContent = '0 booking(s) found';
    }

    let popupTimer;
    function showPopup(message, type = 'success') {
        const popup = document.getElementById('popupNotification');
        const icon = document.getElementById('popupIcon');
        const text = document.getElementById('popupText');

        const icons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation' };
        icon.className = `fas ${icons[type] || 'fa-circle-check'} me-2`;
        popup.className = `popup-notification ${type}`;
        text.textContent = message;

        popup.classList.remove('d-none');
        gsap.fromTo(popup, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });

        clearTimeout(popupTimer);
        popupTimer = setTimeout(() => {
            gsap.to(popup, {
                opacity: 0, y: 20, duration: 0.4, ease: 'power2.in',
                onComplete: () => popup.classList.add('d-none')
            });
        }, 5000);
    }

    // ===================================================
    // Event Listeners for Tabs / Search / Sort
    // ===================================================
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeTab = btn.getAttribute('data-tab');
            gsap.fromTo('.bookings-table-wrapper', { opacity: 0.5 }, { opacity: 1, duration: 0.3 });
            applyFiltersAndRender();
        });
    });

    document.getElementById('bookingSearchInput').addEventListener('input', applyFiltersAndRender);
    document.getElementById('sortSelect').addEventListener('change', applyFiltersAndRender);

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

    // ===================================================
    // Kick off
    // ===================================================
    fetchBookings();
});
