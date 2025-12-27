document.addEventListener("DOMContentLoaded", () => {
  const API_BASE_URL = "/blogs/api";

  const likeBtn = document.getElementById("likeBtn");
  const commentForm = document.getElementById("commentForm");
  
  // --- Funções de Like ---
  if (likeBtn) {
    const likeCountEl = document.getElementById("likeCount");
    const postId = likeBtn.dataset.postId;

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

    // Evento de clique para curtir
    likeBtn.addEventListener("click", async () => {
      if (likeBtn.disabled) return;

      try {
        const res = await fetch(`${API_BASE_URL}/like.php`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ postId }),
        });

        if (!res.ok) throw new Error('A resposta da rede não foi boa.');
        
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

        document.getElementById('likeCount').textContent = data.count;
        
        if (data.message) {
          // Mostra mensagem "Você já curtiu"
          const messageEl = document.createElement('div');
          messageEl.textContent = data.message;
          messageEl.style.cssText = 'color: #666; font-size: 0.9em; margin-top: 5px;';
          likeBtn.parentNode.appendChild(messageEl);
          setTimeout(() => messageEl.remove(), 3000);
        } else {
          // Primeira curtida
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
        console.error("Erro ao curtir:", error);
      }
    });

    loadLikes();
  }

      // --- Funções de Comentários ---
    if (commentForm) {
      const nameInput = document.getElementById("cName");
      const emailInput = document.getElementById("cEmail");
      const textInput = document.getElementById("cText");
      const errorBox = document.getElementById("commentError");
      const commentList = document.getElementById("commentList");
      const postId = document.getElementById('likeBtn')?.dataset.postId; // Pega o post ID do botão de like
  
      if (!postId) {
          console.error("Não foi possível encontrar o post ID para os comentários.");
          return;
      }
  
            // Função para preencher o formulário com parâmetros da URL
            const fillFormFromUrlParams = () => {
              const urlParams = new URLSearchParams(window.location.search);
              const name = urlParams.get('name');
              const email = urlParams.get('email');
              const text = urlParams.get('text');
              
              let hasUrlParams = false;
              if (name) { nameInput.value = name; hasUrlParams = true; }
              if (email) { emailInput.value = email; hasUrlParams = true; }
              if (text) { textInput.value = text; hasUrlParams = true; }
              
              return hasUrlParams;
            };
            
            const paramsPresent = fillFormFromUrlParams();
            
            // Função para verificar se já comentou
            const checkAlreadyCommented = async () => {
              try {
                const res = await fetch(`${API_BASE_URL}/check_comment.php?postId=${encodeURIComponent(postId)}`);
                if (!res.ok) return;
                
                const data = await res.json();
                
                if (data.alreadyCommented) {
                  const messageEl = document.createElement('div');
                  messageEl.textContent = 'Você já comentou neste post.';
                  messageEl.style.cssText = 'color: #666; font-size: 0.9em; margin-bottom: 10px; padding: 8px; background: rgba(255,255,255,0.05); border-radius: 4px;';
                  commentForm.parentNode.insertBefore(messageEl, commentForm);
                  
                  // Desabilita o formulário
                  nameInput.disabled = true;
                  emailInput.disabled = true;
                  textInput.disabled = true;
                  commentForm.querySelector('button[type="submit"]').disabled = true;
                }
              } catch (error) {
                // Ignora erros silenciosamente
              }
            };
            
            // Função para carregar comentários
            const loadComments = async () => {
              try {
                const res = await fetch(`${API_BASE_URL}/comments.php?postId=${encodeURIComponent(postId)}`);
                if (!res.ok) throw new Error('Falha ao carregar comentários.');
                
                const responseText = await res.text();
                let data;
                try {
                  data = JSON.parse(responseText);
                } catch (e) {
                  console.error('Resposta não é JSON válido:', responseText);
                  throw new Error('Erro no servidor');
                }
                commentList.innerHTML = "";
                if(data && data.length > 0){
                    data.forEach((c) => {
                        const li = document.createElement("li");
                        const author = document.createElement("strong");
                        author.textContent = c.name;
                        const time = document.createElement("time");
                        const date = new Date(c.created_at);
                        time.textContent = ` - ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
                        time.setAttribute('datetime', c.created_at);
                        
                        const commentText = document.createElement("p");
                        commentText.textContent = c.text;
        
                        li.appendChild(author);
                        li.appendChild(time);
                        li.appendChild(commentText);
                        commentList.appendChild(li);
                    });
                } else {
                    commentList.innerHTML = '<li>Nenhum comentário ainda. Seja o primeiro!</li>';
                }
              } catch(error) {
                  console.error("Erro ao carregar comentários:", error);
                  commentList.innerHTML = '<li>Erro ao carregar comentários.</li>';
              }
            };
      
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
            
            // Auto-submissão se houver parâmetros na URL
            if (paramsPresent && nameInput.value.trim() && textInput.value.trim()) {
              commentForm.dispatchEvent(new Event('submit'));
              // Limpa os parâmetros da URL para evitar submissão duplicada em caso de refresh
              window.history.replaceState({}, document.title, window.location.pathname);
            }
      
            checkAlreadyCommented();
            loadComments();  }
});