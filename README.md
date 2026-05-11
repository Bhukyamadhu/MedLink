# MedLink

MedLink is a hospital resource sharing system built with Core PHP, MySQL, React, Vite, Tailwind CSS, Axios, and React Router.

## Project Structure

```text
MedLink/
  medlink-backend/
    api/
    config/
    middleware/
    models/
    utils/
    schema.sql
  medlink-frontend/
    src/
      components/
      context/
      pages/
      services/
      utils/
```

## XAMPP Setup

1. Place this folder at `C:\xampp\htdocs\MedLink`.
2. Start Apache and MySQL from the XAMPP control panel.
3. Open phpMyAdmin and import `medlink-backend/schema.sql`.
4. Copy `medlink-backend/.env.example` to `medlink-backend/.env`.
5. Keep default DB settings for XAMPP, or update `.env`:

```text
DB_HOST=127.0.0.1
DB_NAME=medlink
DB_USER=root
DB_PASS=
APP_SECRET=replace_with_a_long_random_secret
FRONTEND_ORIGIN=http://localhost:5173
```

Backend API base URL:

```text
http://localhost/MedLink/medlink-backend/api
```

## Frontend Setup

```bash
cd C:\xampp\htdocs\MedLink\medlink-frontend
copy .env.example .env
npm install
npm run dev
```

You can also run the frontend from the project root:

```bash
cd C:\xampp\htdocs\MedLink
npm run install:frontend
npm run dev
```

Open:

```text
http://localhost:5173
```

Frontend routes:

```text
/          Public landing homepage
/login     Hospital login
/register  Hospital registration
/dashboard Protected hospital dashboard
```

## API Endpoints

Public:

```text
POST /auth/register.php
POST /auth/login.php
```

Protected endpoints require `Authorization: Bearer <token>`:

```text
GET  /resources/get.php
POST /resources/update.php
POST /requests/create.php
GET  /requests/list.php
POST /requests/respond.php
GET  /hospitals/list.php
```

All responses use:

```json
{ "success": true, "message": "", "data": {} }
```
