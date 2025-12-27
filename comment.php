<?php
header("Content-Type: application/json; charset=utf-8");
include("db.php");

// Decodifica o corpo da requisição se for JSON, senão usa _POST
$input = json_decode(file_get_contents('php://input'), true);
if (json_last_error() !== JSON_ERROR_NONE) {
    $input = $_POST;
}

$postId = trim($input['postId'] ?? '');
$name = trim($input['name'] ?? '');
$email = trim($input['email'] ?? '');
$text = trim($input['text'] ?? '');

if (empty($postId) || empty($name) || empty($text)) {
    http_response_code(400);
    echo json_encode(['error' => 'Todos os campos obrigatórios devem ser preenchidos: postId, nome e texto.']);
    exit;
}

// Insere o novo comentário no banco
$stmt = $conn->prepare("INSERT INTO comments (post_id, name, email, text) VALUES (?, ?, ?, ?)");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(['error' => 'Erro ao preparar a query: ' . $conn->error]);
    exit;
}

$stmt->bind_param("ssss", $postId, $name, $email, $text);
$success = $stmt->execute();

if ($success) {
    $newComment = [
        'id' => $conn->insert_id,
        'post_id' => $postId,
        'name' => $name,
        'email' => $email,
        'text' => $text,
        'created_at' => date('Y-m-d H:i:s')
    ];
    http_response_code(201);
    echo json_encode($newComment);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Erro ao salvar o comentário: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
