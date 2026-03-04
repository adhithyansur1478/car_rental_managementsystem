<?php
// backend/admin/mark_completed.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$booking_id = $data['booking_id'] ?? null;

if (!$booking_id) {
    echo json_encode(['status' => 'error', 'message' => 'Booking ID is required.']);
    exit;
}

try {
    // ── 1. Get car_id from booking ─────────────────────────────────────────────
    $fetch = $conn->prepare("SELECT car_id FROM bookings WHERE id = :id LIMIT 1");
    $fetch->execute(['id' => $booking_id]);
    $booking = $fetch->fetch(PDO::FETCH_ASSOC);

    if (!$booking) {
        echo json_encode(['status' => 'error', 'message' => 'Booking not found.']);
        exit;
    }

    $car_id = $booking['car_id'];

    // ── 2. Mark booking as completed ──────────────────────────────────────────
    $conn->prepare("UPDATE bookings SET status = 'completed' WHERE id = :id")
        ->execute(['id' => $booking_id]);

    // ── 3. Restore car availability ────────────────────────────────────────────
    $conn->prepare("UPDATE cars SET availability = 1 WHERE id = :car_id")
        ->execute(['car_id' => $car_id]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Booking marked as completed and car is now available again.'
    ]);

} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>