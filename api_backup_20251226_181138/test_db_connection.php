<?php
include "db.php";

if ($conn->connect_error) {
    echo "Erro de Conexão no Teste: " . $conn->connect_error;
} else {
    echo "Conexão com o banco de dados 'blog' estabelecida com sucesso!
";
    // Try a simple query to ensure table access
    $result = $conn->query("SELECT 1 FROM comments LIMIT 1");
    if ($result) {
        echo "Acesso à tabela 'comments' verificado.
";
    } else {
        echo "Erro ao acessar a tabela 'comments': " . $conn->error . "
";
    }
    
    $result = $conn->query("SELECT 1 FROM likes LIMIT 1");
    if ($result) {
        echo "Acesso à tabela 'likes' verificado.
";
    } else {
        echo "Erro ao acessar a tabela 'likes': " . $conn->error . "
";
    }

    $conn->close();
}
?>