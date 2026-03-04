<?php
// backend/api/create_booking.php
header('Content-Type: application/json');
require_once '../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$user_id = $data['user_id'] ?? null;
$car_id = $data['car_id'] ?? null;
$start_datetime = $data['start_datetime'] ?? null;
$end_datetime = $data['end_datetime'] ?? null;
$total_price = $data['total_price'] ?? null;
$transaction_id = $data['transaction_id'] ?? null;
$payment_method = $data['payment_method'] ?? 'card';

if (!$user_id || !$car_id || !$start_datetime || !$end_datetime || !$total_price || !$transaction_id) {
    echo json_encode(['status' => 'error', 'message' => 'Missing required fields for booking.']);
    exit;
}

try {
    // ── 1. Check car availability before booking ──────────────────────────────
    $checkStmt = $conn->prepare("SELECT availability FROM cars WHERE id = :car_id LIMIT 1");
    $checkStmt->execute(['car_id' => $car_id]);
    $car = $checkStmt->fetch(PDO::FETCH_ASSOC);

    if (!$car) {
        echo json_encode(['status' => 'error', 'message' => 'Car not found.']);
        exit;
    }

    if ((int) $car['availability'] === 0) {
        echo json_encode(['status' => 'error', 'message' => 'Car is currently unavailable. It may have been booked by another user.']);
        exit;
    }

    // ── 2. Insert booking record ───────────────────────────────────────────────
    $stmtBook = $conn->prepare("
        INSERT INTO bookings (user_id, car_id, rental_type, start_datetime, end_datetime, total_price, payment_status, status, transaction_id)
        VALUES (:user_id, :car_id, 'daily', :start_datetime, :end_datetime, :total_price, 'paid', 'confirmed', :transaction_id)
    ");
    $stmtBook->execute([
        'user_id' => $user_id,
        'car_id' => $car_id,
        'start_datetime' => $start_datetime,
        'end_datetime' => $end_datetime,
        'total_price' => $total_price,
        'transaction_id' => $transaction_id
    ]);

    $booking_id = $conn->lastInsertId();

    // ── 3. Mark car as UNAVAILABLE ─────────────────────────────────────────────
    $conn->prepare("UPDATE cars SET availability = 0 WHERE id = :car_id")
        ->execute(['car_id' => $car_id]);

    // ── 4. Insert payment record ───────────────────────────────────────────────
    try {
        $stmtPay = $conn->prepare("
            INSERT INTO payments (booking_id, user_id, amount, payment_method, transaction_id, status)
            VALUES (:booking_id, :user_id, :amount, :payment_method, :transaction_id, 'success')
        ");
        $stmtPay->execute([
            'booking_id' => $booking_id,
            'user_id' => $user_id,
            'amount' => $total_price,
            'payment_method' => $payment_method,
            'transaction_id' => $transaction_id
        ]);
    } catch (PDOException $e) {
        // payments table may not exist — non-critical, booking already saved
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Booking created successfully.',
        'booking_id' => $booking_id
    ]);

} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Booking failed: ' . $e->getMessage()]);
}
?>