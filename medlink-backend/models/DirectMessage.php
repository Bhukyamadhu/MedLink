<?php

require_once dirname(__DIR__) . '/config/db.php';
require_once dirname(__DIR__) . '/models/Notification.php';

class DirectMessage
{
    private static bool $tableReady = false;

    private static function ensureTable(): void
    {
        if (self::$tableReady) {
            return;
        }

        Database::connect()->exec(
            "CREATE TABLE IF NOT EXISTS messages (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                sender_id INT UNSIGNED NOT NULL,
                receiver_id INT UNSIGNED NOT NULL,
                message TEXT NOT NULL,
                is_read TINYINT(1) NOT NULL DEFAULT 0,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_messages_sender
                    FOREIGN KEY (sender_id) REFERENCES hospitals(id)
                    ON DELETE CASCADE,
                CONSTRAINT fk_messages_receiver
                    FOREIGN KEY (receiver_id) REFERENCES hospitals(id)
                    ON DELETE CASCADE,
                INDEX idx_messages_pair (sender_id, receiver_id, created_at),
                INDEX idx_messages_receiver_read (receiver_id, is_read)
            ) ENGINE=InnoDB"
        );

        self::$tableReady = true;
    }

    public static function create(int $senderId, int $receiverId, string $message): ?array
    {
        self::ensureTable();

        if ($senderId === $receiverId) {
            return null;
        }

        $db = Database::connect();
        $hospitalStmt = $db->prepare('SELECT id, name FROM hospitals WHERE id IN (?, ?)');
        $hospitalStmt->execute([$senderId, $receiverId]);
        if (count($hospitalStmt->fetchAll()) !== 2) {
            return null;
        }

        $stmt = $db->prepare(
            'INSERT INTO messages (sender_id, receiver_id, message)
             VALUES (?, ?, ?)'
        );
        $stmt->execute([$senderId, $receiverId, $message]);

        $created = self::findById((int) $db->lastInsertId());
        if ($created) {
            Notification::create(
                $receiverId,
                "{$created['sender_name']} sent you a new message.",
                'message_received'
            );
        }

        return $created;
    }

    public static function findById(int $id): ?array
    {
        self::ensureTable();

        $stmt = Database::connect()->prepare(
            'SELECT m.id, m.sender_id, m.receiver_id, m.message, m.is_read, m.created_at,
                    sender.name AS sender_name, receiver.name AS receiver_name
             FROM messages m
             INNER JOIN hospitals sender ON sender.id = m.sender_id
             INNER JOIN hospitals receiver ON receiver.id = m.receiver_id
             WHERE m.id = ?
             LIMIT 1'
        );
        $stmt->execute([$id]);
        $message = $stmt->fetch();

        return $message ?: null;
    }

    public static function listBetween(int $hospitalId, int $peerId): array
    {
        self::ensureTable();

        $markReadStmt = Database::connect()->prepare(
            'UPDATE messages SET is_read = 1 WHERE sender_id = ? AND receiver_id = ?'
        );
        $markReadStmt->execute([$peerId, $hospitalId]);

        $stmt = Database::connect()->prepare(
            'SELECT m.id, m.sender_id, m.receiver_id, m.message, m.is_read, m.created_at,
                    sender.name AS sender_name, receiver.name AS receiver_name
             FROM messages m
             INNER JOIN hospitals sender ON sender.id = m.sender_id
             INNER JOIN hospitals receiver ON receiver.id = m.receiver_id
             WHERE (m.sender_id = :hospital_a AND m.receiver_id = :hospital_b)
                OR (m.sender_id = :hospital_b2 AND m.receiver_id = :hospital_a2)
             ORDER BY m.created_at ASC'
        );
        $stmt->execute([
            'hospital_a' => $hospitalId,
            'hospital_b' => $peerId,
            'hospital_b2' => $peerId,
            'hospital_a2' => $hospitalId,
        ]);

        return $stmt->fetchAll();
    }
}
