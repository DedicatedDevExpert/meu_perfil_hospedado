// Sistema de interações do blog com MySQL
(function() {
    const likeBtn = document.getElementById('likeBtn');
    const likeCount = document.getElementById('likeCount');
    const commentForm = document.getElementById('commentForm');
    const commentList = document.getElementById('commentList');

    // Carrega dados iniciais
    function loadData() {
        const formData = new FormData();
        formData.append('action', 'get_data');
        
        fetch('blog_api.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.likes !== undefined) {
                likeCount.textContent = data.likes;
            }
            if (data.comments) {
                renderComments(data.comments);
            }
        })
        .catch(error => console.error('Erro ao carregar dados:', error));
    }

    // Adiciona curtida
    if (likeBtn) {
        likeBtn.addEventListener('click', function() {
            const formData = new FormData();
            formData.append('action', 'add_like');
            
            fetch('blog_api.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success && data.likes !== undefined) {
                    likeCount.textContent = data.likes;
                    likeBtn.classList.add('liked');
                }
            })
            .catch(error => console.error('Erro ao curtir:', error));
        });
    }

    // Adiciona comentário
    if (commentForm) {
        commentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nome = document.getElementById('commentName').value.trim();
            const email = document.getElementById('commentEmail').value.trim();
            const comentario = document.getElementById('commentText').value.trim();
            
            if (!nome || !email || !comentario) {
                alert('Preencha todos os campos');
                return;
            }
            
            const formData = new FormData();
            formData.append('action', 'add_comment');
            formData.append('nome', nome);
            formData.append('email', email);
            formData.append('comentario', comentario);
            
            fetch('blog_api.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    commentForm.reset();
                    loadData();
                } else {
                    alert(data.message || 'Erro ao enviar comentário');
                }
            })
            .catch(error => console.error('Erro ao comentar:', error));
        });
    }

    // Renderiza comentários
    function renderComments(comments) {
        if (!commentList) return;
        
        commentList.innerHTML = '';
        comments.forEach(comment => {
            const div = document.createElement('div');
            div.className = 'comment-item';
            div.innerHTML = `
                <div class="comment-meta">
                    <strong>${comment.nome}</strong> - ${comment.data_formatada}
                </div>
                <div class="comment-text">${comment.comentario}</div>
            `;
            commentList.appendChild(div);
        });
    }

    // Carrega dados ao inicializar
    loadData();
})();