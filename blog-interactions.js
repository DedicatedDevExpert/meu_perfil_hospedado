// Sistema de curtidas e comentários global
class BlogInteractions {
    constructor() {
        this.currentPage = window.location.pathname.split('/').pop() || 'index';
        this.init();
    }

    async init() {
        await this.loadLikes();
        await this.loadComments();
        this.setupEventListeners();
    }

    async loadLikes() {
        try {
            const response = await fetch('blog-data.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/x-www-form-urlencoded'},
                body: `action=get_likes&page=${this.currentPage}`
            });
            const data = await response.json();
            
            const likeCount = document.getElementById('likeCount');
            if (likeCount) {
                likeCount.textContent = data.count || 0;
            }
        } catch (error) {
            console.error('Erro ao carregar curtidas:', error);
        }
    }

    async loadComments() {
        try {
            const response = await fetch('blog-data.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/x-www-form-urlencoded'},
                body: `action=get_comments&page=${this.currentPage}`
            });
            const comments = await response.json();
            
            const commentList = document.getElementById('commentList');
            if (commentList) {
                commentList.innerHTML = comments.map(c => `
                    <div class="comment-item">
                        <strong>${c.nome}</strong> - ${c.data}
                        <p>${c.comentario}</p>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Erro ao carregar comentários:', error);
        }
    }

    setupEventListeners() {
        // Botão de curtir
        const likeBtn = document.getElementById('likeBtn');
        if (likeBtn) {
            likeBtn.addEventListener('click', () => this.addLike());
        }

        // Formulário de comentário
        const commentForm = document.getElementById('commentForm');
        if (commentForm) {
            commentForm.addEventListener('submit', (e) => this.addComment(e));
        }
    }

    async addLike() {
        try {
            const response = await fetch('blog-data.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/x-www-form-urlencoded'},
                body: `action=add_like&page=${this.currentPage}`
            });
            const data = await response.json();
            
            const likeCount = document.getElementById('likeCount');
            if (likeCount) {
                likeCount.textContent = data.count;
            }
        } catch (error) {
            console.error('Erro ao curtir:', error);
        }
    }

    async addComment(e) {
        e.preventDefault();
        
        const nome = document.getElementById('commentName').value.trim();
        const comentario = document.getElementById('commentText').value.trim();
        
        if (!nome || !comentario) return;
        
        try {
            const response = await fetch('blog-data.php', {
                method: 'POST',
                headers: {'Content-Type': 'application/x-www-form-urlencoded'},
                body: `action=add_comment&page=${this.currentPage}&nome=${encodeURIComponent(nome)}&comentario=${encodeURIComponent(comentario)}`
            });
            const result = await response.json();
            
            if (result.success) {
                document.getElementById('commentForm').reset();
                await this.loadComments();
            }
        } catch (error) {
            console.error('Erro ao comentar:', error);
        }
    }
}

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new BlogInteractions();
});