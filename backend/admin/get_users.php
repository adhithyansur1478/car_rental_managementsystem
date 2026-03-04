<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
require_once '../config/db.php';

try {
    $search = '%' . ($_GET['search'] ?? '') . '%';
    $stmt = $conn->prepare("
        SELECT id, name, email, phone, created_at
        FROM users
        WHERE name LIKE :s OR email LIKE :s
        ORDER BY created_at DESC
    ");
    $stmt->execute(['s' => $search]);
    echo json_encode(['status' => 'success', 'users' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>