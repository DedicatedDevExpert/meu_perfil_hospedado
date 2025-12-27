# Sistema de Blog - Implementação de Likes e Comentários com Controle por IP

## 📋 Resumo Executivo

Este documento detalha a implementação completa de um sistema de likes e comentários para o blog, incluindo controle por IP para prevenir spam e múltiplas interações do mesmo usuário.

## 🎯 Objetivos Alcançados

- ✅ Sistema de likes funcional com controle por IP
- ✅ Sistema de comentários com limitação de 1 por IP por artigo
- ✅ Feedback visual adequado para usuários
- ✅ Tratamento robusto de erros
- ✅ Interface responsiva e acessível

## 🗂️ Arquivos Modificados

### 📁 Backend (PHP/MySQL)

#### 1. `api/db.php`
**Antes:**
```php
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
$conn->set_charset("utf8mb4");
```

**Depois:**
```php
<?php
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "blog";
$port = 3316;

$conn = new mysqli($host, $user, $pass, $dbname, $port);
if ($conn->connect_error) {
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(["error" => "Erro na conexão: " . $conn->connect_error]);
    exit;
}
$conn->set_charset("utf8mb4");
?>
```

#### 2. `api/like.php`
**Antes:** Sistema baseado em cookies
**Depois:** Sistema baseado em IP com verificação robusta

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include("db.php");

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $postId = trim($_GET['postId'] ?? '');
    if ($postId === '') {
        echo json_encode(["count" => 0, "error" => "postId obrigatório para GET"]);
        exit;
    }

    $userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    
    // Verifica se já curtiu
    $checkLiked = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
    $checkLiked->bind_param("ss", $postId, $userIp);
    $checkLiked->execute();
    $alreadyLiked = $checkLiked->get_result()->num_rows > 0;

    // Pega a contagem total
    $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
    $get->bind_param("s", $postId);
    $get->execute();
    $result = $get->get_result();
    $data = $result->fetch_assoc();

    echo json_encode([
        "count" => $data ? (int)$data['count'] : 0,
        "alreadyLiked" => $alreadyLiked
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $postId = trim($_POST['postId'] ?? '');
    if ($postId === '') {
        echo json_encode(["error" => "postId obrigatório"]);
        exit;
    }

    $userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    
    // Verifica se já curtiu
    $checkLiked = $conn->prepare("SELECT id FROM likes_ip WHERE post_id = ? AND ip = ?");
    $checkLiked->bind_param("ss", $postId, $userIp);
    $checkLiked->execute();
    if ($checkLiked->get_result()->num_rows > 0) {
        $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
        $get->bind_param("s", $postId);
        $get->execute();
        $countRes = $get->get_result()->fetch_assoc();
        echo json_encode([
            "count" => (int)($countRes['count'] ?? 0), 
            "message" => "Você já curtiu este post.",
            "alreadyLiked" => true
        ]);
        exit;
    }
    
    // Registra o IP que curtiu
    $insertIp = $conn->prepare("INSERT INTO likes_ip (post_id, ip) VALUES (?, ?)");
    $insertIp->bind_param("ss", $postId, $userIp);
    $insertIp->execute();
    
    // Insere ou atualiza o contador de likes
    $stmt = $conn->prepare("INSERT INTO likes (post_id, count) VALUES (?, 1) ON DUPLICATE KEY UPDATE count = count + 1");
    $stmt->bind_param("s", $postId);
    if (!$stmt->execute()) {
        http_response_code(500);
        echo json_encode(["error" => "Erro ao registrar like: " . $stmt->error]);
        exit;
    }

    // Retorna a nova contagem
    $get = $conn->prepare("SELECT count FROM likes WHERE post_id = ?");
    $get->bind_param("s", $postId);
    $get->execute();
    $countRes = $get->get_result()->fetch_assoc();
    
    echo json_encode([
        "count" => (int)($countRes['count'] ?? 1),
        "alreadyLiked" => true
    ]);
    exit;
}

echo json_encode(["error" => "Método não permitido"]);
?>
```

#### 3. `api/comment.php`
**Antes:** Sem controle de IP
**Depois:** Com verificação de IP e mensagens de erro adequadas

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include("db.php");

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$text = trim($_POST['text'] ?? '');
$postId = trim($_POST['postId'] ?? '');
$userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

if ($name === '' || $text === '' || $postId === '') {
    http_response_code(400);
    echo json_encode(["error" => "Nome, comentário e postId são obrigatórios"]);
    exit;
}

// Verifica se o IP já comentou neste post
$checkComment = $conn->prepare("SELECT id FROM comments WHERE post_id = ? AND ip = ?");
$checkComment->bind_param("ss", $postId, $userIp);
$checkComment->execute();
if ($checkComment->get_result()->num_rows > 0) {
    http_response_code(400);
    echo json_encode(["error" => "Você já comentou neste post. Apenas um comentário por pessoa é permitido."]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO comments (post_id, name, email, text, ip) VALUES (?, ?, ?, ?, ?)");
$stmt->bind_param("sssss", $postId, $name, $email, $text, $userIp);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(["error" => "Erro ao salvar comentário: " . $stmt->error]);
    exit;
}

$newId = $stmt->insert_id;
$stmt->close();

// Busca o comentário recém-criado para retornar os dados completos
$selectStmt = $conn->prepare("SELECT id, post_id, name, email, text, created_at FROM comments WHERE id = ?");
$selectStmt->bind_param("i", $newId);
$selectStmt->execute();
$result = $selectStmt->get_result();
$newComment = $result->fetch_assoc();

http_response_code(201);
echo json_encode($newComment);

$conn->close();
?>
```

### 📁 Frontend (JavaScript)

#### `js/blog.js`
**Principais melhorias:**

1. **Sistema de Likes Aprimorado:**
```javascript
// Função para carregar contagem de likes inicial
const loadLikes = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/like.php?postId=${encodeURIComponent(postId)}`);
    if (!res.ok) throw new Error('Falha ao carregar likes.');
    
    const responseText = await res.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error('Resposta não é JSON válido:', responseText);
      throw new Error('Erro no servidor');
    }
    
    likeCountEl.textContent = data.count || 0;
    likeBtn.disabled = false;
    
    if (data.alreadyLiked) {
      likeBtn.classList.add('liked');
      likeBtn.setAttribute('aria-pressed', 'true');
      likeBtn.innerHTML = `
        <svg class="icon" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L4.22 13 12 20.78l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
        <span>Curtir</span>
        <span id="likeCount" aria-live="polite">${data.count}</span>
      `;
    }
  } catch (error) {
    console.error("Erro ao carregar likes:", error);
    likeCountEl.textContent = '0';
  }
};
```

2. **Tratamento de Erro Melhorado:**
```javascript
// Evento de submit do formulário
commentForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const text = textInput.value.trim();

  if (!name || !text) {
    errorBox.textContent = "Nome e comentário são obrigatórios.";
    return;
  }

  try {
    const res = await fetch(`${API_BASE_URL}/comment.php`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ postId, name, email, text }),
    });

    if (!res.ok) {
      const responseText = await res.text();
      let data;
      try {
        data = JSON.parse(responseText);
        if (data.error) {
          throw new Error(data.error);
        }
      } catch (e) {
        throw new Error('Erro no servidor');
      }
    }
    
    const responseText = await res.text();
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error('Resposta não é JSON válido:', responseText);
      throw new Error('Erro no servidor');
    }

    if (data.error) {
      throw new Error(data.error);
    }
    
    errorBox.style.color = "green";
    errorBox.textContent = "Comentário enviado com sucesso!";
    
    // Recarregar comentários para mostrar o novo
    loadComments();
    
    // Limpar formulário
    nameInput.value = "";
    emailInput.value = "";
    textInput.value = "";

  } catch (error) {
    console.error("Erro ao enviar comentário:", error);
    errorBox.style.color = "red";
    errorBox.textContent = error.message || "Erro desconhecido ao enviar comentário.";
  }
});
```

### 📁 Estilos (CSS)

#### `blog.css`
**Adicionado estilo para coração vermelho:**
```css
.like-btn.liked .icon {
  fill: #e91e63;
  stroke: #e91e63;
}
.like-btn .icon {
  width: 18px;
  height: 18px;
}
.like-btn.liked {
  background: rgba(233, 30, 99, 0.15);
  border-color: var(--color-accent);
  color: #fff;
}
```

## 🗄️ Arquivos Criados

### 1. `api/check_comment.php`
```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include("db.php");

