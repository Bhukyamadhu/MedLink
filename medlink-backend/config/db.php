<?php

require_once __DIR__ . '/env.php';

class Database
{
    private static ?PDO $connection = null;

    public static function connect(): PDO
    {
        if (self::$connection instanceof PDO) {
            return self::$connection;
        }

        $host = env_value('DB_HOST', '127.0.0.1');
        $dbName = env_value('DB_NAME', 'medlink');
        $user = env_value('DB_USER', 'root');
        $pass = env_value('DB_PASS', '');

        $dsn = "mysql:host={$host};dbname={$dbName};charset=utf8mb4";
        self::$connection = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        return self::$connection;
    }
}
