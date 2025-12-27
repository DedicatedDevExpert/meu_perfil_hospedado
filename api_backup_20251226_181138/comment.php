<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include("db.php");

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$text = trim($_POST['text'] ?? '');
$postId = trim($_POST['postId'] ?? '');
$userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

if ($name === '' || $text === '' || $postId === '') {
    http_response_code(400);
    echo json_encode(["error" => "Nome, comentário e postId são obrigatórios"]);
    exit;
}

// Verifica se o IP já comentou neste post
$checkComment = $conn->prepare("SELECT id FROM comments WHERE post_id = ? AND ip = ?");
$checkComment->bind_param("ss", $postId, $userIp);
$checkComment->execute();
if ($checkComment->get_result()->num_rows > 0) {
    http_response_code(400);
    echo json_encode(["error" => "Você já comentou neste post. Apenas um comentário por pessoa é permitido."]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO comments (post_id, name, email, text, ip) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $postId, $name, $email, $text, $userIp);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(["error" => "Erro ao salvar comentário: " . $stmt->error]);
    exit;
}

$newId = $stmt->insert_id;
$stmt->close();

// Busca o comentário recém-criado para retornar os dados completos
$selectStmt = $conn->prepare("SELECT id, post_id, name, email, text, created_at FROM comments WHERE id = ?");
$selectStmt->bind_param("i", $newId);
$selectStmt->execute();
$result = $selectStmt->get_result();
$newComment = $result->fetch_assoc();

http_response_code(201);
echo json_encode($newComment);

$conn->close();
?>