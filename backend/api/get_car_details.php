<?php
// backend/api/get_car_details.php

header('Content-Type: application/json');
require_once '../config/db.php';

$car_id = $_GET['car_id'] ?? null;

if (!$car_id) {
    echo json_encode(['status' => 'error', 'message' => 'Car ID is required.']);
    exit;
}

try {
    $stmt = $conn->prepare("SELECT id, car_name, brand, price_per_day, price_per_hour, image FROM cars WHERE id = :car_id LIMIT 1");
    $stmt->execute(['car_id' => $car_id]);
    $car = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($car) {
        echo json_encode([
            'status' => 'success',
            'car' => $car
        ]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Car not found.']);
    }

} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch car details: ' . $e->getMessage()
    ]);
}
?>