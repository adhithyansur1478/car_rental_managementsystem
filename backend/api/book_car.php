<?php
// backend/api/book_car.php

header('Content-Type: application/json');
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Read JSON input
    $data = json_decode(file_get_contents('php://input'), true);

    $user_id = $data['user_id'] ?? null;
    $car_id = $data['car_id'] ?? null;
    $start_date = $data['start_date'] ?? null;
    $end_date = $data['end_date'] ?? null;

    if (!$user_id || !$car_id || !$start_date || !$end_date) {
        echo json_encode(['status' => 'error', 'message' => 'Missing required fields.']);
        exit;
    }

    try {
        // 1. Get price_per_day
        $stmtCar = $conn->prepare("SELECT price_per_day FROM cars WHERE id = :car_id LIMIT 1");
        $stmtCar->execute(['car_id' => $car_id]);
        $car = $stmtCar->fetch(PDO::FETCH_ASSOC);

        if (!$car) {
            echo json_encode(['status' => 'error', 'message' => 'Car not found.']);
            exit;
        }

        $price_per_day = (float) $car['price_per_day'];

        // 2 & 3. Calculate total days & total price
        $start = new DateTime($start_date);
        $end = new DateTime($end_date);

        if ($end <= $start) {
            echo json_encode(['status' => 'error', 'message' => 'End date must be after start date.']);
            exit;
        }

        $interval = $start->diff($end);
        $total_days = $interval->days;

        // If booked and returned on the same day, count as 1 day, otherwise just days diff
        $total_days = $total_days == 0 ? 1 : $total_days;

        $total_price = $total_days * $price_per_day;

        // 4. Insert booking
        $stmtBook = $conn->prepare("
            INSERT INTO bookings (user_id, car_id, start_date, end_date, total_price, status) 
            VALUES (:user_id, :car_id, :start_date, :end_date, :total_price, 'confirmed')
        ");

        $stmtBook->execute([
            'user_id' => $user_id,
            'car_id' => $car_id,
            'start_date' => $start_date,
            'end_date' => $end_date,
            'total_price' => $total_price
        ]);

        // 5. Return success
        echo json_encode([
            'status' => 'success',
            'message' => 'Car booked successfully.',
            'total_price' => $total_price,
            'total_days' => $total_days
        ]);

    } catch (PDOException $e) {
        echo json_encode(['status' => 'error', 'message' => 'Booking failed: ' . $e->getMessage()]);
    }

} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
}
?>