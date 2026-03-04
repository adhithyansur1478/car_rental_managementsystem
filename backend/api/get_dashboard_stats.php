<?php
// backend/api/get_dashboard_stats.php
header('Content-Type: application/json');
require_once '../config/db.php';

$user_id = $_GET['user_id'] ?? 1;

try {
    // Total bookings for this user
    $s1 = $conn->prepare("SELECT COUNT(*) AS total FROM bookings WHERE user_id = :uid");
    $s1->execute(['uid' => $user_id]);
    $totalBookings = (int) $s1->fetch(PDO::FETCH_ASSOC)['total'];

    // Active bookings (status = active OR confirmed)
    $s2 = $conn->prepare("SELECT COUNT(*) AS active FROM bookings WHERE user_id = :uid AND status IN ('active','confirmed')");
    $s2->execute(['uid' => $user_id]);
    $activeBookings = (int) $s2->fetch(PDO::FETCH_ASSOC)['active'];

    // Completed bookings
    $s3 = $conn->prepare("SELECT COUNT(*) AS completed FROM bookings WHERE user_id = :uid AND status = 'completed'");
    $s3->execute(['uid' => $user_id]);
    $completedBookings = (int) $s3->fetch(PDO::FETCH_ASSOC)['completed'];

    // Recent 3 bookings with car info
    $s4 = $conn->prepare("
        SELECT b.id, b.status, b.start_datetime, b.end_datetime,
               c.car_name, c.brand, c.image
        FROM bookings b
        JOIN cars c ON b.car_id = c.id
        WHERE b.user_id = :uid
        ORDER BY b.created_at DESC
        LIMIT 3
    ");
    $s4->execute(['uid' => $user_id]);
    $recentBookings = $s4->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'total_bookings' => $totalBookings,
        'active_bookings' => $activeBookings,
        'completed_bookings' => $completedBookings,
        'recent_bookings' => $recentBookings
    ]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>