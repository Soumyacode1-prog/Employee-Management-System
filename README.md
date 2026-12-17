# TeamDesk Employee Management System


This project is split into a React frontend and an Express MVC backend. It uses the local PostgreSQL database named `employee_management`.

## Structure

```text
client/
└── src/
    ├── features/       Feature-based API modules: auth, dashboard, employees, departments
    ├── hooks/          Reusable React state and data-loading hooks
    ├── services/       Shared HTTP request client
    ├── main.jsx        React entry point and current application UI
    └── styles.css      Global styles

server/
├── src/
│   ├── config/         Database configuration
│   ├── middleware/     JWT authentication middleware
│   ├── models/         PostgreSQL queries and data access
│   ├── controllers/    Request handling and response formatting
│   └── routes/         REST endpoint definitions
├── schema.sql          Database schema
└── scripts/            Database/admin scripts

postman_collection.json API requests
```

## Architecture

The backend follows MVC:

```text
Route → Controller → Model → PostgreSQL
```

The frontend follows a feature-based structure:

```text
Feature API → React hook → UI component
```

Authentication is handled with JWTs stored in HttpOnly cookies. During development, Vite proxies `/api` requests from port `5173` to the Express server on port `5000`.

## Setup

Requirements: Node.js, npm, and PostgreSQL running locally.

Create `server/.env`:

```env
DB_USER=postgres
DB_PASSWORD=YOUR_LOCAL_POSTGRES_PASSWORD
DB_HOST=localhost
DB_PORT=5432
DB_NAME=employee_management
PORT=5000
JWT_SECRET=use_a_long_random_secret
NODE_ENV=development
```

Install all packages from the project root:

```bash
npm install
cd server && npm install
cd ../client && npm install
cd ..
```

If the existing database tables are not present, run this without deleting any existing data:

```bash
psql -U postgres -d employee_management -f server/schema.sql
```

If the admin password is not bcrypt-hashed, update it once:

```bash
node server/scripts/create-admin.js admin@example.com admin123
```

To create the demo departments and 12 employees used by the dashboard, run:

```bash
npm run seed:demo
```

The seed is repeatable: it creates the schema if needed and updates the same demo records instead of duplicating them.

## Run

From the project root:

```bash
npm run dev
```

This starts:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

The Vite development proxy sends `/api` requests to the backend. To run separately, use `npm run server` and `npm run client` in two terminals.

## Run with Docker

Docker Compose starts PostgreSQL, the Express API, and the React/Nginx frontend:

```bash
docker compose up -d --build
```

Open `http://localhost:5173`. Check the services with `docker compose ps` and inspect backend output with `docker compose logs -f backend`. The database is stored in the named `postgres_data` volume. Do not use `docker compose down -v` unless you intentionally want to remove the database data.

## Login

Use the admin email and password stored in your local `users` table. The `.env.example` values are dummy development values only; replace the database password, JWT secret, and admin password locally before running. JWT authentication is held in an HttpOnly cookie and is cleared by Logout.

## Main API routes

`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/dashboard/stats`, `GET /api/dashboard/analytics`, full CRUD under `/api/employees`, and full CRUD under `/api/departments`.

Employee listing supports `search`, `department_id`, `status`, `page`, `limit`, `sort`, and `order` query parameters.

## Application screenshots

The screenshots below show the redesigned TeamDesk interface using the application’s real database-backed views and controls:

| Screen | Preview |
| --- | --- |
| Login | [Open login screenshot](screenshots/login/login%20page.png) |
| Dashboard | [Open dashboard screenshot](screenshots/dashboard.png) |
| Employees | [Open employees screenshot](screenshots/employee.png) |
| Departments | [Open departments screenshot](screenshots/departments.png) |

The dashboard screenshot includes the live employee statistics, department distribution, workforce status, and recent employee sections. The Employees and Departments screenshots show the searchable employee directory, filters, pagination, department cards, employee counts, and CRUD actions.

## Verification

```bash
node --check server/server.js
node --check server/scripts/create-admin.js
```

The current environment has no PostgreSQL response on `localhost:5432` and cannot resolve the npm registry, so database and Vite build verification must be run on the computer where PostgreSQL and npm are available.
