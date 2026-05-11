<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Resource.php';
require_once dirname(__DIR__, 2) . '/models/Request.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $resources = Resource::getForHospital((int) $hospital['id']);
    $stats = RequestModel::statsForHospital((int) $hospital['id']);

    json_response(true, 'Resources loaded.', [
        'resources' => $resources,
        'stats' => $stats,
    ]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while loading resources.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
