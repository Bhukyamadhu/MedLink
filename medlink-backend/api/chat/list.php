<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/ChatMessage.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $requestId = (int) ($_GET['request_id'] ?? 0);

    if ($requestId <= 0) {
        json_response(false, 'A valid request ID is required.', null, 422);
    }

    $messages = ChatMessage::listForRequest($requestId, (int) $hospital['id']);
    json_response(true, 'Messages loaded.', ['messages' => $messages]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while loading messages.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
