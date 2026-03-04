<?php
header('Content-Type: application/json');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$user_id = $data['user_id'] ?? null;
$current_password = $data['current_password'] ?? '';
$new_password = $data['new_password'] ?? '';

if (!$user_id || !$current_password || !$new_password) {
    echo json_encode(['status' => 'error', 'message' => 'All fields are required']);
    exit;
}

try {
    // Fetch stored password
    $stmt = $conn->prepare("SELECT password FROM users WHERE id = :id");
    $stmt->execute(['id' => $user_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['status' => 'error', 'message' => 'User not found']);
        exit;
    }

    // Verify current password (supports both plain and hashed)
    $valid = password_verify($current_password, $user['password'])
        || $current_password === $user['password'];

    if (!$valid) {
        echo json_encode(['status' => 'error', 'message' => 'Current password is incorrect']);
        exit;
    }

    $hashed = password_hash($new_password, PASSWORD_BCRYPT);
    $upd = $conn->prepare("UPDATE users SET password = :pwd WHERE id = :id");
    $upd->execute(['pwd' => $hashed, 'id' => $user_id]);

    echo json_encode(['status' => 'success', 'message' => 'Password changed successfully']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>