<?php
header("Content-Type: application/json; charset=utf-8");

$configs = [
    ["host" => "127.0.0.1", "user" => "mar16553_blogs", "pass" => "KmG2yc10*", "db" => "mar16553_blogs"],
    ["host" => "localhost", "user" => "mar16553_blogs", "pass" => "KmG2yc10*", "db" => "mar16553_blogs"],
    ["host" => "127.0.0.1", "user" => "mar16553_blogs", "pass" => "KmG2yc10*", "db" => "blog"],
    ["host" => "localhost", "user" => "mar16553_blogs", "pass" => "KmG2yc10*", "db" => "blog"],
];

$results = [];

foreach ($configs as $config) {
    $key = "{$config['host']}|{$config['user']}|{$config['db']}";

    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @new mysqli($config['host'], $config['user'], $config['pass'], $config['db'], 3306);

    if ($conn->connect_error) {
        $results[$key] = [
            "status" => "FALHA",
            "error" => $conn->connect_error,
            "host" => $config['host'],
            "db" => $config['db']
        ];
    } else {
        // Tentar listar tabelas
        $tables = [];
        if ($result = $conn->query("SHOW TABLES")) {
            while ($row = $result->fetch_row()) {
                $tables[] = $row[0];
            }
        }

        $results[$key] = [
            "status" => "OK",
            "host" => $config['host'],
            "db" => $config['db'],
            "tables" => $tables
        ];
        $conn->close();
    }
}

echo json_encode($results, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
