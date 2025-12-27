<?php
include("db.php");

// Adiciona coluna IP na tabela comments se não existir
$alterQueries = [
    "ALTER TABLE comments ADD COLUMN ip varchar(45) NOT NULL DEFAULT '0.0.0.0' AFTER text",
];

foreach ($alterQueries as $query) {
    try {
        if ($conn->query($query) === TRUE) {
            echo "Alteração executada com sucesso: " . substr($query, 0, 50) . "...<br>";
        }
    } catch (Exception $e) {
        echo "Erro ou coluna já existe: " . $e->getMessage() . "<br>";
    }
}

echo "<br>Atualização concluída!<br>";
echo "<a href='setup.php'>Executar setup completo</a>";

$conn->close();
?>