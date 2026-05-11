<?php

require_once dirname(__DIR__) . '/config/db.php';

class Resource
{
    public const TYPES = ['icu_beds', 'oxygen', 'ventilators', 'blood_units'];

    public static function getForHospital(int $hospitalId): array
    {
        $stmt = Database::connect()->prepare(
            'SELECT hospital_id, icu_beds, oxygen, ventilators, blood_units, updated_at
             FROM resources WHERE hospital_id = ? LIMIT 1'
        );
        $stmt->execute([$hospitalId]);
        $resource = $stmt->fetch();

        return $resource ?: [
            'hospital_id' => $hospitalId,
            'icu_beds' => 0,
            'oxygen' => 0,
            'ventilators' => 0,
            'blood_units' => 0,
            'updated_at' => null,
        ];
    }

    public static function update(int $hospitalId, array $resources): array
    {
        $values = [];
        foreach (self::TYPES as $type) {
            $values[$type] = max(0, (int) ($resources[$type] ?? 0));
        }

        $stmt = Database::connect()->prepare(
            'INSERT INTO resources (hospital_id, icu_beds, oxygen, ventilators, blood_units)
             VALUES (:hospital_id, :icu_beds, :oxygen, :ventilators, :blood_units)
             ON DUPLICATE KEY UPDATE
                icu_beds = VALUES(icu_beds),
                oxygen = VALUES(oxygen),
                ventilators = VALUES(ventilators),
                blood_units = VALUES(blood_units),
                updated_at = CURRENT_TIMESTAMP'
        );
        $stmt->execute([
            'hospital_id' => $hospitalId,
            'icu_beds' => $values['icu_beds'],
            'oxygen' => $values['oxygen'],
            'ventilators' => $values['ventilators'],
            'blood_units' => $values['blood_units'],
        ]);

        return self::getForHospital($hospitalId);
    }

    public static function findBestMatch(int $fromHospitalId, string $resourceType, int $quantity, string $location): ?array
    {
        if (!in_array($resourceType, self::TYPES, true)) {
            return null;
        }

        $sql = "SELECT h.id, h.name, h.email, h.location, r.{$resourceType} AS available_quantity
                FROM hospitals h
                INNER JOIN resources r ON r.hospital_id = h.id
                WHERE h.id <> :from_hospital
                  AND r.{$resourceType} >= :required_quantity
                ORDER BY CASE WHEN LOWER(h.location) = LOWER(:preferred_location) THEN 0 ELSE 1 END,
                         r.{$resourceType} DESC,
                         h.name ASC
                LIMIT 1";

        $stmt = Database::connect()->prepare($sql);
        $stmt->execute([
            'from_hospital' => $fromHospitalId,
            'required_quantity' => $quantity,
            'preferred_location' => $location,
        ]);

        $match = $stmt->fetch();
        return $match ?: null;
    }
}
