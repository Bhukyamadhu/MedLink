<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Request.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $requests = RequestModel::listForHospital((int) $hospital['id']);
    $stats = array_merge(
        RequestModel::statsForHospital((int) $hospital['id']),
        RequestModel::advancedStatsForHospital((int) $hospital['id'])
    );

    json_response(true, 'Requests loaded.', [
        'requests' => $requests,
        'stats' => $stats,
    ]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while loading requests.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
