<?php
// backend/admin/upload_car_image.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request.']);
    exit;
}

if (!isset($_FILES['car_image']) || $_FILES['car_image']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['status' => 'error', 'message' => 'No file uploaded or upload error.']);
    exit;
}

$file = $_FILES['car_image'];
$allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
$maxSize = 5 * 1024 * 1024; // 5 MB

// Validate mime type
if (!in_array($file['type'], $allowed)) {
    echo json_encode(['status' => 'error', 'message' => 'Only JPG, PNG, WEBP, GIF images are allowed.']);
    exit;
}

// Validate size
if ($file['size'] > $maxSize) {
    echo json_encode(['status' => 'error', 'message' => 'Image must be under 5MB.']);
    exit;
}

// Build save directory (relative to project root on disk)
$uploadDir = __DIR__ . '/../../frontend/uploads/cars/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Unique filename
$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = 'car_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . strtolower($ext);
$savePath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $savePath)) {
    echo json_encode(['status' => 'error', 'message' => 'Failed to save file.']);
    exit;
}

// Return the web-accessible path
$webPath = '/car-rental-system/frontend/uploads/cars/' . $filename;
echo json_encode(['status' => 'success', 'path' => $webPath, 'filename' => $filename]);
?>