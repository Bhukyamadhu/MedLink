<?php

require_once dirname(__DIR__, 2) . '/utils/response.php';
require_once dirname(__DIR__, 2) . '/utils/token.php';
require_once dirname(__DIR__, 2) . '/models/Hospital.php';

send_cors_headers();

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $input = get_json_input();
    $email = filter_var(trim((string) ($input['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string) ($input['password'] ?? '');

    if (!$email || $password === '') {
        json_response(false, 'Valid email and password are required.', null, 422);
    }

    $hospitalWithPassword = Hospital::findByEmail($email);
    if (!$hospitalWithPassword || !password_verify($password, $hospitalWithPassword['password'])) {
        json_response(false, 'Invalid email or password.', null, 401);
    }

    $hospital = Hospital::findById((int) $hospitalWithPassword['id']);
    $token = create_auth_token(['hospital_id' => (int) $hospital['id'], 'email' => $hospital['email']]);

    json_response(true, 'Login successful.', [
        'token' => $token,
        'hospital' => $hospital,
    ]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while logging in.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
