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
            .then(response => {
                console.log('Status:', response.status);
                return response.text();
            })
            .then(text => {
                console.log('Resposta completa:', text);
                
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.innerHTML = '<strong>Resposta do servidor:</strong><br><pre>' + text + '</pre>';
            })
            .catch(error => {
                console.log('Erro fetch:', error);
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.textContent = 'Erro de rede: ' + error.message;
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Enviar Mensagem</span>';
            });
        });
    }
});