<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit(0);

require_once('db.php');

try {
    $res = $conn->query("SHOW TABLES");
    $tables = [];
    while ($row = $res->fetch_row()) {
        $tables[] = $row[0];
    }
    echo json_encode([
        'success' => true,
        'host' => isset($host) ? $host : null,
        'db' => isset($dbname) ? $dbname : null,
        'tables' => $tables
    ], JSON_UNESCAPED_UNICODE);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'code' => $e->getCode()
    ], JSON_UNESCAPED_UNICODE);
}
