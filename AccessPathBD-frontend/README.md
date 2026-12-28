# AccessPath BD: Frontend

Web application for AccessPath BD. Built with **Next.js 15** (App Router), **React 19**, **TypeScript** and **Tailwind CSS**. It follows the project's 28-screen Figma design and talks to the [backend API](../AccessPathBD-backend/README.md).

---

## 1. Requirements

| Tool | Version |
|---|---|
| Node.js | 20 or newer (22 recommended) |
| npm | comes with Node.js |
| Backend | running on `http://localhost:5001` with its migrations applied (see the backend README) |

## 2. Setup

```bash
cd AccessPathBD-frontend
npm install
cp .env.example .env.local      # Windows PowerShell: copy .env.example .env.local
npm run dev                     # http://localhost:3000
```

`.env.local` contains one value:

```
BACKEND_URL=http://localhost:5001/api/v1
```

`BACKEND_URL` is used **only on the server**. The browser never sees it, so no CORS setup is needed.

Start the backend first. If it is not running, public pages show a "Can't reach the server" notice instead of data.

### Demo accounts

After seeding the backend, all demo accounts use the password `Passw0rd!demo`:

| Role | Email | Lands on |
|---|---|---|
| Administrator | `admin@gmail.com` | `/admin` |
| Moderator | `moderator@gmail.com` | `/admin/reports` |
| Contributor | `contributor@gmail.com` | `/dashboard` |

Password-reset and email-verification links appear in the **backend terminal** unless the backend has an email server configured.

## 3. Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build on port 3000 (run `npm run build` first) |
| `npm run typecheck` | TypeScript check without building |

> **Run only one of `npm run dev` and `npm start` at a time.** They share the `.next` folder, and running both makes the pages break. If pages look broken or old, stop all servers, delete the `.next` folder, and start again.

## 4. How login works

The browser **never sees the login token**.

1. The sign-in form posts to the app's own route `/bff/auth/login`.
2. That server route calls the backend and stores the token in an **httpOnly, SameSite=Lax cookie** (`Secure` in production). The page only receives the user's profile.
3. Server pages call the backend directly with the cookie. Client components and `<img>` tags use the proxy `/bff/api/*`, which adds the token on the server.

What this gives you:

- Scripts, including any injected malicious script, cannot read the token.
- Photos of pending reports load through the same proxy, so they stay private to the owner and moderators.
- Routes are protected twice: `src/middleware.ts` redirects to `/login` when there is no cookie, and each protected layout calls `requireUser(roles)`, which checks the real role with the backend on every request.
- Role changes and deactivations take effect immediately.

## 5. Screens

### The 28 screens of the design

| # | Screen | Route |
|---|---|---|
| 1 | Home | `/` |
| 2 | Buildings list with filters | `/buildings` |
| 3 | Building: Overview | `/buildings/[id]` |
| 4 | Building: Accessibility Features | `/buildings/[id]?tab=features` |
| 5 | Building: Photos and evidence | `/buildings/[id]?tab=photos` |
| 6 | Building: Reviews | `/buildings/[id]?tab=reviews` |
| 7 | Add a review | `/buildings/[id]/review/new` |
| 8 | Sign in | `/login` |
| 9 | Create account | `/register` |
| 10 | Forgot password | `/forgot-password` |
| 11 | Reset password | `/reset-password?token=...` |
| 12 | Check your email | `/check-email` (emailed link goes to `/verify-email?token=...`) |
| 13 | About | `/about` |
| 14 | Report a problem | `/report` |
| 15 | Report submitted | `/report/submitted/[id]` |
| 16 | Dashboard | `/dashboard` |
| 17 | My Reports | `/my-reports` |
| 18 | Report detail and status | `/my-reports/[id]` |
| 19 | Edit report | `/my-reports/[id]/edit` |
| 20 | My Reviews | `/my-reviews` (edit: `/my-reviews/[id]/edit`) |
| 21 | Saved Buildings | `/saved` |
| 22 | Account Settings | `/settings` |
| 23 | Admin Dashboard | `/admin` |
| 24 | Report Queue | `/admin/reports` |
| 25 | Evidence and Report Review | `/admin/reports/[id]` |
| 26 | Building Management | `/admin/buildings` |
| 27 | Create Building | `/admin/buildings/new` |
| 28 | Edit Building (with cover photo upload) | `/admin/buildings/[id]/edit` |

### Extra screens the backend needs

| Screen | Route |
|---|---|
| Verification (resolve disputed features) | `/admin/verification` |
| Review moderation | `/admin/reviews` |
| Users and roles | `/admin/users` |
| Audit log | `/admin/audit` |
| 404 page | any unknown address |

### Menus by role

The sidebar is built in one place, `src/lib/nav.ts`, so it does not change between pages.

