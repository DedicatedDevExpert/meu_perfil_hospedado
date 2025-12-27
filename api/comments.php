<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once("db.php");

try {
    $postId = trim($_GET['postId'] ?? '');

    if (empty($postId)) {
        throw new Exception("postId é obrigatório", 400);
    }

    // Verifica se a coluna `status` existe na tabela comments
    $hasStatus = false;
    $colRes = $conn->query("SHOW COLUMNS FROM `comments` LIKE 'status'");
    if ($colRes && $colRes->num_rows > 0) {
        $hasStatus = true;
    }

    // Monta a query dinamicamente dependendo da existência da coluna status
    $sql = "SELECT
            `id`,
            `post_id`,
            `name`,
            CASE
                WHEN `email` IS NOT NULL AND `email` != ''
                THEN CONCAT(
                    SUBSTRING(`email`, 1, 2),
                    '***',
                    SUBSTRING_INDEX(`email`, '@', -1)
                )
                ELSE NULL
            END as email,
            `text`,
            DATE_FORMAT(`created_at`, '%d/%m/%Y %H:%i') as created_at,
            DATE_FORMAT(`created_at`, '%Y-%m-%dT%H:%i:%s') as created_at_iso
        FROM `comments`
        WHERE `post_id` = ?";

    if ($hasStatus) {
        $sql .= "\n        AND (`status` = 'approved' OR `status` IS NULL)";
    }

    $sql .= "\n        ORDER BY `created_at` DESC";

    $stmt = $conn->prepare($sql);
    if ($stmt === false) {
        throw new Exception('Erro no prepare SQL: ' . $conn->error, 500);
    }

    $stmt->bind_param("s", $postId);
    $stmt->execute();
    $result = $stmt->get_result();

    $comments = [];
    while ($row = $result->fetch_assoc()) {
        $comments[] = $row;
    }

    echo json_encode($comments);
} catch (Throwable $e) {
    // Retornar detalhes para depuração (remover em produção)
    http_response_code($e->getCode() >= 400 && $e->getCode() < 600 ? $e->getCode() : 500);
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage(),
        "type" => get_class($e),
        "code" => $e->getCode()
    ]);
}
