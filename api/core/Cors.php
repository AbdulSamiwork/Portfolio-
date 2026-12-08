<?php
require_once __DIR__ . '/EnvLoader.php';

/** Explicit origin policy shared by every API route. */
class Cors {
    public static function handle() {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        EnvLoader::load();

        $configured = EnvLoader::get('CORS_ALLOWED_ORIGINS', 'https://abdulsami.tech,http://localhost:5173,http://127.0.0.1:5173');
        $allowed = array_filter(array_map('trim', explode(',', $configured)));
        if ($origin !== '' && !in_array($origin, $allowed, true)) {
            http_response_code(403);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['status' => 'error', 'message' => 'Origin is not allowed.']);
            exit();
        }

        if ($origin !== '') {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Vary: Origin');
        }
        header('Access-Control-Allow-Methods: GET, HEAD, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
        header('Access-Control-Max-Age: 600');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('Permissions-Policy: camera=(), microphone=(), geolocation=()');

        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
            http_response_code(204);
            exit();
        }
    }
}

Cors::handle();
