<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
require_once '../config/db.php';

try {
    $totalUsers = $conn->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $totalCars = $conn->query("SELECT COUNT(*) FROM cars")->fetchColumn();
    $totalBookings = $conn->query("SELECT COUNT(*) FROM bookings")->fetchColumn();
    $totalRevenue = $conn->query("SELECT COALESCE(SUM(total_price),0) FROM bookings WHERE payment_status='paid'")->fetchColumn();

    // Bookings per month (last 6 months)
    $monthlyBookings = $conn->query("
        SELECT DATE_FORMAT(created_at,'%b %Y') AS month,
               MONTH(created_at) AS m, YEAR(created_at) AS y,
               COUNT(*) AS count
        FROM bookings
        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY y, m
        ORDER BY y ASC, m ASC
    ")->fetchAll(PDO::FETCH_ASSOC);

    // Revenue per month (last 6 months)
    $monthlyRevenue = $conn->query("
        SELECT DATE_FORMAT(created_at,'%b %Y') AS month,
               MONTH(created_at) AS m, YEAR(created_at) AS y,
               COALESCE(SUM(total_price),0) AS revenue
        FROM bookings
        WHERE payment_status='paid' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY y, m
        ORDER BY y ASC, m ASC
    ")->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'status' => 'success',
        'total_users' => (int) $totalUsers,
        'total_cars' => (int) $totalCars,
        'total_bookings' => (int) $totalBookings,
        'total_revenue' => (float) $totalRevenue,
        'monthly_bookings' => $monthlyBookings,
        'monthly_revenue' => $monthlyRevenue,
    ]);
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>