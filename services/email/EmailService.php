<?php
namespace Services\Email;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

class EmailService {
    private $mailer;
    private $config;
    
    public function __construct() {
        // Load PHPMailer classes
        require_once __DIR__ . '/../../vendor/autoload.php';
        
        $this->config = require __DIR__ . '/config.php';
        $this->mailer = new PHPMailer(true);
        
        $this->configureMailer();
    }
    
    private function configureMailer() {
        try {
            // Server settings
            $this->mailer->isSMTP();
            $this->mailer->Host = $this->config['host'];
            $this->mailer->SMTPAuth = true;
            $this->mailer->Username = $this->config['username'];
            $this->mailer->Password = $this->config['password'];
            $this->mailer->SMTPSecure = $this->config['encryption'];
            $this->mailer->Port = $this->config['port'];
            $this->mailer->CharSet = 'UTF-8';
            
            // Enable debug if needed
            $this->mailer->SMTPDebug = $this->config['debug'];
            
            // Set default from
            $this->mailer->setFrom(
                $this->config['from']['email'],
                $this->config['from']['name']
            );
            
        } catch (Exception $e) {
            throw new \Exception("Failed to configure mailer: " . $e->getMessage());
        }
    }
    
    /**
     * Send an email
     * 
     * @param string|array $to Email address or [email => name]
     * @param string $subject Email subject
     * @param string $body Email body (HTML)
     * @param string|null $altBody Plain text version (optional)
     * @param array $attachments Array of file paths to attach
     * @return bool True on success
     * @throws \Exception On failure
     */
    public function send($to, $subject, $body, $altBody = null, $attachments = []) {
        try {
            // Clear all addresses and attachments for new email
            $this->mailer->clearAddresses();
            $this->mailer->clearAttachments();
            
            // Add recipient
            if (is_array($to)) {
                $email = key($to);
                $name = current($to);
                $this->mailer->addAddress($email, $name);
            } else {
                $this->mailer->addAddress($to);
            }
            
            // Set email content
            $this->mailer->isHTML(true);
            $this->mailer->Subject = $subject;
            $this->mailer->Body = $body;
            $this->mailer->AltBody = $altBody ?? strip_tags($body);
            
            // Add attachments if any
            foreach ($attachments as $attachment) {
                if (file_exists($attachment)) {
                    $this->mailer->addAttachment($attachment);
                }
            }
            
            // Send the email
            $this->mailer->send();
            return true;
            
        } catch (Exception $e) {
            throw new \Exception("Failed to send email: " . $this->mailer->ErrorInfo);
        }
    }
    
    /**
     * Get the PHPMailer instance for advanced usage
     * 
     * @return PHPMailer
     */
    public function getMailer() {
        return $this->mailer;
    }
}
