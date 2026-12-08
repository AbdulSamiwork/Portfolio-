<?php
require_once __DIR__ . '/../../core/Database.php';
require_once __DIR__ . '/../../core/Response.php';
require_once __DIR__ . '/../../core/RateLimiter.php';

class AuthController {
    public static function login() {
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        if (!RateLimiter::allow('admin-login', $ip, 5, 900)) {
            header('Retry-After: 900');
            Response::error('Too many login attempts. Try again later.', 429);
        }
        $data = Response::getJsonInput();
        $username = trim((string)($data['username'] ?? ''));
        $password = (string)($data['password'] ?? '');
        if ($username === '' || $password === '' || strlen($username) > 100 || strlen($password) > 1024) {
            Response::error('Username and password are required.', 400);
        }

        $db = Database::getInstance();
        if (!$db) Response::error('Authentication service is unavailable.', 503);
        try {
            $stmt = $db->prepare("SELECT id, username, email, password_hash, role FROM users WHERE username = :username OR email = :email LIMIT 1");
            $stmt->execute([':username' => $username, ':email' => $username]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            if (!$row || $row['role'] !== 'admin' || !password_verify($password, $row['password_hash'])) {
                Response::unauthorized('Invalid username or password.');
            }

            $token = bin2hex(random_bytes(32));
            $tokenHash = hash('sha256', $token);
            $expiresAt = gmdate('Y-m-d H:i:s', time() + 8 * 60 * 60);
            $update = $db->prepare('UPDATE users SET auth_token = :token, auth_token_expires_at = :expires WHERE id = :id');
            $update->execute([':token' => $tokenHash, ':expires' => $expiresAt, ':id' => $row['id']]);

            Response::json([
                'status' => 'success',
                'message' => 'Admin authentication successful.',
                'token' => $token,
                'expiresAt' => gmdate('c', strtotime($expiresAt)),
                'user' => ['id' => $row['id'], 'username' => $row['username'], 'email' => $row['email'], 'role' => $row['role']]
            ]);
        } catch (PDOException $e) {
            error_log('[AuthController] ' . $e->getMessage());
            Response::error('Authentication service requires a database update.', 503);
        }
    }

    public static function logout() {
        $headers = function_exists('getallheaders') ? getallheaders() : [];
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (preg_match('/^Bearer\s+([a-f0-9]{64})$/i', trim($authHeader), $matches)) {
            $db = Database::getInstance();
            if (!$db) Response::error('Authentication service is unavailable.', 503);
            $stmt = $db->prepare('UPDATE users SET auth_token = NULL, auth_token_expires_at = NULL WHERE auth_token = :token');
            $stmt->execute([':token' => hash('sha256', $matches[1])]);
        }
        Response::success(null, 'Admin logged out successfully.');
    }
}
