// frontend/admin/js/cars.js
requireAdminAuth();
setAdminUser();

let editMode = false;

/* ===== Load Cars ===== */
function loadCars() {
    fetch('../../backend/admin/get_cars.php')
        .then(r => r.json())
        .then(d => {
            if (d.status !== 'success') { showAdminToast('Failed to load cars', 'error'); return; }
            document.getElementById('carCount').textContent = `(${d.cars.length} total)`;
            const tbody = document.getElementById('carsTableBody');
            if (!d.cars.length) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:36px;color:rgba(255,255,255,0.3);">No cars found.</td></tr>';
                return;
            }
            tbody.innerHTML = d.cars.map(c => `
                <tr>
                    <td>
                        ${c.image && c.image.trim()
                    ? `<img src="${c.image}" class="car-thumb" onerror="this.outerHTML='<div class=\\'car-thumb-placeholder\\'><i class=\\'fas fa-car\\'></i></div>'">`
                    : `<div class="car-thumb-placeholder"><i class="fas fa-car"></i></div>`}
                    </td>
                    <td style="font-weight:600;">${c.car_name}</td>
                    <td style="color:rgba(255,255,255,0.6);">${c.brand}</td>
                    <td>₹${parseFloat(c.price_per_day).toFixed(0)}</td>
                    <td>₹${c.price_per_hour ? parseFloat(c.price_per_hour).toFixed(0) : '—'}</td>
                    <td>
                        <span class="badge-status ${c.availability == 1 ? 'badge-completed' : 'badge-cancelled'}">
                            ${c.availability == 1 ? 'Available' : 'Unavailable'}
                        </span>
                    </td>
                    <td>
                        <div style="display:flex;gap:6px;">
                            <button class="btn-admin btn-warning" onclick="openEditModal(${c.id},'${esc(c.car_name)}','${esc(c.brand)}',${c.price_per_day},${c.price_per_hour || 0},'${esc(c.image || '')}',${c.availability})">
                                <i class="fas fa-pen"></i>
                            </button>
                            <button class="btn-admin btn-danger" onclick="openDeleteModal(${c.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `).join('');
        })
        .catch(() => showAdminToast('Network error', 'error'));
}
loadCars();

