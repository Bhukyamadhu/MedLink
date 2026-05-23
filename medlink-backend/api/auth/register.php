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
    $rawEmail = trim((string) ($input['email'] ?? ''));
    $email = filter_var($rawEmail, FILTER_VALIDATE_EMAIL);
    $password = (string) ($input['password'] ?? '');
    $location = sanitize_string($input['location'] ?? '');

    if ($name === '') {
        json_response(false, 'Hospital name is required.', null, 422);
    }

    if (preg_match('/\d/', $name)) {
        json_response(false, 'Hospital name cannot contain numeric values.', null, 422);
    }

    if (!preg_match('/^(?=.*[A-Za-z])[A-Za-z .-]+$/', $name)) {
        json_response(false, 'Hospital name may contain only alphabets, spaces, dots, and hyphens.', null, 422);
    }

    if (!$email) {
        json_response(false, 'Please enter a valid email.', null, 422);
    }

    if ($location === '') {
        json_response(false, 'Location is required.', null, 422);
    }

    if (strlen($password) < 8) {
        json_response(false, 'Password must contain at least 8 characters.', null, 422);
    }

    if (!preg_match('/[A-Z]/', $password) || !preg_match('/[a-z]/', $password) || !preg_match('/\d/', $password)) {
        json_response(false, 'Password must contain uppercase, lowercase, and numeric characters.', null, 422);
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