- **Contributor:** Dashboard, My Reports, My Reviews, Saved Buildings, Settings.
- **Moderator:** Report Queue, Verification, Review Queue, My Reports, Settings.
- **Administrator:** Dashboard, Buildings, Report Queue, Verification, Review Queue, Users, Audit log, My Reports, Settings.

`/dashboard` is the contributor dashboard, so it redirects moderators and administrators to their own home page.

## 6. Where the app differs from the Figma design

| Design | What was built | Why |
|---|---|---|
| Report form with an "Issue type" | **Feature**, **what you observed** (available, partly, unavailable) and **date observed** | The backend works out the trust label from dated observations |
| Status chips Current / Outdated / Pending / Unknown | Current / Outdated / **Disputed** / Unknown | Disputed is a real state: two approved reports disagree |
| Edit Building with an accessibility matrix | Read-only table | Facts must come from approved reports, so admins cannot type them in |
| Building photos | Admins upload a **cover photo** per building. Until then the default campus image `public/campus.jpg` is shown | Replace that file to change the default |
| Contact details on buildings, internal moderator notes, reviewer assignment | Not included | Not in the backend |

## 7. Project structure

```
AccessPathBD-frontend/
├── public/campus.jpg               default building image
├── src/
│   ├── app/
│   │   ├── (site)/                 public pages with the top navigation
│   │   ├── (app)/                  signed-in pages with the sidebar
│   │   ├── admin/                  moderator and administrator pages
│   │   ├── bff/                    server routes: auth cookie and API proxy
│   │   ├── layout.tsx, globals.css
│   │   └── not-found.tsx
│   ├── components/                 ui/ primitives, badges, forms, layout (Navbar, Sidebar)
│   ├── lib/
│   │   ├── server/                 backend calls and session (server only)
│   │   ├── client.ts               browser API helper
│   │   ├── types.ts, labels.ts, format.ts, nav.ts, i18n.ts
│   └── middleware.ts               redirects to /login when there is no session
├── tailwind.config.ts              design tokens
└── .env.example
```

## 8. Design and language

- **Design tokens** (from the Figma): navy `#102c46`, teal `#008a73`, green `#3ca653`, mint `#effaf6`, border `#e4ecf2`, font Inter (and Noto Sans Bengali for Bangla). They are set in `tailwind.config.ts`.
- **English and Bangla:** the **English | বাংলা** switch works on navigation, the home page, and the sign-in, sign-up, forgot, reset and verify screens. Other screens stay in English. To translate more, add keys to `src/lib/i18n.ts`. Missing keys fall back to English.
- **Saved preferences:** each user's language, text size, higher contrast and reduced motion are stored on their account and applied across the site (Account Settings).

## 9. Accessibility

Skip link, visible keyboard focus everywhere, semantic landmarks and headings, labelled form fields with inline errors, `aria-current` on navigation, `aria-live` on search results, keyboard-operable switches and radio groups, text alternatives for status (colour is never the only signal), reduced-motion support. The layouts were checked at desktop width and at 390 px mobile width (no sideways scrolling on any page). The project targets WCAG 2.2 Level AA. Automated scans and manual checks are still needed to confirm it, because automated tools cannot prove conformance.

## 10. Deployment

1. Set `BACKEND_URL` to the deployed API address (server-side only).
2. `npm install`, `npm run build`, `npm start`.
3. Serve the site over **HTTPS**, because the session cookie is `Secure` in production.
4. On the backend set `FRONTEND_URL` to this site's address (used in email links) and configure its email settings.

Photos are stored by the **backend**, not by this app. See the backend README about keeping its `storage` folder on a persistent disk.

## 11. Troubleshooting

| Problem | Likely cause and fix |
|---|---|
| "Can't reach the server" on pages | Backend is not running or `BACKEND_URL` is wrong. Open `http://localhost:5001/health` |
| Pages look broken after switching between `dev` and `start` | They share `.next`. Stop servers, delete `.next`, run one command |
| `EADDRINUSE :3000` | An old server still holds the port. Stop it (or run `npx next start -p 3001`) |
| Redirected to the login page again and again | The login cookie was not set. Use `localhost` consistently and clear old cookies for the site |
| Save, edit or other actions fail with 405 | An old server is running an outdated build. Stop all servers and rebuild |
| Buildings show the default campus image | No cover photo uploaded yet. Add one in Admin, Buildings, Edit |
| No reset or verification email | With no email server the link is printed in the **backend** terminal |
| Many requests fail with 429 | Backend rate limit reached. Wait a minute (see the backend README) |

## 12. Known limits

- A building without its own cover photo shows the shared default image.
- Bangla covers the main public and account screens, not every admin string.
- Login uses a single token that lasts one day (no refresh token). Logging out ends it on the server.
- There are no automated browser tests in this repository.
