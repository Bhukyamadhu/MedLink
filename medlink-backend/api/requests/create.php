<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Resource.php';
require_once dirname(__DIR__, 2) . '/models/Request.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $resourceType = sanitize_string($input['resource_type'] ?? '');
    $quantity = (int) ($input['quantity'] ?? 0);
    $toHospitalIds = $input['to_hospital_ids'] ?? [];

    if (!in_array($resourceType, Resource::TYPES, true) || $quantity <= 0) {
        json_response(false, 'A valid resource type and positive quantity are required.', null, 422);
    }

    if (is_array($toHospitalIds) && count($toHospitalIds) > 0) {
        $requests = RequestModel::createMany((int) $hospital['id'], $toHospitalIds, $resourceType, $quantity);
        if (count($requests) === 0) {
            json_response(false, 'Select at least one valid receiving hospital.', null, 422);
        }

        json_response(true, 'Requests sent successfully.', [
            'requests' => $requests,
            'sent_count' => count($requests),
        ], 201);
    }

    $match = Resource::findBestMatch((int) $hospital['id'], $resourceType, $quantity, $hospital['location']);
    if (!$match) {
        json_response(false, 'No matching hospital currently has enough resources.', null, 404);
    }

    $requests = RequestModel::createMany((int) $hospital['id'], [(int) $match['id']], $resourceType, $quantity);
    json_response(true, 'Request created and matched successfully.', [
        'request' => $requests[0] ?? null,
        'requests' => $requests,
        'matched_hospital' => $match,
    ], 201);
} catch (PDOException $exception) {
    json_response(false, 'Database error while creating request.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
