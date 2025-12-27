<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include("db.php");

$postId = trim($_GET['postId'] ?? '');

if ($postId === '') {
    echo json_encode([]);
    exit;
}

$stmt = $conn->prepare("SELECT id, post_id, name, email, text, created_at FROM comments WHERE post_id = ? ORDER BY created_at DESC");
$stmt->bind_param("s", $postId);
$stmt->execute();
$result = $stmt->get_result();

$comments = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $comments[] = $row;
    }
}

echo json_encode($comments);

$conn->close();

?>