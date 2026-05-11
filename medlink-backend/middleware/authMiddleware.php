<?php

require_once dirname(__DIR__) . '/utils/response.php';
require_once dirname(__DIR__) . '/utils/token.php';
require_once dirname(__DIR__) . '/models/Hospital.php';

function require_auth(): array
{
    send_cors_headers();

    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!$header && function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        $header = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    }

    if (!preg_match('/Bearer\s+(.+)/i', $header, $matches)) {
        json_response(false, 'Unauthorized. Missing bearer token.', null, 401);
    }

    $payload = verify_auth_token($matches[1]);
    if (!$payload || empty($payload['hospital_id'])) {
        json_response(false, 'Unauthorized. Invalid or expired token.', null, 401);
    }

    $hospital = Hospital::findById((int) $payload['hospital_id']);
    if (!$hospital) {
        json_response(false, 'Unauthorized. Hospital account not found.', null, 401);
    }

    return $hospital;
}
