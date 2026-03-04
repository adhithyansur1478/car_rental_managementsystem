<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);
$username = trim($data['username'] ?? '');
$password = trim($data['password'] ?? '');

if (!$username || !$password) {
    echo json_encode(['status' => 'error', 'message' => 'Username and password are required.']);
    exit;
}

try {
    // Ensure admins table exists with default admin
    $conn->exec("CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // Insert default admin if not exists
    $check = $conn->prepare("SELECT COUNT(*) FROM admins WHERE username = 'admin1'");
    $check->execute();
    if ($check->fetchColumn() == 0) {
        $conn->exec("INSERT INTO admins (username, password) VALUES ('admin1', '123456')");
    }

    $stmt = $conn->prepare("SELECT * FROM admins WHERE username = :username LIMIT 1");
    $stmt->execute(['username' => $username]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$admin) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid credentials.']);
        exit;
    }

    // Support plain text or hashed password
    $valid = ($password === $admin['password']) || password_verify($password, $admin['password']);

    if ($valid) {
        echo json_encode([
            'status' => 'success',
            'message' => 'Login successful.',
            'admin_id' => $admin['id'],
            'username' => $admin['username'],
            'token' => base64_encode($admin['username'] . ':' . time())
        ]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid credentials.']);
    }
} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>