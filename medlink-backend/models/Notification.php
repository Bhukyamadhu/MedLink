<?php

require_once dirname(__DIR__) . '/config/db.php';

class Notification
{
    private static bool $tableReady = false;

    private static function ensureTable(): void
    {
        if (self::$tableReady) {
            return;
        }

        Database::connect()->exec(
            "CREATE TABLE IF NOT EXISTS notifications (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                hospital_id INT UNSIGNED NOT NULL,
                message VARCHAR(255) NOT NULL,
                type VARCHAR(40) NOT NULL DEFAULT 'system',
                is_read TINYINT(1) NOT NULL DEFAULT 0,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                CONSTRAINT fk_notifications_hospital
                    FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
                    ON DELETE CASCADE,
                INDEX idx_notifications_hospital_read (hospital_id, is_read),
                INDEX idx_notifications_created_at (created_at)
            ) ENGINE=InnoDB"
        );

        Database::connect()->exec("ALTER TABLE notifications MODIFY type VARCHAR(40) NOT NULL DEFAULT 'system'");

        self::$tableReady = true;
    }

    public static function create(int $hospitalId, string $message, string $type = 'system'): void
    {
        self::ensureTable();

        $stmt = Database::connect()->prepare(
            'INSERT INTO notifications (hospital_id, message, type, is_read)
             VALUES (?, ?, ?, 0)'
        );
        $stmt->execute([$hospitalId, $message, $type]);
    }

    public static function listForHospital(int $hospitalId): array
    {
        self::ensureTable();

        $stmt = Database::connect()->prepare(
            'SELECT id, hospital_id, message, type, is_read, created_at
             FROM notifications
             WHERE hospital_id = ?
             ORDER BY created_at DESC
             LIMIT 30'
        );
        $stmt->execute([$hospitalId]);

        return $stmt->fetchAll();
    }

    public static function unreadCount(int $hospitalId): int
    {
        self::ensureTable();

        $stmt = Database::connect()->prepare(
            'SELECT COUNT(*) AS unread_count
             FROM notifications
             WHERE hospital_id = ? AND is_read = 0'
        );
        $stmt->execute([$hospitalId]);
        $row = $stmt->fetch() ?: [];

        return (int) ($row['unread_count'] ?? 0);
    }

    public static function markAsRead(int $hospitalId, ?int $notificationId = null): int
    {
        self::ensureTable();

        if ($notificationId !== null) {
            $stmt = Database::connect()->prepare(
                'UPDATE notifications SET is_read = 1 WHERE id = ? AND hospital_id = ?'
            );
            $stmt->execute([$notificationId, $hospitalId]);
            return $stmt->rowCount();
        }

        $stmt = Database::connect()->prepare(
            'UPDATE notifications SET is_read = 1 WHERE hospital_id = ? AND is_read = 0'
        );
        $stmt->execute([$hospitalId]);

        return $stmt->rowCount();
    }
}
