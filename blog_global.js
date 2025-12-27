document.addEventListener('DOMContentLoaded', function() {
    loadData();
    
    // Botão curtir
    const likeBtn = document.getElementById('likeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', addLike);
    }
    
    // Formulário comentário
    const commentForm = document.getElementById('commentForm');
    if (commentForm) {
        commentForm.addEventListener('submit', addComment);
    }
});

function loadData() {
    fetch('blog_global.php')
        .then(response => response.json())
        .then(data => {
            // Atualizar curtidas
            const likeCount = document.getElementById('likeCount');
            if (likeCount) {
                likeCount.textContent = data.likes || 0;
            }
            
            // Atualizar comentários
            const commentList = document.getElementById('commentList');
            if (commentList) {
                commentList.innerHTML = data.comments.map(c => `
                    <div class="comment-item">
                        <strong>${c.nome}</strong> - ${c.data}
                        <p>${c.comentario}</p>
                    </div>
                `).join('');
            }
        })
        .catch(error => console.error('Erro:', error));
}

function addLike() {
    const formData = new FormData();
    formData.append('action', 'like');
    
    fetch('blog_global.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('likeCount').textContent = data.likes;
        }
    })
    .catch(error => console.error('Erro:', error));
}

function addComment(e) {
    e.preventDefault();
    
    const nome = document.getElementById('commentName').value.trim();
    const comentario = document.getElementById('commentText').value.trim();
    
    if (!nome || !comentario) return;
    
    const formData = new FormData();
    formData.append('action', 'comment');
    formData.append('nome', nome);
    formData.append('comentario', comentario);
    
    fetch('blog_global.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('commentForm').reset();
            loadData(); // Recarregar dados
        }
    })
    .catch(error => console.error('Erro:', error));
}