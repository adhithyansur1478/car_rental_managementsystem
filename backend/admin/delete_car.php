<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;

if (!$id) {
    echo json_encode(['status' => 'error', 'message' => 'Car ID is required.']);
    exit;
}

try {
    $stmt = $conn->prepare("DELETE FROM cars WHERE id = :id");
    $stmt->execute(['id' => $id]);
    echo json_encode(['status' => 'success', 'message' => 'Car deleted successfully.']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>