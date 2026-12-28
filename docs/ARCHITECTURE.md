# Architecture notes

These notes complete the SDD. Where they differ, they describe the application as it is built.

## MongoDB instead of PostgreSQL

The SDD planned PostgreSQL. The project moved to MongoDB Atlas during Lab 7, which introduced MongoDB and Mongoose. The integrity rules of the SDD are kept, in the models:

| Rule of the SDD (section 4) | Where it is enforced |
|---|---|
| An offer belongs to one company | required `companyId`, checked on creation; a company with offers cannot be deleted |
| An application references one student and one offer | required ids, checked on creation; deletion refused while referenced |
| One application per student and offer | unique index `{ studentId, offerId }` |
| Valid application status | `enum` in the schema and in the request validation |
| Personal data and CVs limited to authorized users | `utils/access.js`, tested in `access.test.js` |

The cost: MongoDB does not check references itself, so these checks are our code and need their own tests.

## Access rights in two steps

1. The **role** is checked in the routes: `authorize(ROLES.RECRUITER, ROLES.ADMIN)`.
2. The **ownership** is checked in the controllers: a recruiter edits their company, not another one.

The user is read from the database on each request, so a role change applies at once. The React menu only hides pages; the API is what protects the data.

## Status of an application

`pending` (shown as Submitted) → `under_review` → `interview` → `accepted` or `rejected`

The recruiter can skip steps or go back. Once the student has sent the internship file to the school, the application is frozen.

Internship file: `submitted` → `approved`, or `rejected` with a comment → corrected and `submitted` again.

## Computed, not stored

- **Situation of a student** (placed, applying, searching): computed from the applications, so it cannot be out of date.
- **Skills match**: share of the required skills that the student has. Simple on purpose: students can understand it.

## Passwords and tokens

- Passwords are hashed with bcrypt and never returned by the API.
- An unknown email and a wrong password get the same answer.
- The token contains the user id only and expires after 8 hours. It is kept in `localStorage`, so an injected script could read it; an HTTP-only cookie would be the next step for a public deployment.
