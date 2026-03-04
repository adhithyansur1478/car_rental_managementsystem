<?php
// backend/api/cancel_booking.php

header('Content-Type: application/json');
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$booking_id = $data['booking_id'] ?? null;

if (!$booking_id) {
    echo json_encode(['status' => 'error', 'message' => 'Booking ID is required.']);
    exit;
}

try {
    // Verify the booking exists and is not already cancelled/completed
    $check = $conn->prepare("SELECT id, status, start_datetime FROM bookings WHERE id = :id");
    $check->execute(['id' => $booking_id]);
    $booking = $check->fetch(PDO::FETCH_ASSOC);

    if (!$booking) {
        echo json_encode(['status' => 'error', 'message' => 'Booking not found.']);
        exit;
    }

    if ($booking['status'] !== 'active' && $booking['status'] !== 'confirmed') {
        echo json_encode(['status' => 'error', 'message' => 'Only active bookings can be cancelled.']);
        exit;
    }

    // Check 4-hour rule
    $startTime = new DateTime($booking['start_datetime']);
    $now = new DateTime();
    $diffSeconds = $startTime->getTimestamp() - $now->getTimestamp();
    $diffHours = $diffSeconds / 3600;

    if ($diffHours < 4) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Booking cannot be cancelled within 4 hours of the start time.'
        ]);
        exit;
    }

    // Cancel the booking
    $update = $conn->prepare("UPDATE bookings SET status = 'cancelled' WHERE id = :id");
    $update->execute(['id' => $booking_id]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Your booking has been cancelled successfully. Refund will be credited to your account shortly.'
    ]);

} catch (PDOException $e) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Cancellation failed: ' . $e->getMessage()
    ]);
}
?>