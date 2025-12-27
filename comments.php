<?php
header("Content-Type: application/json; charset=utf-8");
include("db.php");

$postId = trim($_GET['postId'] ?? '');
if ($postId === '') {
    echo json_encode(["error" => "postId obrigatório"]);
    exit;
}

$stmt = $conn->prepare("SELECT name, text, created_at FROM comments WHERE post_id = ? ORDER BY created_at DESC");
$stmt->bind_param("s", $postId);
$stmt->execute();
$result = $stmt->get_result();

$comments = [];
while ($row = $result->fetch_assoc()) {
    $comments[] = $row;
}

echo json_encode($comments);
