<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$car_name = trim($data['car_name'] ?? '');
$brand = trim($data['brand'] ?? '');
$price_per_day = trim($data['price_per_day'] ?? '');
$price_per_hour = trim($data['price_per_hour'] ?? '');
$image = trim($data['image'] ?? '');

if (!$car_name || !$brand || !$price_per_day) {
    echo json_encode(['status' => 'error', 'message' => 'Car name, brand, and daily price are required.']);
    exit;
}

try {
    $stmt = $conn->prepare("INSERT INTO cars (car_name, brand, price_per_day, price_per_hour, image, availability) VALUES (:cn,:b,:pd,:ph,:img,1)");
    $stmt->execute(['cn' => $car_name, 'b' => $brand, 'pd' => $price_per_day, 'ph' => $price_per_hour, 'img' => $image]);
    echo json_encode(['status' => 'success', 'message' => 'Car added successfully.', 'id' => $conn->lastInsertId()]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>