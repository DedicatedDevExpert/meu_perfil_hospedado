<?php
// Include the email helper
require_once __DIR__ . '/../services/email/helpers.php';

// Example of processing a contact form
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = $_POST['name'] ?? '';
    $email = $_POST['email'] ?? '';
    $message = $_POST['message'] ?? '';
    
    try {
        // Create the email body
        $emailBody = "
            <h2>Novo contato do formulário</h2>
            <p><strong>Nome:</strong> {$name}</p>
            <p><strong>Email:</strong> {$email}</p>
            <p><strong>Mensagem:</strong></p>
            <p>{$message}</p>
            <p>---</p>
            <p>Este é um email automático, por favor não responda.</p>
        ";
        
        // Send the email
        $sent = send_email(
            'contato@seudominio.com', // Replace with your email
            'Novo contato do site - ' . $name,
            $emailBody
        );
        
        if ($sent) {
            $response = [
                'success' => true,
                'message' => 'Mensagem enviada com sucesso!'
            ];
        } else {
            throw new Exception('Falha ao enviar a mensagem.');
        }
        
    } catch (Exception $e) {
        $response = [
            'success' => false,
            'message' => 'Erro ao enviar a mensagem: ' . $e->getMessage()
        ];
    }
    
    // Return JSON response
    header('Content-Type: application/json');
    echo json_encode($response);
    exit;
}
?>

<!-- Example HTML Form -->
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Formulário de Contato</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
        .form-group { margin-bottom: 15px; }
        label { display: block; margin-bottom: 5px; }
        input[type="text"], input[type="email"], textarea {
            width: 100%;
            padding: 8px;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
        button { 
            background: #007bff; 
            color: white; 
            border: none; 
            padding: 10px 15px; 
            border-radius: 4px; 
            cursor: pointer; 
        }
        button:hover { background: #0056b3; }
        #response { margin-top: 15px; padding: 10px; border-radius: 4px; display: none; }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
    </style>
</head>
<body>
    <h1>Entre em Contato</h1>
    
    <form id="contactForm">
        <div class="form-group">
            <label for="name">Nome:</label>
            <input type="text" id="name" name="name" required>
        </div>
        
        <div class="form-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="form-group">
            <label for="message">Mensagem:</label>
            <textarea id="message" name="message" rows="5" required></textarea>
        </div>
        
        <button type="submit">Enviar Mensagem</button>
    </form>
    
    <div id="response"></div>
    
    <script>
    document.getElementById('contactForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        const responseDiv = document.getElementById('response');
        
        fetch('contact_form.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            responseDiv.textContent = data.message;
            responseDiv.className = data.success ? 'success' : 'error';
            responseDiv.style.display = 'block';
            
            if (data.success) {
                this.reset();
            }
        })
        .catch(error => {
            responseDiv.textContent = 'Ocorreu um erro ao processar sua solicitação.';
            responseDiv.className = 'error';
            responseDiv.style.display = 'block';
        });
    });
    </script>
</body>
</html>