$postId = trim($_GET['postId'] ?? '');
if ($postId === '') {
    echo json_encode(["alreadyCommented" => false]);
    exit;
}

$userIp = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';

// Verifica se o IP já comentou neste post
$checkComment = $conn->prepare("SELECT id FROM comments WHERE post_id = ? AND ip = ?");
$checkComment->bind_param("ss", $postId, $userIp);
$checkComment->execute();
$alreadyCommented = $checkComment->get_result()->num_rows > 0;

echo json_encode(["alreadyCommented" => $alreadyCommented]);

$conn->close();
?>
```

### 2. `fix_comments.php`
```php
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
```

## 🗃️ Estrutura do Banco de Dados

### Tabelas Modificadas

#### `comments`
```sql
-- Antes
CREATE TABLE comments (
  id int(11) NOT NULL AUTO_INCREMENT,
  post_id varchar(255) NOT NULL,
  name varchar(255) NOT NULL,
  email varchar(255) DEFAULT NULL,
  text text NOT NULL,
  created_at timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (id)
);

-- Depois
CREATE TABLE comments (
  id int(11) NOT NULL AUTO_INCREMENT,
  post_id varchar(255) NOT NULL,
  name varchar(255) NOT NULL,
  email varchar(255) DEFAULT NULL,
  text text NOT NULL,
  ip varchar(45) NOT NULL DEFAULT '0.0.0.0',
  created_at timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (id)
);
```

#### `setup.php` - Posts Adicionados
```php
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
('review-ferramenta-x', 'Review: Ferramenta X para Devs');"
```

## 📄 Artigos Corrigidos

### Todos os botões de curtir foram padronizados:

**Antes (com problemas):**
```html
<button id="likeBtn" class="like-btn" type="button" aria-pressed="false" aria-disabled="true" disabled data-post-id="post-id">
```

**Depois (funcionais):**
```html
<button id="likeBtn" class="like-btn" type="button" aria-pressed="false" data-post-id="post-id">
```

### Artigos Atualizados:
- ✅ `articles/livros-5-indispensaveis.html`
- ✅ `articles/novidades-front-end-2025.html`
- ✅ `articles/pensando-em-arquitetura.html`
- ✅ `articles/performance-web-2025.html`
- ✅ `articles/produtividade-sem-complicacao.html`
- ✅ `articles/review-ferramenta-x.html`
- ✅ `categories/livros.html`
- ✅ `categories/noticias.html`
- ✅ `categories/outros.html`
- ✅ `categories/reviews.html`

## 🔧 Funcionalidades Implementadas

### 1. Sistema de Likes
- **Controle por IP:** Cada IP pode curtir apenas 1x por artigo
- **Feedback Visual:** Coração fica vermelho quando curtido
- **Mensagens:** "Você já curtiu este post" para tentativas duplicadas
- **Persistência:** Estado mantido no banco de dados

### 2. Sistema de Comentários
- **Limitação por IP:** 1 comentário por IP por artigo
- **Validação:** Nome e texto obrigatórios
- **Feedback:** Mensagens claras de sucesso/erro
- **Prevenção:** Formulário desabilitado se já comentou

### 3. Tratamento de Erros
- **JSON Parsing:** Verificação robusta de respostas
- **Mensagens Específicas:** Erros detalhados para debugging
- **Fallbacks:** Comportamento gracioso em caso de falha

## 🚀 Como Usar

### 1. Configuração Inicial
```bash
# Execute o setup do banco
http://localhost/blogs/setup.php

# Adicione a coluna IP (se necessário)
http://localhost/blogs/fix_comments.php
```

### 2. Teste das Funcionalidades
```bash
# Teste qualquer artigo
http://localhost/blogs/articles/review-ferramenta-x.html

# Teste páginas de categoria
http://localhost/blogs/categories/livros.html
```

## 📊 Benefícios Alcançados

- ✅ **Controle de Spam:** Prevenção de múltiplos likes/comentários
- ✅ **UX Melhorada:** Feedback visual claro para usuários
- ✅ **Robustez:** Tratamento adequado de erros
- ✅ **Escalabilidade:** Sistema funciona para todos os artigos
- ✅ **Manutenibilidade:** Código organizado e documentado

## 🔍 Monitoramento

### Logs Disponíveis
- Console do navegador para erros JavaScript
- Logs do servidor PHP para erros de backend
- Banco de dados para auditoria de interações

### Métricas Coletadas
- Contagem de likes por artigo
- Histórico de comentários com timestamps
- Rastreamento de IPs para análise de engajamento

---

**Documentação criada em:** Janeiro 2025  
**Versão:** 1.0  
**Status:** ✅ Implementação Completa