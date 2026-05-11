<?php

require_once dirname(__DIR__) . '/config/db.php';

class Hospital
{
    private static bool $profileColumnsReady = false;

    private static function ensureProfileColumns(): void
    {
        if (self::$profileColumnsReady) {
            return;
        }

        $db = Database::connect();
        $columns = $db->query('SHOW COLUMNS FROM hospitals')->fetchAll(PDO::FETCH_COLUMN);
        $columnMap = array_flip($columns);
        $alters = [];

        if (!isset($columnMap['contact'])) {
            $alters[] = 'ADD COLUMN contact VARCHAR(40) NULL AFTER location';
        }
        if (!isset($columnMap['profile_image'])) {
            $alters[] = 'ADD COLUMN profile_image VARCHAR(255) NULL AFTER contact';
        }
        if (!isset($columnMap['resource_preferences'])) {
            $alters[] = 'ADD COLUMN resource_preferences JSON NULL AFTER profile_image';
        }
        if (!isset($columnMap['notification_preferences'])) {
            $alters[] = 'ADD COLUMN notification_preferences JSON NULL AFTER resource_preferences';
        }

        if ($alters) {
            $db->exec('ALTER TABLE hospitals ' . implode(', ', $alters));
        }

        self::$profileColumnsReady = true;
    }

    public static function create(string $name, string $email, string $password, string $location): array
    {
        self::ensureProfileColumns();
        $db = Database::connect();
        $stmt = $db->prepare(
            'INSERT INTO hospitals (name, email, password, location, verified) VALUES (?, ?, ?, ?, 0)'
        );
        $stmt->execute([$name, strtolower($email), password_hash($password, PASSWORD_DEFAULT), $location]);

        $hospitalId = (int) $db->lastInsertId();
        $resourceStmt = $db->prepare(
            'INSERT INTO resources (hospital_id, icu_beds, oxygen, ventilators, blood_units) VALUES (?, 0, 0, 0, 0)'
        );
        $resourceStmt->execute([$hospitalId]);

        return self::findById($hospitalId);
    }

    public static function findByEmail(string $email): ?array
    {
        self::ensureProfileColumns();
        $stmt = Database::connect()->prepare(
            'SELECT id, name, email, password, location, contact, profile_image, resource_preferences, notification_preferences, verified, created_at FROM hospitals WHERE email = ? LIMIT 1'
        );
        $stmt->execute([strtolower($email)]);
        $hospital = $stmt->fetch();

        return $hospital ?: null;
    }

    public static function findById(int $id): ?array
    {
        self::ensureProfileColumns();
        $stmt = Database::connect()->prepare(
            'SELECT id, name, email, location, contact, profile_image, resource_preferences, notification_preferences, verified, created_at FROM hospitals WHERE id = ? LIMIT 1'
        );
        $stmt->execute([$id]);
        $hospital = $stmt->fetch();

        return $hospital ?: null;
    }

    public static function listAll(?int $excludeId = null): array
    {
        self::ensureProfileColumns();
        $sql = 'SELECT h.id, h.name, h.email, h.location, h.verified,
                       COALESCE(r.icu_beds, 0) AS icu_beds,
                       COALESCE(r.oxygen, 0) AS oxygen,
                       COALESCE(r.ventilators, 0) AS ventilators,
                       COALESCE(r.blood_units, 0) AS blood_units
                FROM hospitals h
                LEFT JOIN resources r ON r.hospital_id = h.id';
        $params = [];

        if ($excludeId !== null) {
            $sql .= ' WHERE h.id <> ?';
            $params[] = $excludeId;
        }

        $sql .= ' ORDER BY h.name ASC';
        $stmt = Database::connect()->prepare($sql);
        $stmt->execute($params);

        return $stmt->fetchAll();
    }

    public static function updateProfile(int $id, array $data): ?array
    {
        self::ensureProfileColumns();
        $stmt = Database::connect()->prepare(
            'UPDATE hospitals
             SET name = ?, email = ?, contact = ?, location = ?,
                 resource_preferences = ?, notification_preferences = ?
             WHERE id = ?'
        );
        $stmt->execute([
            $data['name'],
            strtolower($data['email']),
            $data['contact'] ?? '',
            $data['location'],
            json_encode($data['resource_preferences'] ?? new stdClass(), JSON_UNESCAPED_SLASHES),
            json_encode($data['notification_preferences'] ?? new stdClass(), JSON_UNESCAPED_SLASHES),
            $id,
        ]);

        return self::findById($id);
    }

    public static function updateProfileImage(int $id, string $path): ?array
    {
        self::ensureProfileColumns();
        $stmt = Database::connect()->prepare('UPDATE hospitals SET profile_image = ? WHERE id = ?');
        $stmt->execute([$path, $id]);

        return self::findById($id);
    }

    public static function changePassword(int $id, string $oldPassword, string $newPassword): bool
    {
        $stmt = Database::connect()->prepare('SELECT password FROM hospitals WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($oldPassword, $row['password'])) {
            return false;
        }

        $updateStmt = Database::connect()->prepare('UPDATE hospitals SET password = ? WHERE id = ?');
        $updateStmt->execute([password_hash($newPassword, PASSWORD_DEFAULT), $id]);

        return true;
    }
}
