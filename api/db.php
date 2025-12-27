<?php

// Configurações de conexão - Hostgator
$host = "127.0.0.1";
$user = "mar16553_meu_blog";
$pass = "KmG2yc10*";
$dbname = "mar16553_blogs";
$port = 3306;

// Habilita exceções para erros do MySQLi
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    // Tenta conectar ao banco de dados
    $conn = new mysqli($host, $user, $pass, $dbname, $port);

    // Define o charset para suportar caracteres especiais
    $conn->set_charset("utf8mb4");
} catch (mysqli_sql_exception $e) {
    // Em caso de erro, retorna resposta JSON com status 500
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'error' => 'Erro na conexão com o banco de dados',
        'details' => $e->getMessage(),
        'code' => $e->getCode()
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
