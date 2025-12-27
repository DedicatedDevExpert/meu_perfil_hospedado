<?php
// Email Configuration
return [
    'host' => 'smtp.hostinger.com',  // Hostinger SMTP server
    'username' => 'marcos@devdatascience.com',  // Your Hostinger email
    'password' => 'your-email-password',  // Your email password (consider using environment variables)
    'port' => 587,
    'encryption' => 'tls',
    'from' => [
        'email' => 'marcos@devdatascience.com',
        'name' => 'Portfólio - Contato'
    ],
    'debug' => 0, // 0 = off, 1 = client messages, 2 = client and server messages
];