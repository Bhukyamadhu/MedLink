<?php

require_once dirname(__DIR__, 2) . '/utils/response.php';

send_cors_headers();

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    if (session_status() !== PHP_SESSION_ACTIVE) {
        session_start();
    }

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }

    session_destroy();

    json_response(true, 'Logout successful.');
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error while logging out.', null, 500);
}
