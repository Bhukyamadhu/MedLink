<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Hospital.php';
require_once dirname(__DIR__, 2) . '/models/Resource.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    $input = get_json_input();
    $name = sanitize_string($input['name'] ?? '');
    $email = filter_var(trim((string) ($input['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    $contact = sanitize_string($input['contact'] ?? '');
    $location = sanitize_string($input['location'] ?? '');
    $resourcePreferences = $input['resource_preferences'] ?? [];
    $notificationPreferences = $input['notification_preferences'] ?? [];

    if ($name === '' || !$email || $location === '') {
        json_response(false, 'Hospital name, valid email, and location are required.', null, 422);
    }

    if ($contact !== '' && !preg_match('/^[0-9+\-\s()]{7,40}$/', $contact)) {
        json_response(false, 'Contact number format is invalid.', null, 422);
    }

    $existing = Hospital::findByEmail($email);
    if ($existing && (int) $existing['id'] !== (int) $hospital['id']) {
        json_response(false, 'Email is already used by another hospital.', null, 409);
    }

    $resources = [];
    foreach (Resource::TYPES as $type) {
        $resources[$type] = max(0, (int) ($resourcePreferences[$type] ?? 0));
    }

    $profile = Hospital::updateProfile((int) $hospital['id'], [
        'name' => $name,
        'email' => $email,
        'contact' => $contact,
        'location' => $location,
        'resource_preferences' => $resources,
        'notification_preferences' => [
            'messages' => !empty($notificationPreferences['messages']),
            'requests' => !empty($notificationPreferences['requests']),
            'returns' => !empty($notificationPreferences['returns']),
        ],
    ]);
    $updatedResources = Resource::update((int) $hospital['id'], $resources);

    json_response(true, 'Profile updated.', [
        'profile' => $profile,
        'resources' => $updatedResources,
    ]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while updating profile.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
