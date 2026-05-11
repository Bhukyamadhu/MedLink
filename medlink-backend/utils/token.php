<?php

require_once dirname(__DIR__) . '/config/env.php';

function base64url_encode(string $value): string
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function base64url_decode(string $value): string|false
{
    return base64_decode(strtr($value, '-_', '+/'));
}

function create_auth_token(array $payload): string
{
    $payload['exp'] = time() + (60 * 60 * 24);
    $body = base64url_encode(json_encode($payload, JSON_UNESCAPED_SLASHES));
    $secret = env_value('APP_SECRET', 'change_this_long_random_secret');
    $signature = hash_hmac('sha256', $body, $secret);

    return "{$body}.{$signature}";
}

function verify_auth_token(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }

    [$body, $signature] = $parts;
    $secret = env_value('APP_SECRET', 'change_this_long_random_secret');
    $expected = hash_hmac('sha256', $body, $secret);

    if (!hash_equals($expected, $signature)) {
        return null;
    }

    $decoded = json_decode(base64url_decode($body) ?: '', true);
    if (!is_array($decoded) || ($decoded['exp'] ?? 0) < time()) {
        return null;
    }

    return $decoded;
}
