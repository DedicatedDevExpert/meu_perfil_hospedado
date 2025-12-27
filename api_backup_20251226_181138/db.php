<?php
$host = "localhost";
$user = "mar16553_blogs";
$pass = "KmG2yc10*";
$dbname = "mar16553_blogs";
$port = 3306;

$conn = new mysqli($host, $user, $pass, $dbname, $port);
if ($conn->connect_error) {
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(["error" => "Erro na conexão: " . $conn->connect_error]);
    exit;
}
$conn->set_charset("utf8mb4");
?>