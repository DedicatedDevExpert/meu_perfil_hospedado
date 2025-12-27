document.addEventListener('DOMContentLoaded', function() {
    loadData();
    
    const likeBtn = document.getElementById('likeBtn');
    if (likeBtn) {
        likeBtn.addEventListener('click', addLike);
    }
    
    const commentForm = document.getElementById('commentForm');
    if (commentForm) {
        commentForm.addEventListener('submit', addComment);
    }
});

function loadData() {
    const formData = new FormData();
    formData.append('action', 'get_data');
    
    fetch('blog_simple.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        const likeCount = document.getElementById('likeCount');
        if (likeCount) {
            likeCount.textContent = data.likes || 0;
        }
        
        const commentList = document.getElementById('commentList');
        if (commentList && data.comments) {
            commentList.innerHTML = data.comments.map(c => `
                <div class="comment-item" style="margin-bottom: 15px; padding: 10px; border-left: 3px solid #e91e63;">
                    <strong style="color: #fff;">${c.nome}</strong> - <small style="color: #ccc;">${c.data}</small>
                    <p style="margin: 5px 0 0 0; color: #ddd;">${c.comentario}</p>
                </div>
            `).join('');
        }
    })
    .catch(error => console.error('Erro:', error));
}

function addLike() {
    const formData = new FormData();
    formData.append('action', 'add_like');
    
    fetch('blog_simple.php', {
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
    formData.append('action', 'add_comment');
    formData.append('nome', nome);
    formData.append('comentario', comentario);
    
    fetch('blog_simple.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('commentForm').reset();
            loadData();
        }
    })
    .catch(error => console.error('Erro:', error));
}