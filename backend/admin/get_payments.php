<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
require_once '../config/db.php';

try {
    $stmt = $conn->query("
        SELECT b.id AS booking_id, b.total_price, b.payment_status,
               b.transaction_id, b.created_at AS payment_date,
               u.name AS user_name, u.email AS user_email,
               c.car_name, c.brand
        FROM bookings b
        JOIN users u ON b.user_id = u.id
        JOIN cars   c ON b.car_id = c.id
        ORDER BY b.created_at DESC
    ");
    echo json_encode(['status' => 'success', 'payments' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>