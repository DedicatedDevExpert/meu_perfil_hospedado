<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once("db.php");

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Obter a contagem de likes e verificar se o usuário atual já curtiu
        $postId = trim($_GET['postId'] ?? '');
        if (empty($postId)) {
            throw new Exception("postId é obrigatório", 400);
        }

        $userIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

        // Verifica se o usuário já curtiu este post
        $checkLiked = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
        $checkLiked->bind_param("ss", $postId, $userIp);
        $checkLiked->execute();
        $alreadyLiked = $checkLiked->get_result()->num_rows > 0;

        // Obtém a contagem total de likes
        $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
        $get->bind_param("s", $postId);
        $get->execute();
        $result = $get->get_result();
        $data = $result->fetch_assoc();

        echo json_encode([
            "count" => $data ? (int)$data['count'] : 0,
            "alreadyLiked" => $alreadyLiked
        ]);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Processar um novo like
        $postId = trim($_POST['postId'] ?? '');
        if (empty($postId)) {
            throw new Exception("postId é obrigatório", 400);
        }

        $userIp = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

        // Inicia transação para garantir consistência
        $conn->begin_transaction();

        try {
            // Verifica se o usuário já curtiu este post
            $check = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
            $check->bind_param("ss", $postId, $userIp);
            $check->execute();

            if ($check->get_result()->num_rows > 0) {
                // Se já curtiu, retorna a contagem atual sem adicionar novo like
                $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
                $get->bind_param("s", $postId);
                $get->execute();
                $countRes = $get->get_result()->fetch_assoc();

                echo json_encode([
                    "success" => false,
                    "count" => (int)($countRes['count'] ?? 0),
                    "message" => "Você já curtiu este post.",
                    "alreadyLiked" => true
                ]);
                exit;
            }

            // Adiciona um novo like
            $stmt = $conn->prepare("INSERT INTO likes (post_id, count) VALUES (?, 1) 
                                  ON DUPLICATE KEY UPDATE count = count + 1");
            $stmt->bind_param("s", $postId);
            $stmt->execute();

            // Registra o IP que curtiu para evitar duplicações
            $stmtIp = $conn->prepare("INSERT INTO likes_ip (post_id, ip) VALUES (?, ?)");
            $stmtIp->bind_param("ss", $postId, $userIp);
            $stmtIp->execute();

            // Obtém a nova contagem de likes
            $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
            $get->bind_param("s", $postId);
            $get->execute();
            $result = $get->get_result();
            $data = $result->fetch_assoc();

            // Confirma as alterações no banco de dados
            $conn->commit();

            echo json_encode([
                "count" => (int)$data['count'],
                "message" => "Like registrado com sucesso!"
            ]);
        } catch (Exception $e) {
            // Em caso de erro, desfaz as alterações
            $conn->rollback();
            throw $e;
        }
    } else {
        // Método não suportado
        throw new Exception("Método não permitido", 405);
    }
} catch (Exception $e) {
    // Tratamento de erros
    http_response_code($e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage(),
        "code" => $e->getCode()
    ]);
}
