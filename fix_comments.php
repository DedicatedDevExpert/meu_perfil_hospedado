<?php
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "blog";
$port = 3316;

$conn = new mysqli($host, $user, $pass, $dbname, $port);
if ($conn->connect_error) {
    die("Erro na conexão: " . $conn->connect_error);
}

// Adiciona coluna IP se não existir
$sql = "ALTER TABLE comments ADD COLUMN ip varchar(45) NOT NULL DEFAULT '0.0.0.0'";
if ($conn->query($sql) === TRUE) {
    echo "Coluna IP adicionada com sucesso!";
} else {
    echo "Erro: " . $conn->error;
}

$conn->close();
?>