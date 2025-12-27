<?php
$host = "127.0.0.1";
$user = "mar16553_meu_blog";
$pass = "KmG2yc10*";
$dbname = "mar16553_blogs";
$port = 3306;

$conn = new mysqli($host, $user, $pass, $dbname, $port);
if ($conn->connect_error) {
    die("Erro na conexão: " . $conn->connect_error);
}
$conn->set_charset("utf8mb4");
