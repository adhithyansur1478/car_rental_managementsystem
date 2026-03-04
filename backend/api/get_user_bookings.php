<?php
// backend/api/get_user_bookings.php

header('Content-Type: application/json');
require_once '../config/db.php';

$user_id = $_GET['user_id'] ?? null;

if (!$user_id) {
    echo json_encode(['status' => 'error', 'message' => 'User ID is required.']);
    exit;
}

try {
    $stmt = $conn->prepare("
        SELECT 
            b.id AS booking_id,
            b.car_id,
            b.rental_type,
            b.start_datetime,
            b.end_datetime,
            b.total_price,
            b.payment_status,
            b.status AS booking_status,
            b.transaction_id,
            b.created_at,
            c.car_name,
            c.brand,
            c.image,
            c.price_per_day
        FROM bookings b
        JOIN cars c ON b.car_id = c.id
        WHERE b.user_id = :user_id
        ORDER BY b.created_at DESC
    ");
    $stmt->execute(['user_id' => $user_id]);
    $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'bookings' => $bookings
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch bookings: ' . $e->getMessage()
    ]);
}
?>