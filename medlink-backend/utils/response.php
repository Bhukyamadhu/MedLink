<?php

require_once dirname(__DIR__) . '/config/env.php';

function send_cors_headers(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowedOrigin = env_value('FRONTEND_ORIGIN', 'http://localhost:5173');

    if ($origin === $allowedOrigin) {
        header("Access-Control-Allow-Origin: {$allowedOrigin}");
    } else {
        header('Access-Control-Allow-Origin: *');
    }

    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Content-Type: application/json; charset=utf-8');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function json_response(bool $success, string $message = '', mixed $data = null, int $statusCode = 200): void
{
    send_cors_headers();
    http_response_code($statusCode);
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data ?? new stdClass(),
    ], JSON_UNESCAPED_SLASHES);
    exit;
}

function get_json_input(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_response(false, 'Invalid JSON body.', null, 400);
    }

    return $decoded;
}

function sanitize_string(mixed $value): string
{
    return trim(filter_var((string) $value, FILTER_SANITIZE_FULL_SPECIAL_CHARS));
}
