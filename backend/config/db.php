<?php
// backend/config/db.php

$host = 'localhost';
$db_name = 'car_rental_system';
$username = 'root';
$password = '';

try {
    $conn = new PDO("mysql:host={$host};dbname={$db_name}", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    // Connection successful
} catch(PDOException $e) {
    echo "Connection error: " . $e->getMessage();
}
?>
