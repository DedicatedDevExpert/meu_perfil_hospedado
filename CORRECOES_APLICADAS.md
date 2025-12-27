# Relatório de Correções e Melhorias do Blog

Este documento detalha as correções e melhorias aplicadas ao projeto do blog para restaurar e aprimorar a funcionalidade de interação do usuário.

## Diagnóstico do Problema Inicial

A análise revelou uma quebra na comunicação entre o front-end (`blog.html` e `blog.js`) e o back-end (`.php`). Os principais problemas identificados foram:

1.  **Erro Crítico em JavaScript:** O script `blog.js` tentava ler o ID de um post (`postId`) a partir de um elemento HTML que não existia, causando uma falha que impedia a execução de todo o código de interatividade.
2.  **Endpoint de Comentários Incorreto:** O arquivo `comment.php` estava programado para *buscar* comentários (método `GET`), mas o front-end o acessava para *salvar* um novo comentário (método `POST`), impedindo o registro de novas mensagens.
3.  **Botão de Curtir Desabilitado:** O botão "Curtir" vinha desabilitado por padrão no HTML, bloqueando a interação do usuário.

## Resumo das Correções Funcionais

As correções foram aplicadas em três arquivos para resolver os problemas de forma direta e eficiente.

---

### 1. Correção em `comment.php`

O arquivo foi completamente reescrito para lidar corretamente com o envio de novos comentários.

-   **O que foi feito:** Alterada a lógica para receber dados via `POST`, validar os campos e inserir o novo comentário no banco de dados.

#### Código Antigo (`comment.php`)

```php
<?php
header("Content-Type: application/json; charset=utf-8");
include("db.php");

$postId = trim($_GET['postId'] ?? '');
if ($postId === '') {
    echo json_encode(["error" => "postId obrigatório"]);
    exit;
}

$stmt = $conn->prepare("SELECT name, text, created_at FROM comments WHERE post_id = ? ORDER BY created_at DESC");
// ... (restante do código de busca)
```

#### Código Corrigido (`comment.php`)

```php
<?php
header("Content-Type: application/json; charset=utf-8");
include("db.php");

$input = $_POST; // Recebe dados via POST
$postId = trim($input['postId'] ?? '');
$name = trim($input['name'] ?? '');
$text = trim($input['text'] ?? '');

if (empty($postId) || empty($name) || empty($text)) {
    // ... (validação de erro)
}

// Insere o novo comentário no banco
$stmt = $conn->prepare("INSERT INTO comments (post_id, name, email, text) VALUES (?, ?, ?, ?)");
// ... (restante do código de inserção)
```

---

### 2. Correção em `blog.js`

O erro fatal de JavaScript foi corrigido para permitir a execução dos scripts.

-   **O que foi feito:** A forma de obter o `postId` foi alterada para ler o ID diretamente do atributo `data-post-id` do botão "Curtir".

#### Linha com Erro (`blog.js`)

```javascript
const postId = document.getElementById("postId").value;
```

#### Linha Corrigida (`blog.js`)

```javascript
const postId = likeBtn.dataset.postId;
```

---

### 3. Correção em `blog.html`

O botão "Curtir" foi habilitado para permitir a interação do usuário.

-   **O que foi feito:** O atributo `disabled` foi removido da tag `<button>` do botão "Curtir".

#### Linha com Erro (`blog.html`)

```html
<button id="likeBtn" ... disabled>
```

#### Linha Corrigida (`blog.html`)

```html
<button id="likeBtn" ...>
```

---

## Melhoria de Experiência do Usuário (UX): Feedback de "Curtir"

Após a correção funcional, foi implementada uma melhoria na experiência do usuário para a funcionalidade de "curtir", seguindo práticas modernas de desenvolvimento.

-   **Problema:** Ao tentar curtir um post já curtido, o sistema exibia um `alert()` do navegador. Este método é intrusivo e prejudica a experiência do usuário.
-   **Solução:** O sistema foi refatorado para exibir a mensagem de erro diretamente na página, abaixo do botão "Curtir". A mensagem aparece de forma suave e desaparece automaticamente após 3 segundos, provendo um feedback claro e não-disruptivo.

### 1. Alteração em `blog.html`

Um `<div>` foi adicionado para servir como contêiner da mensagem de feedback.

-   **O que foi feito:** Inserido um `<div>` com `id="likeMessage"` logo após o botão de curtir.

#### Trecho Modificado (`blog.html`)

```html
<!-- ANTES -->
<section class="article-actions" aria-label="Ações do artigo">
  <button id="likeBtn" class="like-btn" type="button" data-post-id="blog-post-1">
    <span>❤️ Curtir</span>
    <span id="likeCount">0</span>
  </button>
</section>

<!-- DEPOIS -->
<section class="article-actions" aria-label="Ações do artigo">
  <button id="likeBtn" class="like-btn" type="button" data-post-id="blog-post-1">
    <span>❤️ Curtir</span>
    <span id="likeCount">0</span>
  </button>
  <div id="likeMessage" style="margin-top: 0.5rem; color: #c0392b;"></div>
</section>
```

### 2. Alteração em `blog.js`

A lógica do evento de clique no botão "Curtir" foi atualizada para usar o novo contêiner de mensagem.

-   **O que foi feito:** O `alert(data.error)` foi substituído por uma lógica que insere a mensagem de erro no `#likeMessage` e a remove com `setTimeout`.

#### Bloco de Código Modificado (`blog.js`)

```javascript
// CÓDIGO ANTIGO
likeBtn.addEventListener("click", async () => {
  // ... (código da requisição fetch)
  const data = await res.json();
  if (data.error) {
    alert(data.error); // Método antigo com alert
    return;
  }
  likeCountEl.textContent = data.count;
});

// CÓDIGO NOVO E MELHORADO
const likeMessageEl = document.getElementById("likeMessage");

likeBtn.addEventListener("click", async () => {
  likeMessageEl.textContent = ''; // Limpa mensagens anteriores

  // ... (código da requisição fetch)
  const data = await res.json();
  if (data.error) {
    likeMessageEl.textContent = data.error; // Exibe o erro na página
    setTimeout(() => { // Limpa a mensagem após 3 segundos
      likeMessageEl.textContent = '';
    }, 3000);
    return;
  }
  likeCountEl.textContent = data.count;
});
```

## Conclusão Final

Com as correções iniciais e esta subsequente melhoria de UX, o sistema de blog não só se tornou funcional, mas também passou a oferecer uma experiência de usuário mais agradável, moderna e profissional.