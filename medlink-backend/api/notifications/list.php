<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Notification.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $hospitalId = (int) $hospital['id'];

    json_response(true, 'Notifications loaded.', [
        'notifications' => Notification::listForHospital($hospitalId),
        'unread_count' => Notification::unreadCount($hospitalId),
    ]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while loading notifications.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
