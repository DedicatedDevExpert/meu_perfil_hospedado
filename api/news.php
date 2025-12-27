<?php
// api/news.php - Proxy PHP para NewsAPI (compatível com HostGator)
// Suporta dois modos: mode=top (top-headlines) e mode=search (everything)
// Parâmetros aceitos (via GET):
//  - mode: 'top' | 'search'
//  - q, pageSize, language, sortBy, country, category, domains
//  - Observação: domains é suportado apenas em 'everything'

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *'); // ajuste conforme necessário

// 1) Configuração da API Key (server-side, não expõe no front-end)
// Em produção, prefira usar variáveis de ambiente, mas para hospedagem simples podemos definir aqui.
$NEWSAPI_KEY = 'bbc49f6f51ce49ed93a9287498f9f5af';

$mode = isset($_GET['mode']) ? strtolower(trim($_GET['mode'])) : 'top';
$pageSize = isset($_GET['pageSize']) ? intval($_GET['pageSize']) : 10;
if ($pageSize <= 0 || $pageSize > 100) { $pageSize = 10; }

$baseUrl = 'https://newsapi.org/v2/';
$endpoint = '';
$params = [ 'apiKey' => $NEWSAPI_KEY, 'pageSize' => $pageSize ];

if ($mode === 'search') {
    $endpoint = 'everything';
    // Campos suportados
    if (isset($_GET['q'])) { $params['q'] = $_GET['q']; }
    $params['language'] = isset($_GET['language']) ? $_GET['language'] : 'pt';
    $params['sortBy']   = isset($_GET['sortBy']) ? $_GET['sortBy'] : 'publishedAt';
    if (!empty($_GET['domains'])) { $params['domains'] = $_GET['domains']; }
} else {
    // default: top-headlines
    $endpoint = 'top-headlines';
    if (!empty($_GET['country'])) { $params['country'] = $_GET['country']; }
    if (!empty($_GET['category'])) { $params['category'] = $_GET['category']; }
    if (!empty($_GET['q'])) { $params['q'] = $_GET['q']; }
}

// Monta URL com query string
$query = http_build_query($params);
$url = $baseUrl . $endpoint . '?' . $query;

// cURL request
$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 15);
curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Accept: application/json'
]);

$response = curl_exec($ch);
$httpcode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
$error = curl_error($ch);
curl_close($ch);

if ($response === false) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Falha ao consultar NewsAPI via proxy PHP',
        'detail' => $error,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Garante que retornamos JSON válido ao cliente
if (strpos(strtolower((string)$contentType), 'application/json') === false) {
    http_response_code(502);
    echo json_encode([
        'status' => 'error',
        'message' => 'Resposta não-JSON recebida da NewsAPI',
        'detail' => [
            'http_code' => $httpcode,
            'content_type' => $contentType,
            'snippet' => substr($response, 0, 200)
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code($httpcode);
echo $response;
