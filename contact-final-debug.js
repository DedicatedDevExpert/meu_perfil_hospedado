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
                console.log('HTTP Status:', response.status);
                console.log('Content-Type:', response.headers.get('content-type'));
                return response.text();
            })
            .then(serverResponse => {
                console.log('Servidor retornou:', serverResponse);
                
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.innerHTML = 'SERVIDOR DISSE:<br>' + serverResponse;
            })
            .catch(networkError => {
                console.log('Erro de rede:', networkError);
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.textContent = 'ERRO DE REDE: ' + networkError.message;
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Enviar Mensagem</span>';
            });
        });
    }
});