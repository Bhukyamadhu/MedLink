<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Request.php';

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $hospital = require_auth();
        $stats = array_merge(
            RequestModel::statsForHospital((int) $hospital['id']),
            RequestModel::advancedStatsForHospital((int) $hospital['id'])
        );

        json_response(true, 'Request statistics loaded.', [
            'stats' => [
                'total_requests' => (int) ($stats['total_requests'] ?? 0),
                'accepted_requests' => (int) ($stats['accepted_requests'] ?? 0),
                'rejected_requests' => (int) ($stats['rejected_requests'] ?? 0),
                'pending_requests' => (int) ($stats['pending_requests'] ?? 0),
                'outgoing_requests' => (int) ($stats['outgoing_requests'] ?? 0),
                'incoming_requests' => (int) ($stats['incoming_requests'] ?? 0),
            ],
        ]);
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $requestId = (int) ($input['request_id'] ?? 0);
    $status = sanitize_string($input['status'] ?? '');

    if ($requestId <= 0 || !in_array($status, ['in_use', 'completed'], true)) {
        json_response(false, 'Request ID and status in_use/completed are required.', null, 422);
    }

    $request = RequestModel::updateLifecycle($requestId, (int) $hospital['id'], $status);
    if (!$request) {
        json_response(false, 'Request cannot be moved to the selected lifecycle state.', null, 409);
    }

    json_response(true, 'Request lifecycle updated.', ['request' => $request]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while updating request lifecycle.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
