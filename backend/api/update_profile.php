<?php
header('Content-Type: application/json');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$user_id = $data['user_id'] ?? null;
$name = trim($data['name'] ?? '');
$phone = trim($data['phone'] ?? '');

if (!$user_id || !$name) {
    echo json_encode(['status' => 'error', 'message' => 'User ID and name are required']);
    exit;
}

try {
    $stmt = $conn->prepare("UPDATE users SET name = :name, phone = :phone WHERE id = :id");
    $stmt->execute(['name' => $name, 'phone' => $phone, 'id' => $user_id]);
    echo json_encode(['status' => 'success', 'message' => 'Profile updated successfully']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>