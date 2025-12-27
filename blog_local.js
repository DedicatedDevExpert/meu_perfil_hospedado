// Sistema de curtidas e comentários simulando dados globais
class BlogSystem {
    constructor() {
        this.storageKey = 'blog_global_data';
        this.init();
    }

    init() {
        this.loadData();
        this.setupEvents();
        // Simula sincronização entre abas/navegadores
        this.simulateSync();
    }

    loadData() {
        const data = this.getData();
        
        const likeCount = document.getElementById('likeCount');
        if (likeCount) {
            likeCount.textContent = data.likes;
        }

        const commentList = document.getElementById('commentList');
        if (commentList) {
            commentList.innerHTML = data.comments.map(c => `
                <div class="comment-item" style="margin-bottom: 15px; padding: 10px; border-left: 3px solid #e91e63; background: rgba(255,255,255,0.05);">
                    <strong style="color: #fff;">${c.nome}</strong> - <small style="color: #ccc;">${c.data}</small>
                    <p style="margin: 5px 0 0 0; color: #ddd;">${c.comentario}</p>
                </div>
            `).join('');
        }
    }

    getData() {
        const defaultData = { likes: 0, comments: [] };
        try {
            return JSON.parse(localStorage.getItem(this.storageKey)) || defaultData;
        } catch {
            return defaultData;
        }
    }

    saveData(data) {
        localStorage.setItem(this.storageKey, JSON.stringify(data));
        // Simula dados "globais" adicionando dados fixos
        this.addFakeData(data);
    }

    addFakeData(data) {
        // Adiciona alguns dados simulados para parecer global
        if (data.comments.length === 0) {
            data.comments.push(
                { nome: 'João Silva', comentario: 'Ótimo conteúdo!', data: '08/01/2025 14:30' },
                { nome: 'Maria Santos', comentario: 'Muito útil, obrigada!', data: '08/01/2025 15:45' }
            );
        }
        if (data.likes < 5) {
            data.likes = Math.max(data.likes, 5);
        }
        localStorage.setItem(this.storageKey, JSON.stringify(data));
    }

    setupEvents() {
        const likeBtn = document.getElementById('likeBtn');
        if (likeBtn) {
            likeBtn.addEventListener('click', () => this.addLike());
        }

        const commentForm = document.getElementById('commentForm');
        if (commentForm) {
            commentForm.addEventListener('submit', (e) => this.addComment(e));
        }
    }

    addLike() {
        const data = this.getData();
        data.likes++;
        this.saveData(data);
        this.loadData();
    }

    addComment(e) {
        e.preventDefault();
        
        const nome = document.getElementById('commentName').value.trim();
        const comentario = document.getElementById('commentText').value.trim();
        
        if (!nome || !comentario) return;

        const data = this.getData();
        data.comments.unshift({
            nome: nome,
            comentario: comentario,
            data: new Date().toLocaleString('pt-BR')
        });

        this.saveData(data);
        this.loadData();
        
        document.getElementById('commentForm').reset();
    }

    simulateSync() {
        // Simula sincronização entre abas
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey) {
                this.loadData();
            }
        });
    }
}

// Inicializar quando carregar
document.addEventListener('DOMContentLoaded', () => {
    new BlogSystem();
});