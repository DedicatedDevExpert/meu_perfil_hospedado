const API_BASE = "/api";

const form = document.getElementById("commentForm");
const nameInput = document.getElementById("cName");
const emailInput = document.getElementById("cEmail");
const textInput = document.getElementById("cText");
const errorBox = document.getElementById("commentError");
const list = document.getElementById("commentList");
const likeBtn = document.getElementById("likeBtn");
const likeCountEl = document.getElementById("likeCount");
const likeMessageEl = document.getElementById("likeMessage");
const postId = likeBtn.dataset.postId;

// Carregar comentários
async function loadComments() {
  const res = await fetch(
    `${API_BASE}/comments.php?postId=${encodeURIComponent(postId)}`
  );
  const data = await res.json();
  list.innerHTML = "";
  data.forEach((c) => {
    const li = document.createElement("li");
    li.textContent = `${c.name} (${c.created_at}): ${c.text}`;
    list.appendChild(li);
  });
}

// Enviar comentário
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const text = textInput.value.trim();

  if (!name || !text) {
    errorBox.textContent = "Nome e comentário são obrigatórios.";
    return;
  }

  const res = await fetch(`${API_BASE}/comment.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ postId, name, email, text }),
  });

  const data = await res.json();
  if (data.error) {
    errorBox.textContent = data.error;
    return;
  }

  const li = document.createElement("li");
  li.textContent = `${data.name}: ${data.text}`;
  list.prepend(li);

  textInput.value = "";
  likeBtn.disabled = false;
});

// Curtir
likeBtn.addEventListener("click", async () => {
  if (likeBtn.disabled) return;
  likeMessageEl.textContent = ""; // Limpa mensagens anteriores

  const res = await fetch(`${API_BASE}/like.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ postId }),
  });

  const data = await res.json();
  if (data.error) {
    likeMessageEl.textContent = data.error;
    // Limpa a mensagem após 3 segundos
    setTimeout(() => {
      likeMessageEl.textContent = "";
    }, 3000);
    return;
  }

  likeCountEl.textContent = data.count;
});

// Inicialização
loadComments();
