<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once("db.php");

try {
    // Validação dos dados de entrada
    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $text = trim($_POST['text'] ?? '');
    $postId = trim($_POST['postId'] ?? '');
    $userIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

    // Validações
    if (empty($name) || empty($text) || empty($postId)) {
        throw new Exception("Nome, comentário e postId são obrigatórios", 400);
    }

    if (strlen($name) > 100) {
        throw new Exception("O nome deve ter no máximo 100 caracteres", 400);
    }

    if (!empty($email) && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception("E-mail inválido", 400);
    }

    if (strlen($email) > 100) {
        throw new Exception("O e-mail deve ter no máximo 100 caracteres", 400);
    }

    if (strlen($text) > 1000) {
        throw new Exception("O comentário deve ter no máximo 1000 caracteres", 400);
    }

    // Inicia transação para garantir consistência
    $conn->begin_transaction();

    try {
        // Verifica se o IP já comentou neste post
        $checkComment = $conn->prepare("SELECT id, created_at FROM comments WHERE post_id = ? AND ip = ?");
        $checkComment->bind_param("ss", $postId, $userIp);
        $checkComment->execute();

        if ($checkComment->get_result()->num_rows > 0) {
            throw new Exception("Você já comentou neste post. Apenas um comentário por pessoa é permitido.", 400);
        }

        // Insere o novo comentário
        $stmt = $conn->prepare("INSERT INTO comments (post_id, name, email, text, ip) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("sssss", $postId, $name, $email, $text, $userIp);

        if (!$stmt->execute()) {
            throw new Exception("Erro ao salvar comentário: " . $stmt->error, 500);
        }

        $newId = $stmt->insert_id;
        $stmt->close();

        // Busca o comentário recém-criado para retornar os dados completos
        $selectStmt = $conn->prepare("
            SELECT id, post_id, name, 
                   CASE 
                       WHEN email IS NOT NULL AND email != '' 
                       THEN CONCAT(SUBSTRING(email, 1, 2), '***', SUBSTRING_INDEX(email, '@', -1))
                       ELSE NULL 
                   END as email,
                   text, 
                      DATE_FORMAT(created_at, '%d/%m/%Y %H:%i') as created_at,
                      DATE_FORMAT(created_at, '%Y-%m-%dT%H:%i:%s') as created_at_iso 
            FROM comments 
            WHERE id = ?
        ");
        $selectStmt->bind_param("i", $newId);
        $selectStmt->execute();
        $result = $selectStmt->get_result();
        $newComment = $result->fetch_assoc();

        if (!$newComment) {
            throw new Exception("Erro ao recuperar o comentário salvo", 500);
        }

        $conn->commit();

        http_response_code(201);
        echo json_encode($newComment);
    } catch (Exception $e) {
        $conn->rollback();
        throw $e;
    }
} catch (Exception $e) {
    http_response_code($e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage(),
        "code" => $e->getCode()
    ]);
}
