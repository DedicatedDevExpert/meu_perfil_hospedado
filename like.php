<?php
header("Content-Type: application/json; charset=utf-8");
include("db.php");

$postId = trim($_POST['postId'] ?? '');
if ($postId === '') {
    echo json_encode(["error" => "postId obrigatório"]);
    exit;
}

$userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$cookieName = "liked_" . $postId;

// Se já existe cookie
if (isset($_COOKIE[$cookieName])) {
    echo json_encode(["error" => "Você já curtiu este post."]);
    exit;
}

// Verifica pelo IP
$check = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
$check->bind_param("ss", $postId, $userIp);
$check->execute();
$exists = $check->get_result()->num_rows > 0;

if ($exists) {
    echo json_encode(["error" => "Você já curtiu este post."]);
    exit;
}

// Atualiza contador corretamente
$up = $conn->prepare("INSERT INTO likes (post_id, count) VALUES (?, ?) 
                      ON DUPLICATE KEY UPDATE count = count + 1");
$countInit = 1;
$up->bind_param("si", $postId, $countInit);
$up->execute();

// Registra IP
$reg = $conn->prepare("INSERT INTO likes_ip (post_id, ip) VALUES (?, ?)");
$reg->bind_param("ss", $postId, $userIp);
$reg->execute();

// Define cookie
setcookie($cookieName, "true", time() + (30 * 24 * 60 * 60), "/");

// Retorna contagem atualizada
$get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
$get->bind_param("s", $postId);
$get->execute();
$countRes = $get->get_result()->fetch_assoc();

echo json_encode(["count" => (int)$countRes['count']]);
