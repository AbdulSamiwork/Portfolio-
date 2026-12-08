<?php
require_once __DIR__ . '/Database.php';
require_once __DIR__ . '/Response.php';

class AuthMiddleware {
    public static function verifyAdmin() {
        $headers = function_exists('getallheaders') ? getallheaders() : [];
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if (!preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($authHeader), $matches)) {
            Response::unauthorized('A valid admin session is required.');
        }

        $db = Database::getInstance();
        if (!$db) Response::error('Authentication service is unavailable.', 503);

        $tokenHash = hash('sha256', $matches[1]);
        try {
            $stmt = $db->prepare("SELECT id, username, email, role FROM users WHERE auth_token = :token AND role = 'admin' AND auth_token_expires_at > UTC_TIMESTAMP() LIMIT 1");
            $stmt->execute([':token' => $tokenHash]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$user) Response::unauthorized('Admin session is invalid or expired.');
            return $user;
        } catch (PDOException $e) {
            error_log('[AuthMiddleware] ' . $e->getMessage());
            Response::error('Authentication service requires a database update.', 503);
        }
    }
}

function verifyAdminAuth() { return AuthMiddleware::verifyAdmin(); }
