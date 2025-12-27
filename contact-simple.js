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
                const response = await fetch('contact.php', {
                    method: 'POST',
                    body: formData
                });
                
                const text = await response.text();
                const data = JSON.parse(text);
                
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message ' + (data.success ? 'success' : 'error');
                messageDiv.textContent = data.message;
                
                if (data.success) form.reset();
                
            } catch (error) {
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.textContent = 'Erro de conexão. Tente novamente.';
            }
            
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        });
    }
});