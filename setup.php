<?php
include("db.php");

$queries = [
    // Tabela de posts
    "CREATE TABLE IF NOT EXISTS `posts` (
        `id` varchar(255) NOT NULL,
        `title` varchar(255) NOT NULL,
        PRIMARY KEY (`id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;",

    // Inserir posts iniciais (evita duplicação com INSERT IGNORE)
    "INSERT IGNORE INTO `posts` (`id`, `title`) VALUES
    ('blog-post-1', '5 livros indispensáveis para 2025'),
    ('livros-recomendados', 'Livros Recomendados'),
    ('reviews-ferramentas', 'Reviews de Ferramentas'),
    ('outros-produtividade', 'Produtividade e Carreira'),
    ('noticias-tendencias', 'Notícias e Tendências'),
    ('novidades-front-end-2025', 'Novidades do Front-end 2025'),
    ('livros-5-indispensaveis', '5 livros indispensáveis para 2025'),
    ('pensando-em-arquitetura', 'Pensando em arquitetura'),
    ('performance-web-2025', 'Guia prático de Performance Web 2025'),
    ('produtividade-sem-complicacao', 'Produtividade sem complicação'),
    ('review-ferramenta-x', 'Review: Ferramenta X para Devs');",

    // Tabela de likes
    "CREATE TABLE IF NOT EXISTS `likes` (
        `post_id` varchar(255) NOT NULL,
        `count` int(11) NOT NULL DEFAULT 0,
        PRIMARY KEY (`post_id`),
        CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;",

    // Tabela de likes_ip
    "CREATE TABLE IF NOT EXISTS `likes_ip` (
        `id` int(11) NOT NULL AUTO_INCREMENT,
        `post_id` varchar(255) NOT NULL,
        `ip` varchar(45) NOT NULL,
        `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
        PRIMARY KEY (`id`),
        UNIQUE KEY `post_id_ip` (`post_id`,`ip`),
        CONSTRAINT `likes_ip_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;",

    // Tabela de comentários
    "CREATE TABLE IF NOT EXISTS `comments` (
        `id` int(11) NOT NULL AUTO_INCREMENT,
        `post_id` varchar(255) NOT NULL,
        `name` varchar(255) NOT NULL,
        `email` varchar(255) DEFAULT NULL,
        `text` text NOT NULL,
        `ip` varchar(45) NOT NULL,
        `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
        PRIMARY KEY (`id`),
        KEY `post_id` (`post_id`),
        CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;"
];

// Executa cada query separadamente
foreach ($queries as $query) {
    if ($conn->query($query) === TRUE) {
        echo "Query executada com sucesso.<br>";
    } else {
        echo "Erro: " . $conn->error . "<br>";
    }
}

$conn->close();
