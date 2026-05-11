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
    $name = sanitize_string($input['name'] ?? '');
    $email = filter_var(trim((string) ($input['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $password = (string) ($input['password'] ?? '');
    $location = sanitize_string($input['location'] ?? '');

    if ($name === '' || !$email || strlen($password) < 6 || $location === '') {
        json_response(false, 'Name, valid email, location, and a 6+ character password are required.', null, 422);
    }

    if (Hospital::findByEmail($email)) {
        json_response(false, 'A hospital with this email already exists.', null, 409);
    }

    $hospital = Hospital::create($name, $email, $password, $location);
    $token = create_auth_token(['hospital_id' => (int) $hospital['id'], 'email' => $hospital['email']]);

    json_response(true, 'Hospital registered successfully.', [
        'token' => $token,
        'hospital' => $hospital,
    ], 201);
} catch (PDOException $exception) {
    json_response(false, 'Database error while registering hospital.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
