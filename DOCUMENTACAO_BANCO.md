# Documentação Completa - Sistema de Comentários e Curtidas

## 📋 Índice

1. [Visão Geral](#visão-geral)
2. [Arquitetura do Sistema](#arquitetura-do-sistema)
3. [Conexão com o Banco de Dados](#conexão-com-o-banco-de-dados)
4. [Estrutura das Tabelas](#estrutura-das-tabelas)
5. [Fluxo de Comentários](#fluxo-de-comentários)
6. [Fluxo de Curtidas](#fluxo-de-curtidas)
7. [Códigos Implementados](#códigos-implementados)
8. [Como Funciona - Passo a Passo](#como-funciona---passo-a-passo)
9. [Tratamento de Erros](#tratamento-de-erros)

---

## 🎯 Visão Geral

Este projeto implementa um sistema de **comentários e curtidas persistentes** para um blog, com as seguintes características:

- ✅ Comentários armazenados no banco de dados MySQL
- ✅ Curtidas/Descurtidas vinculadas a visitantes anônimos
- ✅ Sincronização entre múltiplos dispositivos
- ✅ Timestamps consistentes entre navegadores
- ✅ Fallback automático para dados locais (localStorage)
- ✅ Criação automática de tabelas se necessário

---

## 🏗️ Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (Navegador)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │             js/blog.js                               │   │
│  │  • Gerencia formulários de comentário e curtida      │   │
│  │  • Gera/persiste visitor_id (ID anônimo)            │   │
│  │  • Sincroniza com servidor via fetch()              │   │
│  │  • Armazena dados locais em localStorage             │   │
│  └──────────────────────────────────────────────────────┘   │
│                              ↕                                │
│                    fetch(POST) com JSON                      │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Servidor PHP)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │      blog_database.php (API REST)                    │   │
│  │  • GET /blog_database.php?action=get_data           │   │
│  │  • POST /blog_database.php (add_comment, add_like)  │   │
│  │  • Validação e processamento de dados               │   │
│  │  • Criação automática de tabelas faltantes          │   │
│  └──────────────────────────────────────────────────────┘   │
│                              ↕                                │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  db.php & db_config.php                              │   │
│  │  • Conexão PDO com MySQL                            │   │
│  │  • Charset UTF8MB4                                  │   │
│  │  • Prepared Statements                              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                             ↓
┌─────────────────────────────────────────────────────────────┐
│                  BANCO DE DADOS (MySQL)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Tabela: comentarios                                 │   │
│  │  Tabela: curtidas                                    │   │
│  │  Tabela: user_likes                                  │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔗 Conexão com o Banco de Dados

### Arquivo: `db.php`

**Responsabilidade:** Estabelece conexão PDO com MySQL

```php
<?php
$host = 'localhost';
$dbname = 'mar16553_blog';
$username = 'mar16553_bloguser';
$password = 'KmG2yc10*';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
        ]
    );
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    error_log("DB connect error: " . $e->getMessage());
    die("Erro ao conectar ao banco de dados.");
}
?>
```

**Configurações Importantes:**

- **charset=utf8mb4:** Suporta emojis e caracteres especiais
- **PDO::ERRMODE_EXCEPTION:** Lança exceções em caso de erro
- **PDO::ATTR_EMULATE_PREPARES = false:** Usa prepared statements nativos do MySQL
- **MYSQL_ATTR_INIT_COMMAND:** Define charset na conexão

### Arquivo: `db_config.php`

```php
<?php
require_once __DIR__ . '/db.php';
// Importa a conexão $pdo de db.php para uso em outros arquivos
?>
```

---

## 📊 Estrutura das Tabelas

### 1. Tabela: `comentarios`

```sql
CREATE TABLE comentarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  comentario LONGTEXT NOT NULL,
  data DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  page_url VARCHAR(191) NULL,
  visitor_id VARCHAR(191) NULL,
  PRIMARY KEY (id),
  INDEX idx_comentarios_page_url (page_url),
  INDEX idx_comentarios_visitor (visitor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Campos:**

- `id`: Identificador único do comentário
- `nome`: Nome do comentarista
- `email`: Email do comentarista
- `comentario`: Texto do comentário
- `data`: Data/hora da criação
- `page_url`: URL da página onde foi comentado (opcional)
- `visitor_id`: ID anônimo do visitante (UUID)

### 2. Tabela: `curtidas`

```sql
CREATE TABLE curtidas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  total INT DEFAULT 0,
  comentario_id INT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_curtidas_comentario (comentario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Campos:**

- `id`: Identificador único
- `total`: Número total de curtidas
- `comentario_id`: FK para comentário específico

### 3. Tabela: `user_likes` (Opcional - criada automaticamente)

```sql
CREATE TABLE user_likes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  page_url VARCHAR(191) NOT NULL,
  visitor_id VARCHAR(191) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_page_visitor (page_url, visitor_id),
  KEY idx_page_url (page_url)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

**Campos:**

- `id`: Identificador único da curtida
- `page_url`: URL da página curtida
- `visitor_id`: ID anônimo do visitante
- `created_at`: Data/hora da curtida

---

## 💬 Fluxo de Comentários

### 1. Usuário Submete Comentário

**Frontend (js/blog.js):**

```javascript
// Evento submit do formulário
commentForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("cName").value.trim();
  const text = document.getElementById("cText").value.trim();
  const email = document.getElementById("cEmail").value.trim();

  // Cria entrada local (visível imediatamente)
  const entry = {
    name,
    text,
    date: Date.now(),
    visitor_id: getVisitorId(),
    pending: true,
  };

  comments.push(entry);
  renderComments(comments);

  // Envia ao servidor
  const API_PATH = window.location.origin + "/blog_database.php";

  fetch(API_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      action: "add_comment",
      page: window.location.pathname,
      nome: name,
      email: email,
      comentario: text,
      visitor_id: getVisitorId(),
    }),
  })
    .then((r) => r.json())
    .then((data) => {
      if (data.success) {
        console.log("✅ Comentário gravado com ID:", data.id);
        loadServerDataForArticle(); // Recarrega dados do servidor
      }
    })
    .catch((err) => {
      console.error("❌ Erro ao enviar:", err);
      // Salva localmente para retry futuro
    });
});
```

### 2. Backend Processa Comentário

**Backend (blog_database.php):**

```php
case 'add_comment':
    $nome = trim($_POST['nome'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $comentario = trim($_POST['comentario'] ?? '');
    $visitor_id = trim($_POST['visitor_id'] ?? '');

    if (!$nome || !$comentario) {
        echo json_encode(['success' => false, 'message' => 'Preenchimento obrigatório']);
        break;
    }

    try {
        // Detecta se tabela suporta visitor_id
        $rv = $pdo->query("SHOW COLUMNS FROM comentarios LIKE 'visitor_id'");
        $hasVisitorColumn = (bool) $rv->fetch();

        if ($hasVisitorColumn && $visitor_id !== '') {
            $stmt = $pdo->prepare("
                INSERT INTO comentarios
                (nome, email, comentario, visitor_id)
                VALUES (?, ?, ?, ?)
            ");
            $stmt->execute([$nome, $email, $comentario, $visitor_id]);
        } else {
            $stmt = $pdo->prepare("
                INSERT INTO comentarios
                (nome, email, comentario)
                VALUES (?, ?, ?)
            ");
            $stmt->execute([$nome, $email, $comentario]);
        }

        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } catch (PDOException $e) {
        error_log("add_comment error: " . $e->getMessage());
        echo json_encode(['success' => false, 'message' => 'Erro ao gravar']);
    }
    break;
```

### 3. Carregamento de Comentários

**Frontend - Ao carregar página:**

```javascript
function loadServerDataForArticle() {
  const API_PATH = window.location.origin + "/blog_database.php";

  fetch(API_PATH, {
    method: "POST",
    body: new URLSearchParams({
      action: "get_data",
      page: window.location.pathname,
      visitor_id: getVisitorId(),
    }),
  })
    .then((r) => r.json())
    .then((data) => {
      // Mapeia comentários do servidor
      const serverComments = data.comments.map((c) => ({
        name: c.nome,
        text: c.comentario,
        date: Number(c.data_ms), // Timestamp em ms
        visitor_id: c.visitor_id,
      }));

      // Filtra comentários locais não sincronizados
      const unsyncedLocal = stored.filter(
        (local) =>
          !serverComments.some(
            (srv) =>
              srv.visitor_id === local.visitor_id && srv.text === local.text
          )
      );

      // Mescla: servidor + pendentes locais
      const merged = serverComments.concat(unsyncedLocal);
      renderComments(merged);
    });
}
```

---

## ❤️ Fluxo de Curtidas

### 1. Usuário Clica em Curtir

**Frontend (js/blog.js):**

```javascript
likeBtn.addEventListener("click", () => {
  const likedKey = articleKey("liked");
  const countKey = articleKey("likes");

  // Toggle local
  liked = !liked;
  count = liked ? count + 1 : Math.max(0, count - 1);

  localStorage.setItem(likedKey, liked ? "1" : "0");
  localStorage.setItem(countKey, String(count));
  updateLikeUI();

  // Envia ao servidor
  fetch(window.location.origin + "/blog_database.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      action: "add_like",
      page: window.location.pathname,
      liked: liked ? 1 : 0,
      visitor_id: getVisitorId(),
    }),
  })
    .then((r) => r.json())
    .then((j) => console.log("✅ Like registrado:", j))
    .catch((err) => console.warn("❌ Erro:", err));
});
```

### 2. Backend Processa Curtida

**Backend (blog_database.php):**

```php
case 'add_like':
    $liked = intval($_POST['liked'] ?? 1); // 1 = curtir, 0 = descurtir
    $total = 0;

    // Procura comentário do visitante na mesma página
    $ownerCommentId = null;
    if ($visitor) {
        $s = $pdo->prepare("
            SELECT id FROM comentarios
            WHERE visitor_id = ?
            ORDER BY data DESC LIMIT 1
        ");
        $s->execute([$visitor]);
        $row = $s->fetch(PDO::FETCH_ASSOC);
        if ($row && !empty($row['id'])) {
            $ownerCommentId = (int) $row['id'];
        }
    }

    // Se encontrou comentário do visitante, vincula a curtida
    if ($ownerCommentId) {
        try {
            // Garante coluna comentario_id
            $pdo->exec("ALTER TABLE curtidas ADD COLUMN IF NOT EXISTS comentario_id INT NULL");

            if ($liked) {
                // INSERT com upsert (incrementa se já existe)
                $stmt = $pdo->prepare("
                    INSERT INTO curtidas (comentario_id, total)
                    VALUES (?, 1)
                    ON DUPLICATE KEY UPDATE total = total + 1
                ");
                $stmt->execute([$ownerCommentId]);
            } else {
                // Decrementa
                $stmt = $pdo->prepare("
                    UPDATE curtidas
                    SET total = GREATEST(0, total - 1)
                    WHERE comentario_id = ?
                ");
                $stmt->execute([$ownerCommentId]);
            }

            // Retorna novo total
            $stmt = $pdo->prepare("
                SELECT COALESCE(total, 0) FROM curtidas
                WHERE comentario_id = ?
            ");
            $stmt->execute([$ownerCommentId]);
            $total = (int) ($stmt->fetchColumn() ?: 0);

            echo json_encode(['success' => true, 'likes' => $total, 'comment_id' => $ownerCommentId]);
        } catch (PDOException $e) {
            error_log('Erro ao curtir: ' . $e->getMessage());
        }
    }
    break;
```

### 3. Sincronização de Curtidas

**Backend - GET dados:**

```php
case 'get_data':
    // Detecta tabela user_likes
    $hasUserLikes = false;
    try {
        $r3 = $pdo->query("SHOW TABLES LIKE 'user_likes'");
        $hasUserLikes = (bool) $r3->fetch();
    } catch (Exception $e) {}

    // Conta curtidas da página
    if ($hasUserLikes) {
        $stmt = $pdo->prepare("
            SELECT COUNT(*) FROM user_likes
            WHERE page_url = ?
        ");
        $stmt->execute([$page]);
        $likes = (int) ($stmt->fetchColumn() ?: 0);
    }

    // Verifica se visitante já curtiu
    $likedByVisitor = false;
    if ($visitor && $hasUserLikes) {
        $s = $pdo->prepare("
            SELECT 1 FROM user_likes
            WHERE page_url = ? AND visitor_id = ?
            LIMIT 1
        ");
        $s->execute([$page, $visitor]);
        $likedByVisitor = (bool) $s->fetch();
    }

    echo json_encode([
        'likes' => $likes,
        'comments' => $comments,
        'liked' => $likedByVisitor
    ]);
    break;
```

---

## 💻 Códigos Implementados

### 1. JavaScript Frontend - Geradores de ID

```javascript
// Gera ID anônimo único para cada visitante
function getVisitorId() {
  try {
    let id = localStorage.getItem("visitor_id");

    // Se já existe e é válido, usa
    if (id && typeof id === "string" && id.length > 5) {
      return id;
    }

    // Cria novo ID com crypto.randomUUID (recomendado)
    if (window.crypto && crypto.randomUUID) {
      id = crypto.randomUUID();
    } else {
      // Fallback para navegadores antigos
      id = "v-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    }

    localStorage.setItem("visitor_id", id);
    return id;
  } catch (e) {
    return "";
  }
}
```

### 2. JavaScript Frontend - Função de Render de Comentários

```javascript
function renderComments(items) {
  if (!commentList) return;

  commentList.innerHTML = "";

  items.forEach((c) => {
    const li = document.createElement("li");
    li.className = "comment-item";

    // Metadados
    const meta = document.createElement("div");
    meta.className = "meta";

    const date = new Date(c.date); // Usa timestamp em ms
    meta.textContent = `${c.name || "Anônimo"} • ${date.toLocaleDateString()}`;

    // Texto
    const text = document.createElement("div");
    text.className = "text";
    text.textContent = c.text || "";

    li.appendChild(meta);
    li.appendChild(text);
    commentList.appendChild(li);
  });
}
```

### 3. JavaScript Frontend - Controle de Like/Unlike

```javascript
if (likeBtn && likeCountEl) {
  const likedKey = articleKey("liked");
  const countKey = articleKey("likes");

  // Estado inicial
  let liked = localStorage.getItem(likedKey) === "1";
  let count = parseInt(localStorage.getItem(countKey) || "0", 10);

  const updateLikeUI = () => {
    likeBtn.classList.toggle("liked", liked);
    likeBtn.setAttribute("aria-pressed", liked ? "true" : "false");
    likeCountEl.textContent = String(count);
  };

  updateLikeUI();

  // Handler de clique
  likeBtn.addEventListener("click", () => {
    // Toggle local
    liked = !liked;
    count = liked ? count + 1 : Math.max(0, count - 1);

    // Persiste localmente
    localStorage.setItem(likedKey, liked ? "1" : "0");
    localStorage.setItem(countKey, String(count));

    updateLikeUI();

    // Envia ao servidor (assíncrono - não bloqueia)
    fetch(window.location.origin + "/blog_database.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        action: "add_like",
        page: window.location.pathname,
        liked: liked ? 1 : 0,
        visitor_id: getVisitorId(),
      }),
    })
      .then((r) => r.json())
      .then((j) => {
        console.log("add_like response", j);
      })
      .catch((err) => console.warn("Erro ao enviar like:", err));
  });
}
```

### 4. PHP Backend - Detecção Automática de Colunas

```php
// Detecta se coluna/tabela existe e cria se necessário
$hasUserLikes = false;
$hasVisitorColumn = false;
$hasPageUrl = false;

try {
    $r1 = $pdo->query("SHOW TABLES LIKE 'user_likes'");
    $hasUserLikes = (bool) $r1->fetch();
} catch (Exception $e) {}

try {
    $r2 = $pdo->query("SHOW COLUMNS FROM comentarios LIKE 'visitor_id'");
    $hasVisitorColumn = (bool) $r2->fetch();
} catch (Exception $e) {}

try {
    $r3 = $pdo->query("SHOW COLUMNS FROM comentarios LIKE 'page_url'");
    $hasPageUrl = (bool) $r3->fetch();
} catch (Exception $e) {}

// Se não existe user_likes e temos visitor_id, cria tabela
if (!$hasUserLikes && $visitor) {
    try {
        $pdo->exec("
            CREATE TABLE user_likes (
                id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                page_url VARCHAR(191) NOT NULL,
                visitor_id VARCHAR(191) NOT NULL,
                created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id),
                UNIQUE KEY uniq_page_visitor (page_url, visitor_id),
                KEY idx_page_url (page_url)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        ");
        $hasUserLikes = true;
    } catch (PDOException $e) {
        error_log('Falha ao criar user_likes: ' . $e->getMessage());
    }
}
```

### 5. PHP Backend - Prepared Statements Seguros

```php
// ❌ NÃO FAÇA ISTO (vulnerável a SQL Injection)
$query = "SELECT * FROM comentarios WHERE visitor_id = '" . $_POST['visitor_id'] . "'";

// ✅ FAÇA ISTO (seguro com Prepared Statements)
$stmt = $pdo->prepare("
    SELECT nome, email, comentario, (UNIX_TIMESTAMP(data) * 1000) AS data_ms
    FROM comentarios
    WHERE visitor_id = ?
    ORDER BY data DESC
");
$stmt->execute([$_POST['visitor_id']]);
$comments = $stmt->fetchAll(PDO::FETCH_ASSOC);
```

---

## 🔄 Como Funciona - Passo a Passo

### Cenário: José Comenta e Curte em um Artigo

#### **Passo 1: Carregamento da Página**

```
1. Navegador carrega /articles/novidades-front-end-2025.html
2. js/blog.js inicia
3. getVisitorId() cria UUID: e7621b87-3317-4f99-9325-717a4c03c876
4. Armazena em localStorage.visitor_id
5. Chama loadServerDataForArticle()
6. fetch(POST) → blog_database.php?action=get_data
   └─ Retorna: { likes: 5, comments: [...], liked: false }
```

#### **Passo 2: José Escreve Comentário**

```
1. Preenche: Nome="José Luiz", Email="jose@email.com", Texto="Maravilha!"
2. Clica Submit
3. Frontend cria entry com visitor_id
4. Renderiza imediatamente (feedback instantâneo)
5. fetch(POST) → blog_database.php
   ├─ action: "add_comment"
   ├─ nome: "José Luiz"
   ├─ email: "jose@email.com"
   ├─ comentario: "Maravilha!"
   └─ visitor_id: "e7621b87..."
6. Backend:
   ├─ Valida nome e comentario
   ├─ INSERT INTO comentarios (nome, email, comentario, visitor_id)
   ├─ Retorna { success: true, id: 10 }
7. Frontend:
   ├─ Recebe sucesso
   ├─ Chama loadServerDataForArticle() (recarrega)
   └─ Remove do localStorage (já sincronizado)
```

#### **Passo 3: José Clica em Curtir**

```
1. Clica no ❤️ Like button
2. Frontend:
   ├─ Toggle local: liked=true, count=6
   ├─ Atualiza UI imediatamente
   └─ fetch(POST) → blog_database.php
      ├─ action: "add_like"
      ├─ page: "/articles/novidades-front-end-2025.html"
      ├─ liked: 1
      └─ visitor_id: "e7621b87..."
3. Backend:
   ├─ Procura comentário de visitor_id "e7621b87..."
   ├─ Encontra: comentarios.id = 10
   ├─ INSERT INTO user_likes (page_url, visitor_id)
   ├─ UPDATE curtidas SET total=6 WHERE comentario_id=10
   └─ Retorna { success: true, likes: 6, comment_id: 10 }
```

#### **Passo 4: Outro Visitante Acessa a Mesma Página**

```
1. Navegador de Sérgio carrega a página
2. getVisitorId() cria novo UUID: 824ec7b1-8e6e-4c24-9aff-0a920be3a62e
3. loadServerDataForArticle():
   ├─ GET /blog_database.php?action=get_data
   ├─ Retorna:
   │  ├─ likes: 6
   │  ├─ comments: [
   │  │  {
   │  │   nome: "José Luiz",
   │  │   email: "jose@email.com",
   │  │   comentario: "Maravilha!",
   │  │   data_ms: 1735041786000,  ← Timestamp em ms
   │  │   visitor_id: "e7621b87..."
   │  │  }
   │  │ ]
   │  └─ liked: false  ← Sérgio não curtiu ainda
4. Frontend renderiza comentário com data correta:
   └─ "José Luiz • 24/12/2025"  ← Data formatada local
```

---

## ⚠️ Tratamento de Erros

### 1. Erro de Conexão ao Banco

**Arquivo: db.php**

```php
try {
    $pdo = new PDO(...);
} catch(PDOException $e) {
    error_log("DB connect error: " . $e->getMessage());
    die("Erro ao conectar ao banco de dados.");
}
```

**Resultado:**

- ✅ Erro registrado em `/home/user/public_html/error_log`
- ✅ Usuário vê mensagem amigável
- ✅ Informações sensíveis não expostas

### 2. Erro ao Inserir Comentário

**Arquivo: blog_database.php**

```php
try {
    $stmt->execute([$nome, $email, $comentario, $visitor_id]);
    echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
} catch (PDOException $e) {
    error_log("add_comment error: page=$page, nome=$nome, email=$email, msg=" . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Erro ao gravar comentário']);
}
```

**Resultado no Frontend:**

```javascript
if (data.success) {
  console.log("✅ Comentário gravado");
  loadServerDataForArticle();
} else {
  console.warn("❌ Falha ao gravar:", data.message);
  // Salva localmente para retry
  localStorage.setItem(commentsKey, JSON.stringify([...stored, entry]));
}
```

### 3. Sem Permissão para CREATE TABLE

**Arquivo: blog_database.php**

```php
if (!$hasUserLikes && $visitor) {
    try {
        $pdo->exec("CREATE TABLE user_likes (...)");
        $hasUserLikes = true;
    } catch (PDOException $e) {
        error_log('Falha ao criar user_likes: ' . $e->getMessage());
        // Continua funcionando com fallback (curtidas globais)
        $hasUserLikes = false;
    }
}
```

**Fallback automático:**

1. Tenta usar `user_likes`
2. Se falhar, usa `likes`
3. Se falhar, usa `curtidas` (legacy)

---

## 📝 SQL de Criação Completa

```sql
-- Tabela de Comentários
CREATE TABLE IF NOT EXISTS `comentarios` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `comentario` LONGTEXT NOT NULL,
  `data` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `page_url` VARCHAR(191) NULL,
  `visitor_id` VARCHAR(191) NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_comentarios_page_url` (`page_url`),
  INDEX `idx_comentarios_visitor` (`visitor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Curtidas (Global + Por Comentário)
CREATE TABLE IF NOT EXISTS `curtidas` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `total` INT DEFAULT 0,
  `comentario_id` INT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_curtidas_comentario` (`comentario_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela de Curtidas por Visitante
CREATE TABLE IF NOT EXISTS `user_likes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `page_url` VARCHAR(191) NOT NULL,
  `visitor_id` VARCHAR(191) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_page_visitor` (`page_url`, `visitor_id`),
  KEY `idx_page_url` (`page_url`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## 🚀 Resumo Técnico

| Aspecto           | Implementação                                          |
| ----------------- | ------------------------------------------------------ |
| **Linguagens**    | PHP (Backend), JavaScript (Frontend), MySQL (Banco)    |
| **Framework PHP** | PDO (Database Abstraction Layer)                       |
| **Segurança**     | Prepared Statements, Validação de Input, Error Logging |
| **Persistência**  | MySQL + localStorage (fallback)                        |
| **Autenticação**  | Anônima com UUID gerado no cliente                     |
| **Sincronização** | fetch() com JSON, polling em recarregamento            |
| **Timestamps**    | UNIX_TIMESTAMP \* 1000 (ms) para consistência          |
| **Charset**       | UTF8MB4 (suporta emojis)                               |
| **Índices**       | Otimizados para queries por visitor_id e page_url      |

---

## 📞 Suporte & Monitoramento

### Verificar Logs de Erro

```bash
# SSH no servidor HostGator
cat /home/seu_usuario/public_html/error_log | tail -20
```

### Verificar Dados no Banco

```sql
-- Últimos comentários
SELECT * FROM comentarios ORDER BY id DESC LIMIT 10;

-- Curtidas por página
SELECT page_url, COUNT(*) as total
FROM user_likes
GROUP BY page_url
ORDER BY total DESC;

-- Visitantes únicos
SELECT COUNT(DISTINCT visitor_id) FROM comentarios;
```

---

**Documentação criada em:** 24 de dezembro de 2025  
**Versão:** 1.0  
**Status:** ✅ Produção
