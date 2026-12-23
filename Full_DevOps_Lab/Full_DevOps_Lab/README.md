# Internship Application API (Node.js + MongoDB Atlas + Jira/GitHub + CI/CD)

REST API of the Internship Application (IAp) project, built during the Software Engineering labs.
Workflow: **PLAN (Jira SCRUM) → CODE (Git/VS Code) → BUILD/TEST (GitHub Actions) → REVIEW (PRs)**.

Since Lab 7 the data lives in **MongoDB Atlas** (cluster `InternshipApplication`, database `iap`), accessed through **Mongoose** models, with an **MVC** structure (Model, Controller, Routes).

---

## Quickstart

```bash
npm ci
cp .env.example .env      # then put the database user's password in MONGO_URI and MONGO_URI_TEST
npm run seed              # loads the demo data into the "iap" database (deletes what was there)
npm run dev               # prints "Connected to MongoDB: iap" then "API running at http://localhost:3000"
npm run test:coverage     # unit + integration tests (integration tests use the "iap_test" database)
```

In Atlas, **Network Access** must allow your IP address (or `0.0.0.0/0` for the lab), otherwise the connection times out.

---

## Inspecting the database with mongosh

Install the MongoDB shell (https://www.mongodb.com/try/download/shell), then:

```bash
mongosh "mongodb+srv://internshipapplication.bgfivor.mongodb.net/iap" --username <db_username>
show dbs
use iap
show collections                       // applications, companies, offers, students
db.students.find().pretty()
db.offers.countDocuments({ status: "open" })
db.applications.getIndexes()           // unique index on { studentId, offerId }
```

---

## Routes

- `GET /` : basic JSON greeting
- `GET /health` : `{ status: "OK", database: "connected" | "disconnected" | ... }`
- `GET /version` : returns `{ version }` from `package.json`
- `GET /info` : returns `{ name, version, node, uptime }`
- `GET /boom` : triggers an error to test the global error handler

### Internship Application API (Jira project SCRUM)

Every entity exposes the same CRUD pattern: `GET /api/<entity>`, `GET /api/<entity>/:id`, `POST`, `PUT /:id` (partial update) and `DELETE /:id`. Ids are MongoDB ObjectIds (24 hexadecimal characters); each document is returned with both `_id` and `id`. Errors are `{ error: true, message }` with 400 (invalid body), 404 (unknown id) or 409 (conflict).

| Entity | Route | Epic | Extra |
|---|---|---|---|
| Student | `/api/students` | SCRUM-6 Student Profile Management (SCRUM-39) | filters `?program=`, `?skill=`; 409 if the email is already used or (on delete) while it has applications |
| Company | `/api/companies` | SCRUM-11 Company Management (SCRUM-40) | filter `?city=`; `GET /api/companies/:id/offers`; 409 on delete while it has offers |
| Offer | `/api/offers` | SCRUM-7 Internship Offer Management (SCRUM-41) | search `?q=`, filters `?location=`, `?field=`, `?status=`, `?companyId=`; 404 if the company does not exist; 409 on delete while it has applications |
| Application | `/api/applications` | SCRUM-8 Application Management (SCRUM-42) | filters `?studentId=`, `?offerId=`, `?companyId=`, `?status=`; POST starts as `pending`, 409 if the offer is closed or the student already applied; PUT changes `status` (pending / accepted / rejected) or `message` |
| Monitoring | `GET /api/monitoring/students` | SCRUM-10 School Monitoring (SCRUM-43) | read-only; `internshipStatus` = placed / applying / searching, computed from the applications; `?status=searching` lists students without an internship; `?program=` |
| Metrics | `GET /api/metrics` | (DEVOPS-12, adapted in SCRUM-43) | uptime status + counts of students, students without internship, companies, offers and applications |

The Postman collection is `postman/Internship Application API.postman_collection.json` (v2.1). Run `npm run seed`, start the API with `npm run dev`, then run the whole collection in order (later requests reuse the ids created earlier). The seed uses fixed ids, e.g. DataNova is `c00000000000000000000001`.

---

## Architecture (MVC)

```
src/
  index.js              connects to MongoDB, then starts the HTTP server (not used by tests)
  app.js                Express app: mounts the routes and the global error handler
  db/
    mongo.js            connectToDb() / getDb() / disconnectFromDb()
    seedData.js         demo data (used by `npm run seed` and the integration tests)
    seed.js             `npm run seed`
  models/               Mongoose schemas, middleware and query helpers
  controllers/          business logic, validation, responses
  routes/               URL → controller mapping only, no logic
  utils/                small pure helpers (validation, query text, views, metrics, errors)
tests/
  unit/                 pure functions and models, no database
  integration/          Supertest requests through Express, controllers, Mongoose and MongoDB
  helpers/testDb.js     connects to MONGO_URI_TEST and reloads the demo data before each test
```

| Model | Collection | Middleware | Query helpers |
|---|---|---|---|
| `Student` | `students` | `pre('validate')` trims skills and removes duplicates (case-insensitive); unique email → 409; delete refused while applications exist | `byProgram()`, `withSkill()` |
| `Company` | `companies` | delete refused while offers exist | `inCity()` |
| `Offer` | `offers` | `pre('save')` sets / clears `closedAt` when the status changes; delete refused while applications exist | `search()`, `filterBy()`, `open()` |
| `Application` | `applications` | `pre('save')` sets / clears `decidedAt` when the recruiter decides; unique `{ studentId, offerId }` → 409 | `filterBy()`, `withDetails()` (populates student, offer and company) |

---

## Tests

- **Unit tests** (`tests/unit`): validation, query helpers, response views, internship status, error mapping, and the Mongoose schemas (validation and middleware run in memory with `doc.validate()`, query helpers checked with `query.getFilter()`). No database needed: `npm run test:unit`.
- **Integration tests** (`tests/integration`): HTTP requests with Supertest through the whole stack down to MongoDB: `npm run test:integration`. They need `MONGO_URI_TEST`, and refuse to run on a database whose name does not end with `_test`, because they empty it before every test.
- In CI, a `mongo:7` service container provides the test database, so no Atlas password is stored in GitHub.

Coverage thresholds (lines, functions, branches, statements ≥ 80%) are set in `vitest.config.js`. If coverage drops below them, CI fails and blocks the merge.

---

## Branch & Commit Convention (Jira-friendly)

- Branch: `feature/<ISSUE-KEY>-<short-desc>` → e.g., `feature/SHMS-12-info-endpoint`
- Commit: `feat(<ISSUE-KEY>): <what>` → e.g., `feat(SHMS-12): implement /info endpoint`
- PR title: `<ISSUE-KEY> | <title>` → e.g., `SHMS-12 | Add /info endpoint`

If you install **GitHub for Jira**, issues will link automatically when the key appears in branch/commit/PR.

---

## CI (GitHub Actions)

`.github/workflows/ci.yml` runs on pushes and PRs to `main`: starts a MongoDB container, installs the dependencies, runs `npm run lint`, then `npm run test:coverage`, and uploads `coverage/` as an artifact.

---

## Useful scripts

- `npm run dev` : start the API with nodemon
- `npm run seed` : reset the database named in `MONGO_URI` to the demo data
- `npm test` / `npm run test:unit` / `npm run test:integration` : run the tests
- `npm run test:coverage` : all tests with coverage
- `npm run lint` : ESLint check

The hospital example of the first lab sessions (doctors, patients, appointments) remains in the git history (DEVOPS-9 to DEVOPS-16). Lab 5 JavaScript exercises are in `js-practice.js`, `hospitalData.js` and `main.js`.
