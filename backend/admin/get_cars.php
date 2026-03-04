<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
require_once '../config/db.php';

try {
    $stmt = $conn->query("SELECT id, car_name, brand, price_per_day, price_per_hour, image, availability FROM cars ORDER BY id DESC");
    echo json_encode(['status' => 'success', 'cars' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>