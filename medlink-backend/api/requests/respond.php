<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Request.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $requestId = (int) ($input['request_id'] ?? 0);
    $status = sanitize_string($input['status'] ?? '');

    if ($requestId <= 0 || !in_array($status, ['accepted', 'rejected'], true)) {
        json_response(false, 'Request ID and status accepted/rejected are required.', null, 422);
    }

    $request = RequestModel::respond($requestId, (int) $hospital['id'], $status);
    if (!$request) {
        json_response(false, 'Request cannot be updated. It may not be pending or resources may be unavailable.', null, 409);
    }

    json_response(true, "Request {$status}.", ['request' => $request]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while responding to request.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
