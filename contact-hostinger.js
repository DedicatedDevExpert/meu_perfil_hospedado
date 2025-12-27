document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    const messageDiv = document.getElementById('form-message');
    
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Enviando...';
            messageDiv.style.display = 'none';
            
            try {
                const formData = new FormData(form);
                const response = await fetch('./contact.php', {
                    method: 'POST',
                    body: formData
                });
                
                const text = await response.text();
                console.log('Resposta:', text);
                
                let data;
                try {
                    data = JSON.parse(text);
                } catch (e) {
                    throw new Error('Resposta inválida do servidor');
                }
                
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message ' + (data.success ? 'success' : 'error');
                messageDiv.textContent = data.message;
                
                if (data.success) form.reset();
                
            } catch (error) {
                console.error('Erro:', error);
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.textContent = 'Erro de conexão. Verifique sua internet.';
            }
            
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        });
    }
});