function esc(s) { return String(s || '').replace(/'/g, "\\'"); }

/* ===== Image preview ===== */
function previewCarImage(input) {
    const file = input.files[0];
    if (!file) return;

    // Show preview
    const reader = new FileReader();
    reader.onload = e => {
        document.getElementById('imagePreviewImg').src = e.target.result;
        document.getElementById('imagePreviewBox').style.display = 'block';
        document.getElementById('imagePickerLabel').style.display = 'none';
    };
    reader.readAsDataURL(file);
    // Clear stored path (will be set after upload)
    document.getElementById('carImage').value = '';
}

function clearCarImage() {
    document.getElementById('carImageFile').value = '';
    document.getElementById('carImage').value = '';
    document.getElementById('imagePreviewImg').src = '';
    document.getElementById('imagePreviewBox').style.display = 'none';
    document.getElementById('imagePickerLabel').style.display = 'flex';
}

/* ===== Modals ===== */
function resetModal() {
    document.getElementById('carName').value = '';
    document.getElementById('carBrand').value = '';
    document.getElementById('carPriceDay').value = '';
    document.getElementById('carPriceHour').value = '';
    clearCarImage();
    document.getElementById('availabilityGroup').style.display = 'none';
}

function openAddModal() {
    editMode = false;
    document.getElementById('carModalTitle').innerHTML = '<i class="fas fa-plus" style="color:#4361ee;margin-right:8px;"></i>Add New Car';
    document.getElementById('carId').value = '';
    resetModal();
    document.getElementById('carModalSubmit').textContent = 'Add Car';
    document.getElementById('carModal').classList.add('show');
}

function openEditModal(id, name, brand, pd, ph, img, avail) {
    editMode = true;
    document.getElementById('carModalTitle').innerHTML = '<i class="fas fa-pen" style="color:#ffc107;margin-right:8px;"></i>Edit Car';
    resetModal();
    document.getElementById('carId').value = id;
    document.getElementById('carName').value = name;
    document.getElementById('carBrand').value = brand;
    document.getElementById('carPriceDay').value = pd;
    document.getElementById('carPriceHour').value = ph;
    document.getElementById('carAvailability').value = avail;
    document.getElementById('availabilityGroup').style.display = 'block';

    // If existing image, show it in preview
    if (img && img.trim()) {
        document.getElementById('carImage').value = img;
        document.getElementById('imagePreviewImg').src = img;
        document.getElementById('imagePreviewBox').style.display = 'block';
        document.getElementById('imagePickerLabel').style.display = 'none';
    }

    document.getElementById('carModalSubmit').textContent = 'Save Changes';
    document.getElementById('carModal').classList.add('show');
}

function closeCarModal() {
    document.getElementById('carModal').classList.remove('show');
}

/* ===== Submit (with upload if new file selected) ===== */
async function submitCarForm() {
    const name = document.getElementById('carName').value.trim();
    const brand = document.getElementById('carBrand').value.trim();
    const pd = document.getElementById('carPriceDay').value.trim();
    const ph = document.getElementById('carPriceHour').value.trim();
    const fileInput = document.getElementById('carImageFile');

    if (!name || !brand || !pd) { showAdminToast('Name, brand and daily price are required', 'error'); return; }

    const btn = document.getElementById('carModalSubmit');
    btn.disabled = true;
    btn.textContent = 'Uploading...';

    let imagePath = document.getElementById('carImage').value;

    // If a new file is selected, upload it first
    if (fileInput.files && fileInput.files[0]) {
        try {
            const formData = new FormData();
            formData.append('car_image', fileInput.files[0]);

            const uploadRes = await fetch('../../backend/admin/upload_car_image.php', {
                method: 'POST',
                body: formData
            });
            const uploadData = await uploadRes.json();

            if (uploadData.status !== 'success') {
                showAdminToast(uploadData.message || 'Image upload failed', 'error');
                btn.disabled = false;
                btn.textContent = editMode ? 'Save Changes' : 'Add Car';
                return;
            }
            imagePath = uploadData.path;
        } catch (e) {
            showAdminToast('Network error during upload', 'error');
            btn.disabled = false;
            btn.textContent = editMode ? 'Save Changes' : 'Add Car';
            return;
        }
    }

    btn.textContent = 'Saving...';

    const url = editMode ? '../../backend/admin/update_car.php' : '../../backend/admin/add_car.php';
    const body = editMode
        ? { id: document.getElementById('carId').value, car_name: name, brand, price_per_day: pd, price_per_hour: ph, image: imagePath, availability: document.getElementById('carAvailability').value }
        : { car_name: name, brand, price_per_day: pd, price_per_hour: ph, image: imagePath };

    fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(r => r.json())
        .then(d => {
            btn.disabled = false;
            btn.textContent = editMode ? 'Save Changes' : 'Add Car';
            if (d.status === 'success') {
                showAdminToast(d.message, 'success');
                closeCarModal();
                loadCars();
            } else {
                showAdminToast(d.message || 'Error', 'error');
            }
        })
        .catch(() => {
            btn.disabled = false;
            btn.textContent = editMode ? 'Save Changes' : 'Add Car';
            showAdminToast('Network error', 'error');
        });
}

/* ===== Delete ===== */
function openDeleteModal(id) {
    document.getElementById('deleteCarId').value = id;
    document.getElementById('deleteModal').classList.add('show');
}

function confirmDelete() {
    const id = document.getElementById('deleteCarId').value;
    fetch('../../backend/admin/delete_car.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
        .then(r => r.json())
        .then(d => {
            document.getElementById('deleteModal').classList.remove('show');
            if (d.status === 'success') { showAdminToast('Car deleted.', 'success'); loadCars(); }
            else showAdminToast(d.message, 'error');
        })
        .catch(() => showAdminToast('Network error', 'error'));
}
