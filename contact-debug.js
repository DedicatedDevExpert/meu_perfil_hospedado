document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    const messageDiv = document.getElementById('form-message');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Enviando...';
            
            const formData = new FormData(form);
            
            fetch('contact.php', {
                method: 'POST',
                body: formData
            })
            .then(response => response.text())
            .then(text => {
                console.log('Resposta do servidor:', text);
                
                try {
                    const data = JSON.parse(text);
                    messageDiv.style.display = 'block';
                    messageDiv.className = 'form-message ' + (data.success ? 'success' : 'error');
                    messageDiv.textContent = data.message;
                    
                    if (data.success) form.reset();
                } catch (e) {
                    messageDiv.style.display = 'block';
                    messageDiv.className = 'form-message error';
                    messageDiv.innerHTML = 'Erro do servidor:<br>' + text.substring(0, 200);
                }
            })
            .catch(error => {
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.textContent = 'Erro: ' + error.message;
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Enviar Mensagem</span>';
            });
        });
    }
});