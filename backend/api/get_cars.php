<?php
// backend/api/get_cars.php
header('Content-Type: application/json');
require_once '../config/db.php';

try {
    $stmt = $conn->prepare("
        SELECT id, car_name, brand, price_per_day, price_per_hour, image
        FROM cars
        WHERE availability = 1
        ORDER BY id ASC
    ");
    $stmt->execute();
    $cars = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'cars' => $cars
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch cars: ' . $e->getMessage()
    ]);
}
?>