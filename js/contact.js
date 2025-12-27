// Formulário de Contato
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const form = e.target;
            const formData = new FormData(form);
            const messageDiv = document.getElementById('form-message');
            const submitBtn = form.querySelector('button[type="submit"]');
            
            // Mostrar estado de carregamento
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span>Enviando...</span>';
            messageDiv.style.display = 'none';
            
            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: formData
                });
                
                const responseText = await response.text();
                console.log('Resposta do servidor:', responseText);
                
                let data;
                try {
                    data = JSON.parse(responseText);
                } catch (parseError) {
                    console.error('Erro ao fazer parse da resposta:', parseError);
                    throw new Error('Resposta inválida do servidor: ' + responseText.substring(0, 100));
                }
                
                // Mostrar mensagem
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message ' + (data.success ? 'success' : 'error');
                messageDiv.textContent = data.message;
                
                if (data.success) {
                    form.reset();
                }
                
            } catch (error) {
                console.error('Erro no envio:', error);
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message error';
                messageDiv.textContent = 'Erro ao enviar mensagem: ' + error.message;
            } finally {
                // Restaurar botão
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Enviar Mensagem</span>';
            }
        });
    }
});