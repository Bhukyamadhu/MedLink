# MedLink Backend

Core PHP REST API for MedLink.

## Setup

1. Copy `.env.example` to `.env` and adjust values if needed.
2. Import `schema.sql` in phpMyAdmin or run it in MySQL.
3. Place this project under `C:\xampp\htdocs\MedLink`.
4. Start Apache and MySQL in XAMPP.

API base URL:

```text
http://localhost/MedLink/medlink-backend/api
```

Every protected endpoint expects:

```text
Authorization: Bearer <token>
```
