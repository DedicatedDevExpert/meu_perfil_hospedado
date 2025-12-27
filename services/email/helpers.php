<?php
/**
 * Helper function to send emails easily
 * 
 * @param string|array $to Email address or [email => name]
 * @param string $subject Email subject
 * @param string $body Email body (HTML)
 * @param string|null $altBody Plain text version (optional)
 * @param array $attachments Array of file paths to attach
 * @return bool True on success
 * @throws \Exception On failure
 */
function send_email($to, $subject, $body, $altBody = null, $attachments = []) {
    $emailService = new \Services\Email\EmailService();
    return $emailService->send($to, $subject, $body, $altBody, $attachments);
}

/**
 * Get a pre-configured EmailService instance
 * 
 * @return \Services\Email\EmailService
 */
function email_service() {
    return new \Services\Email\EmailService();
}
