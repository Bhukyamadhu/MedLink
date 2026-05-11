<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/DirectMessage.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $receiverId = (int) ($input['receiver_id'] ?? 0);
    $message = sanitize_string($input['message'] ?? '');

    if ($receiverId <= 0 || $message === '') {
        json_response(false, 'Receiver and message are required.', null, 422);
    }

    $created = DirectMessage::create((int) $hospital['id'], $receiverId, $message);
    if (!$created) {
        json_response(false, 'Message could not be sent.', null, 409);
    }

    json_response(true, 'Message sent.', ['message' => $created], 201);
} catch (PDOException $exception) {
    json_response(false, 'Database error while sending message.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
