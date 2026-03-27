/* frontend/js/dashboard.js */

document.addEventListener("DOMContentLoaded", () => {

    // Protect Page & Get User
    const userStr = localStorage.getItem("user");
    if (!userStr) {
        window.location.href = "login.html";
        return;
    }
    const user = JSON.parse(userStr);
    const userId = user.id;

    // 1. Sidebar Toggle Logic for Mobile
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 991) {
                if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }

    // 2. Navigation Logic (Mock SPA behavior)
    const navLinks = document.querySelectorAll('.sidebar-link');
    const sectionHome = document.getElementById('sectionHome');
    const sectionBrowse = document.getElementById('sectionBrowse');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const target = link.getAttribute('data-target');
            if (target) {
                e.preventDefault();

                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');

                if (target === 'home') {
                    gsap.to(sectionBrowse, {
                        opacity: 0, duration: 0.3, onComplete: () => {
                            sectionBrowse.style.display = 'none';
                            sectionHome.style.display = 'block';
                            gsap.fromTo(sectionHome, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 });
                            triggerHomeAnimations();
                        }
                    });
                } else if (target === 'browse') {
                    gsap.to(sectionHome, {
                        opacity: 0, duration: 0.3, onComplete: () => {
                            sectionHome.style.display = 'none';
                            sectionBrowse.style.display = 'grid';
                            gsap.fromTo(sectionBrowse, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 });
                            triggerBrowseAnimations();
                        }
                    });
                }

                if (window.innerWidth <= 991) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });

    // Handle "Book Your Car Now" button from Hero section
    window.switchToBrowse = function () {
        const browseLink = Array.from(navLinks).find(l => l.getAttribute('data-target') === 'browse');
        if (browseLink) browseLink.click();
    };

    // 3. GSAP Animations
    function triggerHomeAnimations() {
        gsap.fromTo('.hero-card', { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'power2.out' });

        const statValues = document.querySelectorAll('.stat-info h4');
        statValues.forEach(stat => {
            const targetVal = parseFloat(stat.innerText.replace(/,/g, ''));
            gsap.fromTo(stat, { innerText: 0 }, {
                innerText: targetVal, duration: 1.5, snap: { innerText: 1 }, ease: "power2.out",
                onUpdate: function () {
                    stat.innerText = Math.round(this.targets()[0].innerText).toLocaleString();
                }
            });
        });

        gsap.fromTo('.stat-card', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'back.out(1.5)', delay: 0.2 });
        gsap.fromTo('.booking-card', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.1 });
    }

    // ==========================================
    // Fetch Dashboard Stats & Recent Activity
    // ==========================================
    function fetchDashboardStats() {
        fetch(`../backend/api/get_dashboard_stats.php?user_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    // Update Stats
                    document.getElementById('statTotalBookings').textContent = data.total_bookings;
                    document.getElementById('statActiveRentals').textContent = data.active_bookings;
                    document.getElementById('statCompletedBookings').textContent = data.completed_bookings;

                    // Re-trigger number counter animation for stats
                    const statValues = document.querySelectorAll('.stat-info h4');
                    statValues.forEach(stat => {
                        const targetVal = parseFloat(stat.innerText.replace(/,/g, ''));
                        gsap.fromTo(stat, { innerText: 0 }, {
                            innerText: targetVal, duration: 1.5, snap: { innerText: 1 }, ease: "power2.out",
                            onUpdate: function () {
                                stat.innerText = Math.round(this.targets()[0].innerText).toLocaleString();
                            }
                        });
                    });

                    // Update Recent Activity
                    const container = document.getElementById('recentActivityContainer');
                    if (!data.recent_bookings || data.recent_bookings.length === 0) {
                        container.innerHTML = '<p class="text-white-50 mt-3">No recent activity found.</p>';
                    } else {
                        container.innerHTML = data.recent_bookings.map(b => {
                            const iconClass = b.brand.toLowerCase() === 'ford' ? 'fa-truck-pickup text-warning' : (b.brand.toLowerCase() === 'tesla' ? 'fa-car-side text-success' : 'fa-car text-info');
                            let statusClass = 'bg-secondary';
                            if (b.status === 'completed') statusClass = 'bg-success';
                            if (b.status === 'active' || b.status === 'confirmed') statusClass = 'bg-primary';
                            if (b.status === 'cancelled') statusClass = 'bg-danger';

                            const startLabel = b.start_datetime ? b.start_datetime.split(' ')[0] : '';
                            const endLabel = b.end_datetime ? b.end_datetime.split(' ')[0] : '';

                            return `
                            <div class="booking-card">
                                <div class="booking-car-info">
                                    <div class="booking-car-icon ${iconClass}">
                                        <i class="fas ${iconClass.split(' ')[0]}"></i>
                                    </div>
                                    <div class="booking-details">
                                        <h5>${b.brand} ${b.car_name}</h5>
                                        <p>Booking ID: #B${b.id}</p>
                                    </div>
                                </div>
                                <div class="booking-date">
                                    <p><strong>${startLabel} to ${endLabel}</strong></p>
                                    <span class="badge ${statusClass} bg-opacity-75">${b.status.toUpperCase()}</span>
                                </div>
                            </div>
                            `;
                        }).join('');
                        gsap.fromTo('.booking-card', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.1 });
                    }
                }
            })
            .catch(err => console.error('Error fetching dashboard stats:', err));
    }


    // Browse Cars
    const carGrid = document.getElementById('sectionBrowse');

    function fetchAvailableCars() {
        carGrid.innerHTML = '<div class="text-white text-center w-100 py-5"><i class="fas fa-spinner fa-spin fa-2x"></i></div>';

        fetch('../backend/api/get_cars.php')
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    renderCars(data.cars);
                } else {
                    carGrid.innerHTML = `<p class="text-danger text-center w-100">Failed to fetch cars: ${data.message}</p>`;
                }
            })
            .catch(err => {
                console.error('Error fetching cars:', err);
                carGrid.innerHTML = '<p class="text-danger text-center w-100">Error loading cars.</p>';
            });
    }

    function renderCars(cars) {
        carGrid.innerHTML = '';
        if (cars.length === 0) {
            carGrid.innerHTML = '<p class="text-white text-center w-100 py-4"><i class="fas fa-car-slash fa-2x mb-3 d-block text-white-50"></i>No cars available at the moment.</p>';
            return;
        }

        cars.forEach(car => {
            const card = document.createElement('div');
            card.className = 'car-card';

            const imageHtml = (car.image && car.image.trim() !== '')
                ? `<img src="${car.image}" alt="${car.brand} ${car.car_name}" style="width:100%;height:100%;object-fit:cover;border-radius:15px 15px 0 0;">`
                : `<i class="fas fa-car-side" style="font-size:3.5rem;color:rgba(255,255,255,0.3);"></i>`;

            const hourly = car.price_per_hour ? `<span style="font-size:0.78rem;color:rgba(255,255,255,0.45);">₹${parseFloat(car.price_per_hour).toFixed(0)}/hr</span>` : '';

            card.innerHTML = `
                <div class="car-image" style="overflow:hidden;padding:0;">
                    ${imageHtml}
                </div>
                <div class="car-body">
                    <div class="car-title-price">
                        <h3 class="car-title">${car.brand} ${car.car_name}</h3>
                        <span class="car-price">₹${parseFloat(car.price_per_day).toFixed(0)}/d</span>
                    </div>
                    ${hourly ? `<div style="text-align:right;margin-top:-8px;margin-bottom:8px;">${hourly}</div>` : ''}
                    <p class="car-desc">Experience the premium comfort of the ${car.brand} ${car.car_name}.</p>
                    <button class="btn btn-auth w-100 open-booking-modal" data-id="${car.id}">
                        Book Now <i class="fas fa-arrow-right ms-2"></i>
                    </button>
                </div>
            `;
            carGrid.appendChild(card);
        });

        document.querySelectorAll('.open-booking-modal').forEach(btn => {
            btn.addEventListener('click', () => openBookingModal(btn.getAttribute('data-id')));
        });

        gsap.fromTo('.car-card', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' });
    }

    // Modal instances
    const enhancedBookingModal = document.getElementById('enhancedBookingModal')
        ? new bootstrap.Modal(document.getElementById('enhancedBookingModal')) : null;
    const dummyPaymentModal = document.getElementById('paymentModal')
        ? new bootstrap.Modal(document.getElementById('paymentModal')) : null;
    const successConfModal = document.getElementById('successModal')
        ? new bootstrap.Modal(document.getElementById('successModal')) : null;

    // Booking Flow Elements
    const bookCarIdInput = document.getElementById('bookCarId');
    const modalBrandName = document.getElementById('modalBrandName');
    const modalCarModel = document.getElementById('modalCarModel');
    const dailyRateDisplay = document.getElementById('dailyRateDisplay');
    const modalCarImageBg = document.getElementById('modalCarImageBg');
    const startDatetime = document.getElementById('startDatetime');
    const endDatetime = document.getElementById('endDatetime');
    const durationCalcDisplay = document.getElementById('durationCalcDisplay');
    const totalPriceDisplay = document.getElementById('totalPriceDisplay');
    const proceedToPaymentBtn = document.getElementById('proceedToPaymentBtn');
    const payAmountDisplay = document.getElementById('payAmountDisplay');
    const payNowBtn = document.getElementById('payNowBtn');
    const paymentProcessingLoader = document.getElementById('paymentProcessingLoader');
    const closePaymentModalBtn = document.getElementById('closePaymentModal');

    let currentCar = null;
    let currentTotal = 0;

    function openBookingModal(id) {
        startDatetime.value = '';
        endDatetime.value = '';
        durationCalcDisplay.textContent = '0 days';
        totalPriceDisplay.textContent = '0';
        proceedToPaymentBtn.disabled = true;
        modalBrandName.textContent = 'Loading...';
        modalCarModel.textContent = '';

        if (enhancedBookingModal) enhancedBookingModal.show();

        fetch(`../backend/api/get_car_details.php?car_id=${id}`)
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    currentCar = data.car;
                    bookCarIdInput.value = currentCar.id;
                    modalBrandName.textContent = currentCar.brand;
                    modalCarModel.textContent = currentCar.car_name;
                    dailyRateDisplay.textContent = parseFloat(currentCar.price_per_day).toFixed(0);

                    if (currentCar.image && currentCar.image.includes('http')) {
                        modalCarImageBg.style.backgroundImage = `url(${currentCar.image})`;
                    } else {
                        modalCarImageBg.style.backgroundImage = 'none';
                    }
                } else {
                    showDashboardToast(data.message, false);
                    if (enhancedBookingModal) enhancedBookingModal.hide();
                }
            })
            .catch(err => {
                console.error('Error fetching details:', err);
                showDashboardToast('Error loading car details.', false);
                if (enhancedBookingModal) enhancedBookingModal.hide();
            });
    }

    // Daily-only price calculation
    function calculatePrice() {
        if (!currentCar || !startDatetime.value || !endDatetime.value) {
            proceedToPaymentBtn.disabled = true;
            return;
        }

        const start = new Date(startDatetime.value);
        const end = new Date(endDatetime.value);

        if (end <= start) {
            durationCalcDisplay.textContent = 'Invalid dates';
            totalPriceDisplay.textContent = '0';
            proceedToPaymentBtn.disabled = true;
            return;
        }

        const diffHours = (end - start) / (1000 * 60 * 60);
        const diffDays = Math.max(1, Math.ceil(diffHours / 24));
        durationCalcDisplay.textContent = `${diffDays} day(s)`;
        currentTotal = diffDays * parseFloat(currentCar.price_per_day);
        totalPriceDisplay.textContent = currentTotal.toFixed(0);
        proceedToPaymentBtn.disabled = false;
    }

    if (startDatetime) startDatetime.addEventListener('change', calculatePrice);
    if (endDatetime) endDatetime.addEventListener('change', calculatePrice);

    // Proceed to payment
    if (proceedToPaymentBtn) {
        proceedToPaymentBtn.addEventListener('click', () => {
            gsap.to(proceedToPaymentBtn, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
            payAmountDisplay.textContent = currentTotal.toFixed(0);
            if (enhancedBookingModal) enhancedBookingModal.hide();
            setTimeout(() => { if (dummyPaymentModal) dummyPaymentModal.show(); }, 400);
        });
    }

    if (closePaymentModalBtn) {
        closePaymentModalBtn.addEventListener('click', () => {
            if (dummyPaymentModal) dummyPaymentModal.hide();
        });
    }

    // Dummy payment processing
    if (payNowBtn) {
        payNowBtn.addEventListener('click', () => {

            // Detect selected payment method by which radio is checked
            const radios = document.querySelectorAll('input[name="paymentMethod"]');
            let selectedMethod = 'card';
            radios.forEach((r, i) => { if (r.checked && i === 1) selectedMethod = 'upi'; });

            paymentProcessingLoader.classList.remove('d-none');

            // Simulate 2-second processing
            setTimeout(() => {
                const generatedTxn = 'TXN_' + Math.floor(Math.random() * 1000000000);

                fetch('../backend/api/create_booking.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: userId,
                        car_id: currentCar.id,
                        start_datetime: startDatetime.value,
                        end_datetime: endDatetime.value,
                        total_price: currentTotal.toFixed(2),
                        transaction_id: generatedTxn,
                        payment_method: selectedMethod
                    })
                })
                    .then(res => res.json())
                    .then(data => {
                        paymentProcessingLoader.classList.add('d-none');
                        if (dummyPaymentModal) dummyPaymentModal.hide();

                        if (data.status === 'success') {
                            document.getElementById('receiptTxnId').textContent = generatedTxn;
                            // Refresh car grid so booked car disappears
                            fetchAvailableCars();
                            fetchDashboardStats();
                            setTimeout(() => {
                                if (successConfModal) successConfModal.show();
                                gsap.fromTo('#successIconCheck',
                                    { scale: 0, rotation: -180 },
                                    { scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }
                                );
                            }, 400);
                        } else {
                            // Show exact backend message (e.g. 'Car is currently unavailable')
                            showDashboardToast(data.message || 'Booking failed.', false);
                        }
                    })
                    .catch(err => {
                        console.error('Error:', err);
                        paymentProcessingLoader.classList.add('d-none');
                        if (dummyPaymentModal) dummyPaymentModal.hide();
                        showDashboardToast('A network error occurred during payment.', false);
                    });

            }, 2000);
        });
    }

    const finishBtn = document.getElementById('finishBookingBtn');
    if (finishBtn) {
        finishBtn.addEventListener('click', () => {
            if (successConfModal) successConfModal.hide();
        });
    }

    // Download Receipt as PDF
    const downloadReceiptBtn = document.getElementById('downloadReceiptBtn');
    if (downloadReceiptBtn) {
        downloadReceiptBtn.addEventListener('click', () => {
            const txnId = document.getElementById('receiptTxnId').textContent;
            const carName = (currentCar ? `${currentCar.brand} ${currentCar.car_name}` : 'N/A');
            const startDT = startDatetime ? startDatetime.value.replace('T', ' ') : 'N/A';
            const endDT = endDatetime ? endDatetime.value.replace('T', ' ') : 'N/A';
            const totalAmt = currentTotal ? `₹${currentTotal.toFixed(2)}` : 'N/A';
            const printDate = new Date().toLocaleString('en-IN');

            const receiptHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Booking Receipt - ${txnId}</title>
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: Arial, sans-serif; background: #f5f5f5; color: #333; padding: 30px; }
        .receipt { background: #fff; max-width: 500px; margin: 0 auto; border-radius: 12px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .header { text-align: center; border-bottom: 2px dashed #e0e0e0; padding-bottom: 20px; margin-bottom: 25px; }
        .header h1 { font-size: 1.6rem; color: #4361ee; }
        .header p { color: #888; font-size: 0.9rem; margin-top: 5px; }
        .check-icon { font-size: 3rem; color: #28a745; margin-bottom: 10px; }
        .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
        .row:last-child { border-bottom: none; }
        .label { color: #888; font-size: 0.9rem; }
        .value { font-weight: 600; font-size: 0.95rem; text-align: right; }
        .txn { background: #f0f4ff; border-radius: 8px; padding: 12px 16px; margin: 20px 0; }
        .txn .label { font-size: 0.8rem; margin-bottom: 4px; }
        .txn .value { color: #4361ee; font-size: 1rem; font-family: monospace; }
        .total-row { background: #f9f9f9; border-radius: 8px; padding: 14px 16px; display: flex; justify-content: space-between; }
        .total-row .label { font-size: 1rem; font-weight: 600; }
        .total-row .value { font-size: 1.2rem; font-weight: 700; color: #4361ee; }
        .footer { text-align: center; margin-top: 25px; color: #aaa; font-size: 0.8rem; border-top: 1px solid #eee; padding-top: 15px; }
        @media print { body { background: white; padding: 0; } .receipt { box-shadow: none; } }
    </style>
</head>
<body>
<div class="receipt">
    <div class="header">
        <div class="check-icon">✓</div>
        <h1>AutoRent</h1>
        <p>Booking Receipt</p>
        <p>${printDate}</p>
    </div>
    <div class="row"><span class="label">Car</span><span class="value">${carName}</span></div>
    <div class="row"><span class="label">Pick-up</span><span class="value">${startDT}</span></div>
    <div class="row"><span class="label">Return</span><span class="value">${endDT}</span></div>
    <div class="row"><span class="label">Payment Status</span><span class="value" style="color:#28a745;">✓ Paid</span></div>
    <div class="txn">
        <div class="label">Transaction ID</div>
        <div class="value">${txnId}</div>
    </div>
    <div class="total-row">
        <span class="label">Total Amount</span>
        <span class="value">${totalAmt}</span>
    </div>
    <div class="footer">Thank you for choosing AutoRent!<br>This is a computer-generated receipt.</div>
</div>
<script>window.onload = function() { window.print(); }<\/script>
</body>
</html>`;

            const w = window.open('', '_blank');
            w.document.write(receiptHTML);
            w.document.close();
        });
    }

    // Toast Helper
    function showDashboardToast(message, isSuccess = true) {
        const toastEl = document.getElementById('dashboardToast');
        if (!toastEl) return;
        document.getElementById('toastMessage').textContent = message;
        toastEl.classList.toggle('bg-danger', !isSuccess);
        toastEl.classList.toggle('bg-success', isSuccess);
        const toast = new bootstrap.Toast(toastEl);
        toast.show();
    }

    // Hook up fetch to the navigation click
    const originalTriggerBrowseAnimations = window.triggerBrowseAnimations || function () { };
    window.triggerBrowseAnimations = function () {
        fetchAvailableCars();
    };

    // Run initial home animations and fetch data on page load
    fetchDashboardStats();
    triggerHomeAnimations();

    // 4. Logout Ripple Effect & Functionality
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
});
