# Pet Adoption Management System — Backend (Node)

## Features
- JWT authentication with role-based authorization (user/admin)
- Pets CRUD (admin) with status: available, pending, adopted
- Public pets listing with search, filter, and pagination
- Adoption applications workflow (user applies, admin approves/rejects)
- Validation to prevent duplicate or invalid applications

## Quick Start
```bash
cd node
npm install
npm run dev
npm run seed:admin
```
Already Configured `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `.env`.

## API Overview
- `POST /api/auth/register` — register user
- `POST /api/auth/login` — login and receive JWT
- `GET /api/pets` — list pets (query: `q`, `species`, `breed`, `minAge`, `maxAge`, `page`, `limit`, `status`)
- `GET /api/pets/:id` — pet details
- `POST /api/pets` — create pet (admin)
- `PUT /api/pets/:id` — update pet (admin)
- `DELETE /api/pets/:id` — delete pet (admin)
- `PUT /api/pets/:id/status` — update status manually (admin)
- `POST /api/applications` — apply to adopt (user)
- `GET /api/applications/my` — view own applications (user)
- `GET /api/applications` — list all (admin)
- `PUT /api/applications/:id/status` — approve/reject (admin)
