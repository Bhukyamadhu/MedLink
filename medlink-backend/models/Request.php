<?php

require_once dirname(__DIR__) . '/config/db.php';
require_once dirname(__DIR__) . '/models/Resource.php';
require_once dirname(__DIR__) . '/models/Notification.php';

class RequestModel
{
    public const STATUSES = ['pending', 'accepted', 'in_use', 'completed', 'rejected'];
    private static bool $statusColumnReady = false;

    private static function ensureStatusColumn(): void
    {
        if (self::$statusColumnReady) {
            return;
        }

        Database::connect()->exec(
            "ALTER TABLE requests
             MODIFY status ENUM('pending', 'accepted', 'in_use', 'completed', 'rejected') NOT NULL DEFAULT 'pending'"
        );
        self::$statusColumnReady = true;
    }

    public static function create(int $fromHospital, int $toHospital, string $resourceType, int $quantity): array
    {
        self::ensureStatusColumn();
        $stmt = Database::connect()->prepare(
            'INSERT INTO requests (from_hospital, to_hospital, resource_type, quantity, status)
             VALUES (?, ?, ?, ?, "pending")'
        );
        $stmt->execute([$fromHospital, $toHospital, $resourceType, $quantity]);

        return self::findById((int) Database::connect()->lastInsertId());
    }

    public static function createMany(int $fromHospital, array $toHospitalIds, string $resourceType, int $quantity): array
    {
        $requests = [];
        $uniqueHospitalIds = array_values(array_unique(array_filter(array_map('intval', $toHospitalIds))));

        foreach ($uniqueHospitalIds as $toHospital) {
            if ($toHospital === $fromHospital) {
                continue;
            }

            $request = self::create($fromHospital, $toHospital, $resourceType, $quantity);
            $requests[] = $request;
            Notification::create(
                $toHospital,
                "{$request['from_hospital_name']} requested {$quantity} {$resourceType}.",
                'request_received'
            );
        }

        return $requests;
    }

    public static function findById(int $id): ?array
    {
        self::ensureStatusColumn();
        $stmt = Database::connect()->prepare(
            'SELECT req.id, req.from_hospital, req.to_hospital, req.resource_type, req.quantity,
                    req.status, req.created_at,
                    from_h.name AS from_hospital_name, from_h.location AS from_location,
                    to_h.name AS to_hospital_name, to_h.location AS to_location
             FROM requests req
             INNER JOIN hospitals from_h ON from_h.id = req.from_hospital
             INNER JOIN hospitals to_h ON to_h.id = req.to_hospital
             WHERE req.id = ?
             LIMIT 1'
        );
        $stmt->execute([$id]);
        $request = $stmt->fetch();

        return $request ?: null;
    }

    public static function listForHospital(int $hospitalId): array
    {
        self::ensureStatusColumn();
        $stmt = Database::connect()->prepare(
            'SELECT req.id, req.from_hospital, req.to_hospital, req.resource_type, req.quantity,
                    req.status, req.created_at,
                    from_h.name AS from_hospital_name, from_h.location AS from_location,
                    to_h.name AS to_hospital_name, to_h.location AS to_location,
                    CASE WHEN req.to_hospital = :direction_hospital_id THEN "incoming" ELSE "outgoing" END AS direction
             FROM requests req
             INNER JOIN hospitals from_h ON from_h.id = req.from_hospital
             INNER JOIN hospitals to_h ON to_h.id = req.to_hospital
             WHERE req.from_hospital = :from_hospital_id OR req.to_hospital = :to_hospital_id
             ORDER BY req.created_at DESC'
        );
        $stmt->execute([
            'direction_hospital_id' => $hospitalId,
            'from_hospital_id' => $hospitalId,
            'to_hospital_id' => $hospitalId,
        ]);

        return $stmt->fetchAll();
    }

    public static function respond(int $requestId, int $hospitalId, string $status): ?array
    {
        self::ensureStatusColumn();
        if (!in_array($status, ['accepted', 'rejected'], true)) {
            return null;
        }

        $db = Database::connect();
        $db->beginTransaction();

        try {
            $lockStmt = $db->prepare(
                'SELECT * FROM requests WHERE id = ? AND to_hospital = ? AND status = "pending" FOR UPDATE'
            );
            $lockStmt->execute([$requestId, $hospitalId]);
            $request = $lockStmt->fetch();

            if (!$request) {
                $db->rollBack();
                return null;
            }

            if ($status === 'accepted') {
                $resourceType = $request['resource_type'];
                if (!in_array($resourceType, Resource::TYPES, true)) {
                    $db->rollBack();
                    return null;
                }

                $resourceStmt = $db->prepare(
                    "UPDATE resources
                     SET {$resourceType} = {$resourceType} - :deduct_quantity,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE hospital_id = :hospital_id AND {$resourceType} >= :minimum_quantity"
                );
                $resourceStmt->execute([
                    'deduct_quantity' => (int) $request['quantity'],
                    'minimum_quantity' => (int) $request['quantity'],
                    'hospital_id' => $hospitalId,
                ]);

                if ($resourceStmt->rowCount() === 0) {
                    $db->rollBack();
                    return null;
                }
            }

            $updateStmt = $db->prepare('UPDATE requests SET status = ? WHERE id = ?');
            $updateStmt->execute([$status, $requestId]);
            $db->commit();

            $updatedRequest = self::findById($requestId);
            if ($updatedRequest) {
                Notification::create(
                    (int) $updatedRequest['from_hospital'],
                    "{$updatedRequest['to_hospital_name']} {$status} your {$updatedRequest['resource_type']} request.",
                    "request_{$status}"
                );
            }

            return $updatedRequest;
        } catch (Throwable $exception) {
            $db->rollBack();
            throw $exception;
        }
    }

