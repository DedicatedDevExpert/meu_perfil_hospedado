<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include("db.php");

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $postId = trim($_GET['postId'] ?? '');
    if ($postId === '') {
        echo json_encode(["count" => 0, "error" => "postId obrigatório para GET"]);
        exit;
    }

    $userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    
    // Verifica se já curtiu
    $checkLiked = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
    $checkLiked->bind_param("ss", $postId, $userIp);
    $checkLiked->execute();
    $alreadyLiked = $checkLiked->get_result()->num_rows > 0;

    // Pega a contagem total
    $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
    $get->bind_param("s", $postId);
    $get->execute();
    $result = $get->get_result();
    $data = $result->fetch_assoc();

    echo json_encode([
        "count" => $data ? (int)$data['count'] : 0,
        "alreadyLiked" => $alreadyLiked
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $postId = trim($_POST['postId'] ?? '');
    if ($postId === '') {
        echo json_encode(["error" => "postId obrigatório"]);
        exit;
    }

    $userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    
    // Verifica se já curtiu
    $checkLiked = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
    $checkLiked->bind_param("ss", $postId, $userIp);
    $checkLiked->execute();
    if ($checkLiked->get_result()->num_rows > 0) {
        $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
        $get->bind_param("s", $postId);
        $get->execute();
        $countRes = $get->get_result()->fetch_assoc();
        echo json_encode([
            "count" => (int)($countRes['count'] ?? 0), 
            "message" => "Você já curtiu este post.",
            "alreadyLiked" => true
        ]);
        exit;
    }
    
    // Registra o IP que curtiu
    $insertIp = $conn->prepare("INSERT INTO likes_ip (post_id, ip) VALUES (?, ?)");
    $insertIp->bind_param("ss", $postId, $userIp);
    $insertIp->execute();
    
    // Insere ou atualiza o contador de likes
    $stmt = $conn->prepare("INSERT INTO likes (post_id, count) VALUES (?, 1) ON DUPLICATE KEY UPDATE count = count + 1");
    $stmt->bind_param("s", $postId);
    if (!$stmt->execute()) {
        http_response_code(500);
        echo json_encode(["error" => "Erro ao registrar like: " . $stmt->error]);
        exit;
    }

    // Retorna a nova contagem
    $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
    $get->bind_param("s", $postId);
    $get->execute();
    $countRes = $get->get_result()->fetch_assoc();
    
    echo json_encode([
        "count" => (int)($countRes['count'] ?? 1),
        "alreadyLiked" => true
    ]);
    exit;
}

echo json_encode(["error" => "Método não permitido"]);
?>