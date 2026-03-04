<?php
// backend/api/get_payment_history.php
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
            b.id                                                    AS booking_id,
            b.rental_type,
            DATE_FORMAT(b.start_datetime, '%Y-%m-%d %H:%i:%s')     AS start_datetime,
            DATE_FORMAT(b.end_datetime,   '%Y-%m-%d %H:%i:%s')     AS end_datetime,
            DATE_FORMAT(b.created_at,     '%Y-%m-%d %H:%i:%s')     AS created_at,
            b.total_price,
            b.transaction_id,
            b.payment_status,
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
    $payments = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'payments' => $payments
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to fetch payment history: ' . $e->getMessage()
    ]);
}
?>