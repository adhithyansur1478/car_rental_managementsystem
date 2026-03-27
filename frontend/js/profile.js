/* frontend/js/profile.js */

// Global User State
let currentUser = null;
let currentUserId = null;

document.addEventListener('DOMContentLoaded', () => {
    // Protect Page & Get User
    const userStr = localStorage.getItem("user");
    if (!userStr) {
        window.location.href = "login.html";
        return;
    }
    currentUser = JSON.parse(userStr);
    currentUserId = currentUser.id;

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

    loadProfile();
});

// ===========================
// Load Profile
// ===========================
function loadProfile() {
    fetch(`../backend/api/get_profile.php?user_id=${currentUserId}`)
        .then(r => r.json())
        .then(data => {
            if (data.status === 'success') {
                const u = data.user;
                // Avatar card
                document.getElementById('avatarName').textContent = u.name || '—';
                document.getElementById('avatarEmail').textContent = u.email || '—';
                document.getElementById('memberSince').textContent = formatDate(u.created_at);

                // Initials in avatar circle
                const initials = (u.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
                document.getElementById('avatarCircle').innerHTML = `<span style="font-size:1.8rem;font-weight:700;color:#fff;">${initials}</span>`;

                // Fields
                document.getElementById('nameView').textContent = u.name || '—';
                document.getElementById('emailView').textContent = u.email || '—';
                document.getElementById('phoneView').textContent = u.phone || '—';

                // Pre-fill inputs
                document.getElementById('nameInput').value = u.name || '';
                document.getElementById('phoneInput').value = u.phone || '';
                document.getElementById('emailInputDisplay').textContent = u.email || '';

                gsap.fromTo('.profile-avatar-card,.profile-details-card',
                    { opacity: 0, y: 20 },
                    { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power2.out' }
                );
            } else {
                showToast('Failed to load profile', 'error');
            }
        })
        .catch(() => showToast('Network error loading profile', 'error'));
}

// ===========================
// Edit Toggle
// ===========================
function toggleEdit() {
    const isEditing = !document.getElementById('nameInput').classList.contains('d-none');
    if (isEditing) { cancelEdit(); } else { startEdit(); }
}

function startEdit() {
    // Show inputs
    ['nameView', 'emailView', 'phoneView'].forEach(id => document.getElementById(id).classList.add('d-none'));
    ['nameInput', 'phoneInput'].forEach(id => document.getElementById(id).classList.remove('d-none'));
    document.getElementById('emailReadonly').classList.remove('d-none');

    document.getElementById('saveActions').classList.remove('d-none');
    document.getElementById('editBadge').classList.remove('d-none');
    document.getElementById('editToggleBtn').innerHTML = '<i class="fas fa-times me-2"></i>Cancel Edit';

    gsap.fromTo(['#nameInput', '#phoneInput'],
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.3, stagger: 0.07 }
    );

    document.getElementById('nameInput').focus();
}

function cancelEdit() {
    ['nameView', 'emailView', 'phoneView'].forEach(id => document.getElementById(id).classList.remove('d-none'));
    ['nameInput', 'phoneInput'].forEach(id => document.getElementById(id).classList.add('d-none'));
    document.getElementById('emailReadonly').classList.add('d-none');

    document.getElementById('saveActions').classList.add('d-none');
    document.getElementById('editBadge').classList.add('d-none');
    document.getElementById('editToggleBtn').innerHTML = '<i class="fas fa-pen me-2"></i>Edit Profile';
}

// ===========================
// Save Profile
// ===========================
function saveProfile() {
    const name = document.getElementById('nameInput').value.trim();
    const phone = document.getElementById('phoneInput').value.trim();

    if (!name) { showToast('Name cannot be empty', 'error'); return; }

    fetch('../backend/api/update_profile.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: currentUserId, name, phone })
    })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'success') {
                // Update displayed values
                document.getElementById('nameView').textContent = name;
                document.getElementById('phoneView').textContent = phone || '—';
                document.getElementById('avatarName').textContent = name;

                // Update initials
                const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
                document.getElementById('avatarCircle').innerHTML = `<span style="font-size:1.8rem;font-weight:700;color:#fff;">${initials}</span>`;

                cancelEdit();
                showToast('Profile updated successfully', 'success');
            } else {
                showToast(data.message || 'Update failed', 'error');
            }
        })
        .catch(() => showToast('Network error', 'error'));
}

// ===========================
// Change Password
// ===========================
function changePassword() {
    const currentPwd = document.getElementById('currentPwd').value.trim();
    const newPwd = document.getElementById('newPwd').value.trim();
    const confirmPwd = document.getElementById('confirmPwd').value.trim();

    if (!currentPwd || !newPwd || !confirmPwd) {
        showToast('All password fields are required', 'error'); return;
    }
    if (newPwd !== confirmPwd) {
        showToast('New password and confirm password do not match', 'error'); return;
    }
    if (newPwd.length < 6) {
        showToast('New password must be at least 6 characters', 'error'); return;
    }

    fetch('../backend/api/change_password.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: currentUserId, current_password: currentPwd, new_password: newPwd })
    })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'success') {
                document.getElementById('currentPwd').value = '';
                document.getElementById('newPwd').value = '';
                document.getElementById('confirmPwd').value = '';
                showToast('Password changed successfully', 'success');
            } else {
                showToast(data.message || 'Password change failed', 'error');
            }
        })
        .catch(() => showToast('Network error', 'error'));
}

// ===========================
// Password Visibility Toggle
// ===========================
function togglePwd(inputId, icon) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// ===========================
// Toast
// ===========================
function showToast(msg, type = 'success') {
    const box = document.getElementById('toastBox');
    box.textContent = (type === 'success' ? '✅ ' : '❌ ') + msg;
    box.className = `profile-toast ${type}`;
    box.classList.remove('d-none');
    gsap.fromTo(box, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.4, ease: 'back.out' });
    setTimeout(() => {
        gsap.to(box, { opacity: 0, x: 40, duration: 0.3, onComplete: () => box.classList.add('d-none') });
    }, 3500);
}

// ===========================
// Helpers
// ===========================
function formatDate(dt) {
    if (!dt) return '—';
    const datePart = String(dt).trim().split(' ')[0];
    const [yr, mo, dy] = datePart.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${parseInt(dy, 10)} ${months[parseInt(mo, 10) - 1] || mo} ${yr}`;
}
