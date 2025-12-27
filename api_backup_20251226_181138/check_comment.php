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
    echo json_encode(["alreadyCommented" => false]);
    exit;
}

$userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

// Verifica se o IP já comentou neste post
$checkComment = $conn->prepare("SELECT id FROM comments WHERE post_id = ? AND ip = ?");
$checkComment->bind_param("ss", $postId, $userIp);
$checkComment->execute();
$alreadyCommented = $checkComment->get_result()->num_rows > 0;

echo json_encode(["alreadyCommented" => $alreadyCommented]);

$conn->close();
?>