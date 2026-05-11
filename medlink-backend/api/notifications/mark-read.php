<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Notification.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $notificationId = isset($input['notification_id']) ? (int) $input['notification_id'] : null;

    $updated = Notification::markAsRead((int) $hospital['id'], $notificationId);
    json_response(true, 'Notifications marked as read.', ['updated' => $updated]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while updating notifications.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
