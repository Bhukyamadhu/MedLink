<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Hospital.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $hospitals = Hospital::listAll((int) $hospital['id']);

    json_response(true, 'Hospitals loaded.', ['hospitals' => $hospitals]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while loading hospitals.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
