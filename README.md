# Barangay Document Request System

A web application that barangay staff use to register residents, record their document requests, and follow each request until the document is released. It replaces a paper logbook with one searchable record.

Final project for ITPE 130, Integrative Programming and Technologies 2.

![Dashboard](docs/images/dashboard.png)

## Features

- **Residents:** add, view, edit, delete, and search by name, purok, or contact number. Each resident's page lists their requests.
- **Document types:** manage names, requirements, fees, and processing days. A document can be marked as not offered.
- **Document requests:** add, view, edit, delete, search, and filter by status or document. The fee is computed on the server.
- **Status flow:** Pending, Processing, Ready, Released. A pending or processing request can be rejected with a reason.
- **Dashboard:** requests per status, longest-waiting requests, most requested documents, and fees collected.
- **Validation** in the forms and again in the API, with messages beside each field.
- Works on laptop and mobile screens.

Staff login, online filing, online payment, and certificate printing are outside this version's scope.

## Tech stack

| Part | Tools |
| --- | --- |
| Client | React, TypeScript, React Router, Vite |
| Server | Node.js, Express 5, TypeScript, Zod |
| Database | MySQL or MariaDB, through mysql2 |
| Testing | Thunder Client (VS Code extension) |

## Setup

You need **Node.js 22.22 or newer** and a running **MySQL 8 or MariaDB** server. XAMPP works: start MySQL in its control panel.

### 1. Server

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and check `DATABASE_URL`. The example matches XAMPP's default: user `root` with no password. Then create the database and sample data, and start the API:

```bash
npm run db:setup
npm run dev
```

The API runs at http://localhost:4000/api.

`npm run db:setup` creates the database, then runs [`schema.sql`](server/database/schema.sql) and [`seed.sql`](server/database/seed.sql). **Running it again deletes all records and restores the sample data.**

### 2. Client

In a second terminal:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

In Windows Command Prompt, use `copy` instead of `cp`.

### Environment variables

| File | Variable | Meaning | Example |
| --- | --- | --- | --- |
| `server/.env` | `PORT` | Port of the API | `4000` |
| `server/.env` | `DATABASE_URL` | Database login and name | `mysql://root:@localhost:3306/barangay_requests` |
| `server/.env` | `CORS_ORIGIN` | Address of the client | `http://localhost:5173` |
| `client/.env` | `VITE_API_URL` | Base address of the API | `http://localhost:4000/api` |

`.env` files are ignored by Git. Commit only `.env.example`.

## Project structure

```
server/
  database/        schema.sql and seed.sql
  src/
    config/        environment variables and database connection
    types/         entity and response types
    schemas/       Zod validation, and the request types made from it
    routes/        URL and HTTP method -> controller
    controllers/   validate, apply the rules, choose the status code
    repositories/  all SQL queries
    middleware/    404 and error handling
client/
  src/
    services/      api.ts, the only file that calls the server
    types/         the same shapes the API sends
    hooks/         loading data, forms, and list filters
    components/    reusable interface parts
    pages/         one file per screen
docs/              proposal, API documentation, ERD, Thunder Client collection
```

## Documentation

- [Project proposal](docs/PROPOSAL.md): problem, scope, wireframes, and task assignment
- [API documentation](docs/API.md)
- [Entity relationship diagram](docs/ERD.md)
- [Thunder Client collection](docs/thunder-collection_barangay-document-request-system.json) and [environment](docs/thunder-environment_barangay-local.json)

### Testing the API with Thunder Client

1. In VS Code, install the **Thunder Client** extension and open it from the sidebar.
2. In the **Env** tab, import `docs/thunder-environment_barangay-local.json`, then set **Barangay local** as the active environment.
3. In the **Collections** tab, import `docs/thunder-collection_barangay-document-request-system.json`.
4. With the server running, run the whole collection in order. It creates its own records and removes them at the end.

Later requests use IDs that earlier ones save in the environment, so run them in order.

## Members and roles

| Member | Role | Responsible for |
| --- | --- | --- |
| Madith Z. Ebrado | Leader | Database, residents, document types |
| Estrella M. Rosete | Member | Document requests, status flow, dashboard |

## Notes

All residents in the sample data are fictional. The fees and requirements are examples, and each barangay sets its own.
