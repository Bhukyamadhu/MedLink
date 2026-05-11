<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/ChatMessage.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $requestId = (int) ($input['request_id'] ?? 0);
    $message = sanitize_string($input['message'] ?? '');

    if ($requestId <= 0 || $message === '') {
        json_response(false, 'Request ID and message are required.', null, 422);
    }

    $chatMessage = ChatMessage::create($requestId, (int) $hospital['id'], $message);
    if (!$chatMessage) {
        json_response(false, 'Chat is available only for accepted requests.', null, 409);
    }

    json_response(true, 'Message sent.', ['message' => $chatMessage], 201);
} catch (PDOException $exception) {
    json_response(false, 'Database error while sending message.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
