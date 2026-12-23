# Internship Application (IAp)

![CI](https://github.com/antfrost-coder/internship-application/actions/workflows/ci.yml/badge.svg)

Web platform that follows an internship from the first application to the approval by the school. Software Engineering project, ESILV A4.

| Role | What they do |
|---|---|
| **Student** | profile, skills and CV, search and filters with a skills match, applications and their status, internship file for the school |
| **Recruiter** | company page, offers, candidates with their profile and CV, application status |
| **School staff** | situation of every student, students without an internship, approval of internships |
| **Administrator** | accounts and roles, access to every record |

![Offers sorted by skills match](docs/screenshots/offers.png)

## Run it

You need Node.js 22.12 or later and a MongoDB database (Atlas or Docker).

```bash
npm install && npm run setup           # dependencies of the root, backend and frontend
cp backend/.env.example backend/.env   # Windows: copy backend\.env.example backend\.env
```

Fill in `backend/.env`:

- `MONGO_URI`: the Atlas connection string, or `mongodb://localhost:27017/iap` after `docker compose up -d`
- `MONGO_URI_TEST`: same server, with a database name that ends with `_test`
- `JWT_SECRET`: any long random text

```bash
npm run seed    # WARNING: replaces everything in the database with the demo data
npm run dev     # API on http://localhost:3000, application on http://localhost:5173
```

Demo accounts (fictional people), password `Internship2026!`:

| Role | Email |
|---|---|
| Student | `ines.petit@edu.devinci.fr` |
| Recruiter (CloudWorks) | `marc@cloudworks.example.com` |
| School staff | `school@iap.example.com` |
| Administrator | `admin@iap.example.com` |

These accounts are public: use the seed for demonstrations only.

## How it is built

React (Vite) calls a REST API in JSON. The API is Node.js and Express, organised as MVC, with Mongoose and MongoDB.

```
backend/src/
  routes/        URL, allowed roles → controller
  middleware/    authentication (JWT) and role check
  controllers/   business rules
  models/        Mongoose schemas, indexes, middleware, query helpers
  utils/         validation, ownership rules, matching, notifications, views
backend/tests/   unit (no database) and integration (HTTP → MongoDB)
frontend/src/
  api/           the only code that calls the API
  hooks/         session, data loading, actions
  components/    layout, journey, fields, dialogs
  pages/         one file per screen
docs/            BRD, SRS, SDD, architecture notes
```

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) explains the main decisions, including why the database is MongoDB and not the PostgreSQL of the first SDD.

## API

Send the token from the login as `Authorization: Bearer <token>`. Errors are `{ "error": true, "message": "..." }`.

| Route | Who | Jira |
|---|---|---|
| `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | everyone | SCRUM-13, 14 |
| `GET /api/users`, `PUT /api/users/:id/role` | administrator | SCRUM-15 |
| `/api/students`, `/api/students/:id` | the student, the school, recruiters for their candidates | SCRUM-16, 19, 39 |
| `GET`, `PUT /api/students/:id/cv` | same rule; PDF, 2 MB at most | SCRUM-18 |
| `/api/companies`, `/api/companies/:id/offers` | everyone reads, the recruiter edits their company | SCRUM-32 to 35, 40 |
| `/api/offers?q=&location=&field=&status=` | everyone reads, the recruiter edits their offers | SCRUM-20 to 23, 41 |
| `/api/applications` | the student and the company concerned, the school | SCRUM-24 to 27, 42 |
| `/api/internships`, `PUT /api/internships/:id/decision` | the student sends, the school decides | SCRUM-17, 36 to 38 |
| `GET /api/notifications`, `PUT /api/notifications/read` | own notifications | SCRUM-28, 29 |
| `GET /api/monitoring/students`, `GET /api/metrics` | school, administrator | SCRUM-30, 31, 43 |

The Postman collection is in `backend/postman/`. Run the login first: it stores the token for the other requests.

## Tests

```bash
npm run lint
npm test        # needs MONGO_URI_TEST; fails if coverage is below 80 %
```

GitHub Actions runs the same checks on every pushed branch, against a real MongoDB 7.

## Limits of this version

- Notifications are shown in the application, not sent by email.
- HTTPS depends on the hosting: the project runs locally and is not deployed.
- There is no password reset and no limit on login attempts.
- A student cannot delete their own account; an administrator can, once their applications are withdrawn.

## Team

Thibault Allory, Ewen Chambonneau, Alan Cocusse, Felicia Afonso. Work is tracked in the Jira project SCRUM.
Branches are named `feature/SCRUM-<number>-<subject>` and commits `feat(SCRUM-<number>): <subject>`.
