document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('subscribeForm');
    const messageDiv = document.getElementById('formMessage');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Enviando...';
            
            const formData = new FormData(form);
            
            fetch('subscribe.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                messageDiv.textContent = data.message;
                messageDiv.style.color = data.success ? '#52c41a' : '#ff4d4f';
                
                if (data.success) form.reset();
            })
            .catch(error => {
                messageDiv.textContent = 'Erro de conexão. Tente novamente.';
                messageDiv.style.color = '#ff4d4f';
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            });
        });
    }
});