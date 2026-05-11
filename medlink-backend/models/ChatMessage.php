<?php

require_once dirname(__DIR__) . '/config/db.php';
require_once dirname(__DIR__) . '/models/Notification.php';

class ChatMessage
{
    private static bool $tableReady = false;

    private static function ensureTable(): void
    {
        if (self::$tableReady) {
            return;
        }

        Database::connect()->exec(
            "CREATE TABLE IF NOT EXISTS request_messages (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                request_id INT UNSIGNED NOT NULL,
                sender_hospital_id INT UNSIGNED NOT NULL,
                message TEXT NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_request_messages_request
                    FOREIGN KEY (request_id) REFERENCES requests(id)
                    ON DELETE CASCADE,
                CONSTRAINT fk_request_messages_sender
                    FOREIGN KEY (sender_hospital_id) REFERENCES hospitals(id)
                    ON DELETE CASCADE,
                INDEX idx_request_messages_request (request_id, created_at)
            ) ENGINE=InnoDB"
        );

        self::$tableReady = true;
    }

    public static function create(int $requestId, int $senderHospitalId, string $message): ?array
    {
        self::ensureTable();

        $db = Database::connect();
        $accessStmt = $db->prepare(
            'SELECT id FROM requests
             WHERE id = ? AND status IN ("accepted", "in_use")
               AND (from_hospital = ? OR to_hospital = ?)
             LIMIT 1'
        );
        $accessStmt->execute([$requestId, $senderHospitalId, $senderHospitalId]);

        $request = $accessStmt->fetch();
        if (!$request) {
            return null;
        }

        $stmt = $db->prepare(
            'INSERT INTO request_messages (request_id, sender_hospital_id, message)
             VALUES (?, ?, ?)'
        );
        $stmt->execute([$requestId, $senderHospitalId, $message]);

        $created = self::findById((int) $db->lastInsertId());
        if ($created) {
            $requestStmt = $db->prepare('SELECT from_hospital, to_hospital FROM requests WHERE id = ? LIMIT 1');
            $requestStmt->execute([$requestId]);
            $requestRow = $requestStmt->fetch();
            $receiverId = (int) $requestRow['from_hospital'] === $senderHospitalId
                ? (int) $requestRow['to_hospital']
                : (int) $requestRow['from_hospital'];
            Notification::create($receiverId, "{$created['sender_name']} sent a request chat message.", 'message_received');
        }

        return $created;
    }

    public static function findById(int $id): ?array
    {
        self::ensureTable();

        $stmt = Database::connect()->prepare(
            'SELECT m.id, m.request_id, m.sender_hospital_id, m.message, m.created_at,
                    h.name AS sender_name
             FROM request_messages m
             INNER JOIN hospitals h ON h.id = m.sender_hospital_id
             WHERE m.id = ?
             LIMIT 1'
        );
        $stmt->execute([$id]);
        $message = $stmt->fetch();

        return $message ?: null;
    }

    public static function listForRequest(int $requestId, int $hospitalId): array
    {
        self::ensureTable();

        $accessStmt = Database::connect()->prepare(
            'SELECT id FROM requests
             WHERE id = ? AND status IN ("accepted", "in_use")
               AND (from_hospital = ? OR to_hospital = ?)
             LIMIT 1'
        );
        $accessStmt->execute([$requestId, $hospitalId, $hospitalId]);

        if (!$accessStmt->fetch()) {
            return [];
        }

        $stmt = Database::connect()->prepare(
            'SELECT m.id, m.request_id, m.sender_hospital_id, m.message, m.created_at,
                    h.name AS sender_name
             FROM request_messages m
             INNER JOIN hospitals h ON h.id = m.sender_hospital_id
             WHERE m.request_id = ?
             ORDER BY m.created_at ASC'
        );
        $stmt->execute([$requestId]);

        return $stmt->fetchAll();
    }
}
