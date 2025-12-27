<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=utf-8");

require_once('db.php');

$tests = [];

// Teste 1: Conexão
try {
    $conn->ping();
    $tests[] = ["test" => "Conexão DB", "status" => "OK"];
} catch (Exception $e) {
    $tests[] = ["test" => "Conexão DB", "status" => "FALHA", "error" => $e->getMessage()];
}

// Teste 2: Verificar tabelas
try {
    $result = $conn->query("SHOW TABLES");
    $tables = [];
    while ($row = $result->fetch_row()) {
        $tables[] = $row[0];
    }
    $tests[] = ["test" => "Tabelas", "status" => "OK", "count" => count($tables), "tables" => $tables];
} catch (Exception $e) {
    $tests[] = ["test" => "Tabelas", "status" => "FALHA", "error" => $e->getMessage()];
}

// Teste 3: Verificar tabela comments
try {
    $result = $conn->query("SELECT COUNT(*) as cnt FROM comments");
    $row = $result->fetch_assoc();
    $tests[] = ["test" => "Tabela comments", "status" => "OK", "count" => (int)$row['cnt']];
} catch (Exception $e) {
    $tests[] = ["test" => "Tabela comments", "status" => "FALHA", "error" => $e->getMessage()];
}

// Teste 4: Verificar tabela likes
try {
    $result = $conn->query("SELECT COUNT(*) as cnt FROM likes");
    $row = $result->fetch_assoc();
    $tests[] = ["test" => "Tabela likes", "status" => "OK", "count" => (int)$row['cnt']];
} catch (Exception $e) {
    $tests[] = ["test" => "Tabela likes", "status" => "FALHA", "error" => $e->getMessage()];
}

// Teste 5: Amostra de comentários
try {
    $stmt = $conn->prepare("SELECT id, post_id, name FROM comments LIMIT 3");
    $stmt->execute();
    $result = $stmt->get_result();
    $samples = [];
    while ($row = $result->fetch_assoc()) {
        $samples[] = $row;
    }
    $tests[] = ["test" => "Amostra comments", "status" => "OK", "samples" => $samples];
} catch (Exception $e) {
    $tests[] = ["test" => "Amostra comments", "status" => "FALHA", "error" => $e->getMessage()];
}

echo json_encode([
    "status" => "diagnostic",
    "host" => getenv('DB_HOST') ?: "127.0.0.1",
    "database" => getenv('DB_NAME') ?: "mar16553_blogs",
    "tests" => $tests
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
