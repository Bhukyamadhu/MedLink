<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Resource.php';
require_once dirname(__DIR__, 2) . '/models/Notification.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $resourceValues = [];

    foreach (Resource::TYPES as $type) {
        if (!isset($input[$type]) || !is_numeric($input[$type]) || (int) $input[$type] < 0) {
            json_response(false, "{$type} must be a non-negative number.", null, 422);
        }
        $resourceValues[$type] = (int) $input[$type];
    }

    $resources = Resource::update((int) $hospital['id'], $resourceValues);
    Notification::create((int) $hospital['id'], 'Resource availability was updated.', 'resource_update');
    json_response(true, 'Resources updated successfully.', ['resources' => $resources]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while updating resources.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
