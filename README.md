# AccessPath BD

**Verified accessibility information for public buildings in Bangladesh.**

AccessPath BD helps people with mobility difficulties (wheelchair users, people with walking aids, elderly visitors, parents with prams) find out *before* they travel whether a building has a usable ramp, step-free entrance, working lift, accessible toilet or clear route, and **how far that information can be trusted**.

Maps usually say "a ramp exists". AccessPath BD also says **when it was last checked, who confirmed it, and whether reports disagree.**

---

## What makes it different: the trust label

Every accessibility feature (step-free entrance, ramp, lift, toilet, parking, doors, route, tactile paving) is shown with a status and a trust label. The label is **calculated from moderator-approved reports**, never typed in by hand.

| Label | Meaning |
|---|---|
| **Current** | A moderator approved a report, and the feature was observed within the last 90 days |
| **Outdated** | Approved, but the last observation is older than 90 days, so it needs rechecking |
| **Disputed** | Approved reports from about the same time (within 30 days) disagree. A moderator must resolve it |
| **Unknown** | No approved report yet. Unknown does not mean unavailable |

Reports and moderation decisions are kept as permanent history. Nothing is silently overwritten. The 90-day and 30-day limits are configurable.

## Main features

- **Visitors (no account):** search and filter buildings by the features they need, read building profiles with dates, photos and history, read moderated reviews.
- **Contributors:** submit dated reports with photos, track and edit them, write reviews, save buildings, manage account settings, English and Bangla interface.
- **Moderators:** review queue with evidence, approve / reject / ask for more information (reason required), resolve disputes, moderate reviews.
- **Administrators:** building management with cover photos, user and role management, audit log, data-quality dashboard.
- **Security:** argon2id password hashing, JWT kept in an httpOnly cookie, role checks on the server, validated input, safe image uploads, rate limiting, audit log.

## Repository structure

```
AccessPathBD/
├── AccessPathBD-backend/      NestJS REST API + PostgreSQL + Redis      (see AccessPathBD-backend/README.md)
├── AccessPathBD-frontend/     Next.js web application                   (see AccessPathBD-frontend/README.md)
└── README.md     This file
```

## How the parts fit together

```mermaid
flowchart LR
    U["Browser<br/>Visitor / Contributor /<br/>Moderator / Admin"] -->|HTTPS| F["Frontend<br/>Next.js :3000<br/>pages + session proxy"]
    F -->|"REST + JSON<br/>Bearer token"| B["Backend<br/>NestJS :5001<br/>/api/v1"]
    B --> P[("PostgreSQL")]
    B --> R[("Redis<br/>logout blacklist")]
    B --> S["File storage<br/>photos"]
    B -.optional.-> M["SMTP email"]
```

The browser never sees the login token. The Next.js server keeps it in an httpOnly cookie and attaches it when calling the API.

## Tech stack

| Part | Technology |
|---|---|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| Backend | NestJS 11, TypeScript, TypeORM, class-validator, Swagger (OpenAPI) |
| Database | PostgreSQL 16 (managed with migrations), DBeaver for inspection |
| Cache / sessions | Redis 7 (token blacklist on logout) |
| Auth | JWT, argon2id |
| Tooling | pnpm (backend), npm (frontend), Docker Compose for local PostgreSQL and Redis, Jest |

## Quick start

**You need:** Node.js 22, pnpm 10 (`npm i -g pnpm@10`), and Docker (for PostgreSQL and Redis). Without Docker, install PostgreSQL 14+ and Redis yourself.

```bash
git clone https://github.com/Shahjalal-Dip/AccessPathBD
cd AccessPathBD

# 1. Start PostgreSQL and Redis
docker compose -f backend/docker-compose.dev.yml up -d

# 2. Backend  (http://localhost:5001)
cd AccessPathBD-backend
pnpm install
cp .env.example .env          # Windows PowerShell: copy .env.example .env
#   open .env and set JWT_BEARER_SECRET (command is inside the file)
pnpm migration:run            # creates the tables
pnpm seeder:run:dev           # adds demo users and sample buildings
pnpm start:dev

# 3. Frontend  (open a second terminal, http://localhost:3000)
cd AccessPathBD-frontend
npm install
cp .env.example .env.local    # Windows PowerShell: copy .env.example .env.local
npm run dev
```

Open **http://localhost:3000**. API documentation (Swagger) is at **http://localhost:5001/api/docs**.

### Demo accounts

All demo accounts use the password `Passw0rd!demo`.

| Role | Email |
|---|---|
| Administrator | `admin@gmail.com` |
| Moderator | `moderator@gmail.com` |
| Contributor | `contributor@gmail.com` |

Password-reset and email-verification links are printed in the **backend terminal** when no email server is configured.

## Ports used

| Service | Port |
|---|---|
| Frontend | 3000 |
| Backend API | 5001 |
| PostgreSQL | 5432 |
| Redis | 6379 |

## Documentation

- [Backend guide](./AccessPathBD-backend/README.md): setup, environment variables, full API reference, business rules, security, testing, deployment.
- [Frontend guide](./AccessPathBD-frontend/README.md): setup, how login works, screen map, project structure, deployment.

## Working with Git

- Do **not** commit `.env`, `.env.local`, `node_modules/`, `.next/`, `dist/` or `accesspathbd-backend/storage/` (uploaded photos). Each folder has a `.gitignore` for these.
- Suggested workflow: `main` holds reviewed, working code. Create a feature branch per task, open a pull request, get a teammate to review it, then merge.

## Limitations

AccessPath BD records observable conditions reported by people and checked by moderators. It does **not** certify a building as accessible and is not a safety guarantee. Always confirm with the venue before travelling.
