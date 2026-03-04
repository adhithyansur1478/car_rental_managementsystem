<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, PUT');
header('Access-Control-Allow-Headers: Content-Type');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$id = $data['id'] ?? null;
$car_name = trim($data['car_name'] ?? '');
$brand = trim($data['brand'] ?? '');
$price_per_day = trim($data['price_per_day'] ?? '');
$price_per_hour = trim($data['price_per_hour'] ?? '');
$image = trim($data['image'] ?? '');
$availability = isset($data['availability']) ? (int) $data['availability'] : 1;

if (!$id || !$car_name || !$brand || !$price_per_day) {
    echo json_encode(['status' => 'error', 'message' => 'Missing required fields.']);
    exit;
}

try {
    $stmt = $conn->prepare("UPDATE cars SET car_name=:cn, brand=:b, price_per_day=:pd, price_per_hour=:ph, image=:img, availability=:av WHERE id=:id");
    $stmt->execute(['cn' => $car_name, 'b' => $brand, 'pd' => $price_per_day, 'ph' => $price_per_hour, 'img' => $image, 'av' => $availability, 'id' => $id]);
    echo json_encode(['status' => 'success', 'message' => 'Car updated successfully.']);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>