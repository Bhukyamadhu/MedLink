<?php

require_once dirname(__DIR__, 2) . '/middleware/authMiddleware.php';
require_once dirname(__DIR__, 2) . '/models/Hospital.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(false, 'Method not allowed.', null, 405);
    }

    $hospital = require_auth();
    if (empty($_FILES['profile_image']) || $_FILES['profile_image']['error'] !== UPLOAD_ERR_OK) {
        json_response(false, 'Profile image upload failed.', null, 422);
    }

    $file = $_FILES['profile_image'];
    if ($file['size'] > 2 * 1024 * 1024) {
        json_response(false, 'Profile image must be 2MB or smaller.', null, 422);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $extensions = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    if (!isset($extensions[$mime])) {
        json_response(false, 'Only JPG, PNG, and WEBP images are supported.', null, 422);
    }

    $uploadDir = dirname(__DIR__, 2) . '/uploads/profile_images';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0775, true);
    }

    $filename = 'hospital_' . (int) $hospital['id'] . '_' . bin2hex(random_bytes(8)) . '.' . $extensions[$mime];
    $destination = $uploadDir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        json_response(false, 'Unable to store uploaded image.', null, 500);
    }

    $relativePath = '/uploads/profile_images/' . $filename;
    $profile = Hospital::updateProfileImage((int) $hospital['id'], $relativePath);

    json_response(true, 'Profile image updated.', [
        'profile' => $profile,
        'profile_image_url' => $relativePath,
    ]);
} catch (PDOException $exception) {
    json_response(false, 'Database error while uploading image.', null, 500);
} catch (Throwable $exception) {
    json_response(false, 'Unexpected server error.', null, 500);
}
