<?php
require_once __DIR__ . '/../../core/Database.php';
require_once __DIR__ . '/../../core/Response.php';
require_once __DIR__ . '/../../core/AuthMiddleware.php';
require_once __DIR__ . '/../../core/RateLimiter.php';

class MessagesController {
    public static function handle() {
        $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
        $data = Response::getJsonInput();
        $db = Database::getInstance();

        if ($method === 'POST') {
            $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
            if (!RateLimiter::allow('contact-form', $ip, 3, 600)) {
                header('Retry-After: 600');
                Response::error('Too many messages were sent. Please try again later.', 429);
            }
            if (!empty($data['website'])) Response::error('Unable to process this submission.', 400);
            $name = trim(strip_tags((string)($data['name'] ?? '')));
            $email = trim((string)($data['email'] ?? ''));
            $subject = trim(strip_tags((string)($data['subject'] ?? 'General Inquiry')));
            $message = trim(strip_tags((string)($data['message'] ?? '')));
            if ($name === '' || $email === '' || $message === '') Response::error('Name, email, and message are required.', 400);
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) Response::error('Please provide a valid email address.', 400);
            if (strlen($name) > 100 || strlen($email) > 150 || strlen($subject) > 200 || strlen($message) > 5000) {
                Response::error('One or more fields exceed the permitted length.', 400);
            }
            if (!$db) Response::error('Message service is temporarily unavailable. Please try again later.', 503);
            try {
                $stmt = $db->prepare('INSERT INTO portfolio_messages (name, email, subject, message, created_at, is_read, is_starred) VALUES (:name, :email, :subject, :message, UTC_TIMESTAMP(), 0, 0)');
                $stmt->execute([':name' => $name, ':email' => $email, ':subject' => $subject, ':message' => $message]);
                Response::json(['status' => 'success', 'message' => 'Your message was received.', 'data' => ['id' => $db->lastInsertId()]], 201);
            } catch (PDOException $e) {
                error_log('[MessagesController] ' . $e->getMessage());
                Response::error('Your message could not be saved. Please try again later.', 500);
            }
        }

        AuthMiddleware::verifyAdmin();
        if (!$db) Response::error('Message service is temporarily unavailable.', 503);
        try {
            if ($method === 'GET') {
                $stmt = $db->query('SELECT id, name, email, subject, message, created_at as date, is_read as `read`, is_starred as starred FROM portfolio_messages ORDER BY created_at DESC');
                Response::success($stmt->fetchAll(PDO::FETCH_ASSOC));
            }
            $id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: ($data['id'] ?? null);
            if (!filter_var($id, FILTER_VALIDATE_INT) || (int)$id < 1) Response::error('A valid message id is required.', 400);
            if ($method === 'DELETE') {
                $stmt = $db->prepare('DELETE FROM portfolio_messages WHERE id = :id');
                $stmt->execute([':id' => $id]);
                if ($stmt->rowCount() !== 1) Response::notFound('Message not found.');
                Response::success(null, 'Message deleted successfully.');
            }
            if ($method === 'PUT') {
                $updates = [];
                $params = [':id' => $id];
                foreach (['read' => 'is_read', 'starred' => 'is_starred'] as $key => $column) {
                    if (array_key_exists($key, $data)) {
                        if (!in_array($data[$key], [true, false, 0, 1, '0', '1'], true)) Response::error('Invalid message status value.', 400);
                        $updates[] = "$column = :$key";
                        $params[":$key"] = (int)(bool)$data[$key];
                    }
                }
                if (!$updates) Response::error('No message status fields were provided.', 400);
                $stmt = $db->prepare('UPDATE portfolio_messages SET ' . implode(', ', $updates) . ' WHERE id = :id');
                $stmt->execute($params);
                Response::success(null, 'Message status updated.');
            }
            Response::error('Unsupported HTTP method.', 405);
        } catch (PDOException $e) {
            error_log('[MessagesController] ' . $e->getMessage());
            Response::error('Unable to process message request.', 500);
        }
    }
}
