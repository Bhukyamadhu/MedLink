<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Hospital.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $oldPassword = (string) ($input['old_password'] ?? '');
    $newPassword = (string) ($input['new_password'] ?? '');

    if ($oldPassword === '' || strlen($newPassword) < 8) {
        json_response(false, 'Old password and a new password of at least 8 characters are required.', null, 422);
    }

    if (!Hospital::changePassword((int) $hospital['id'], $oldPassword, $newPassword)) {
        json_response(false, 'Old password is incorrect.', null, 409);
    }

    json_response(true, 'Password changed.');
} catch (PDOException $exception) {
    json_response(false, 'Database error while changing password.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
