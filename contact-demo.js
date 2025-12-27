document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    const messageDiv = document.getElementById('form-message');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nome = form.querySelector('input[name="nome"]').value;
            const email = form.querySelector('input[name="email"]').value;
            const mensagem = form.querySelector('textarea[name="mensagem"]').value;
            
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Enviando...';
            
            // Simula envio
            setTimeout(() => {
                messageDiv.style.display = 'block';
                messageDiv.className = 'form-message success';
                messageDiv.innerHTML = `
                    <strong>Mensagem recebida!</strong><br>
                    Nome: ${nome}<br>
                    Email: ${email}<br>
                    Mensagem: ${mensagem}<br><br>
                    <small>Para funcionar completamente, configure um servidor web com PHP.</small>
                `;
                
                form.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<span>Enviar Mensagem</span>';
            }, 1000);
        });
    }
});