    public static function updateLifecycle(int $requestId, int $hospitalId, string $status): ?array
    {
        self::ensureStatusColumn();
        if (!in_array($status, ['in_use', 'completed'], true)) {
            return null;
        }

        $db = Database::connect();
        $db->beginTransaction();

        try {
            $expected = $status === 'in_use' ? 'accepted' : 'in_use';
            $lockStmt = $db->prepare(
                'SELECT * FROM requests
                 WHERE id = ? AND from_hospital = ? AND status = ?
                 FOR UPDATE'
            );
            $lockStmt->execute([$requestId, $hospitalId, $expected]);
            $request = $lockStmt->fetch();

            if (!$request) {
                $db->rollBack();
                return null;
            }

            if ($status === 'completed') {
                $resourceType = $request['resource_type'];
                if (!in_array($resourceType, Resource::TYPES, true)) {
                    $db->rollBack();
                    return null;
                }

                $resourceStmt = $db->prepare(
                    "UPDATE resources
                     SET {$resourceType} = {$resourceType} + :returned_quantity,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE hospital_id = :hospital_id"
                );
                $resourceStmt->execute([
                    'returned_quantity' => (int) $request['quantity'],
                    'hospital_id' => (int) $request['to_hospital'],
                ]);
            }

            $updateStmt = $db->prepare('UPDATE requests SET status = ? WHERE id = ?');
            $updateStmt->execute([$status, $requestId]);
            $db->commit();

            $updatedRequest = self::findById($requestId);
            if ($updatedRequest) {
                if ($status === 'in_use') {
                    Notification::create(
                        (int) $updatedRequest['to_hospital'],
                        "{$updatedRequest['from_hospital_name']} started using {$updatedRequest['quantity']} {$updatedRequest['resource_type']}.",
                        'request_in_use'
                    );
                } else {
                    Notification::create(
                        (int) $updatedRequest['to_hospital'],
                        "{$updatedRequest['from_hospital_name']} returned {$updatedRequest['quantity']} {$updatedRequest['resource_type']}.",
                        'resource_returned'
                    );
                    Notification::create(
                        (int) $updatedRequest['from_hospital'],
                        "Your {$updatedRequest['resource_type']} request was marked completed.",
                        'request_completed'
                    );
                }
            }

            return $updatedRequest;
        } catch (Throwable $exception) {
            $db->rollBack();
            throw $exception;
        }
    }

    public static function statsForHospital(int $hospitalId): array
    {
        self::ensureStatusColumn();
        $stmt = Database::connect()->prepare(
            'SELECT
                SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END) AS pending_requests,
                SUM(CASE WHEN status = "accepted" THEN 1 ELSE 0 END) AS accepted_requests,
                SUM(CASE WHEN status = "in_use" THEN 1 ELSE 0 END) AS in_use_requests,
                SUM(CASE WHEN status = "completed" THEN 1 ELSE 0 END) AS completed_requests,
                SUM(CASE WHEN status = "rejected" THEN 1 ELSE 0 END) AS rejected_requests,
                COUNT(*) AS total_requests
             FROM requests
             WHERE from_hospital = ? OR to_hospital = ?'
        );
        $stmt->execute([$hospitalId, $hospitalId]);
        $stats = $stmt->fetch() ?: [];

        return [
            'pending_requests' => (int) ($stats['pending_requests'] ?? 0),
            'accepted_requests' => (int) ($stats['accepted_requests'] ?? 0),
            'in_use_requests' => (int) ($stats['in_use_requests'] ?? 0),
            'completed_requests' => (int) ($stats['completed_requests'] ?? 0),
            'rejected_requests' => (int) ($stats['rejected_requests'] ?? 0),
            'total_requests' => (int) ($stats['total_requests'] ?? 0),
        ];
    }

    public static function advancedStatsForHospital(int $hospitalId): array
    {
        self::ensureStatusColumn();
        $stmt = Database::connect()->prepare(
            'SELECT
                SUM(CASE WHEN from_hospital = ? THEN 1 ELSE 0 END) AS outgoing_requests,
                SUM(CASE WHEN to_hospital = ? THEN 1 ELSE 0 END) AS incoming_requests
             FROM requests
             WHERE from_hospital = ? OR to_hospital = ?'
        );
        $stmt->execute([$hospitalId, $hospitalId, $hospitalId, $hospitalId]);
        $stats = $stmt->fetch() ?: [];

        return [
            'outgoing_requests' => (int) ($stats['outgoing_requests'] ?? 0),
            'incoming_requests' => (int) ($stats['incoming_requests'] ?? 0),
        ];
    }
}
