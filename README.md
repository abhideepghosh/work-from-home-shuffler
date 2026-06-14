# RemoteFlow — Smart Work From Home Arrangement Tool

A full-stack Next.js app that fairly distributes work-from-home **weeks** across a
team over a 6-month horizon and lets you fine-tune the schedule with an
interactive, drag-and-drop calendar.

## Features

- **Landing page** with a Three.js (React Three Fiber) hero + aurora background.
- **Auth**: username/password sign-up & login, bcrypt-hashed passwords, JWT
  session in an httpOnly cookie, gated by an Edge proxy (`proxy.ts`).
- **Dashboard**: sidebar to add/remove employees, set the weekly WFH limit, and
  one-click **Generate**.
- **Fair scheduling algorithm** (`lib/schedule.ts`): equal distribution, new
  hires become eligible the month after they're added, and existing manual
  overrides are preserved & respected on regeneration.
- **Interactive calendar**: drag a day to a different date, click a chip to
  reassign it to another employee or remove it, and click any day to manually
  add an employee for any number of days — all with optimistic updates.

## Tech stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · MongoDB/Mongoose ·
TanStack Query · dnd-kit · date-fns · jose + bcryptjs · Three.js / R3F · motion.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # algorithm unit tests (vitest)
npm run build    # production build
```

### Environment (`.env.local`)

```
MONGODB_URI="mongodb+srv://…/wfh_app?retryWrites=true&w=majority"
JWT_SECRET="<long random string>"
```

> ⚠️ **Security:** the MongoDB credentials were provided in plaintext in the
> original spec and are committed only to your local `.env.local` (gitignored).
> Treat them as compromised — **rotate the database password in MongoDB Atlas**
> and set a strong `JWT_SECRET` before any shared/production deployment.

## Project layout

- `app/` — landing (`page.tsx`), auth pages `(auth)/`, dashboard `(dashboard)/`, and API route handlers under `app/api/`.
- `lib/` — `db.ts` (cached Mongoose), `auth.ts`/`jwt.ts`, `schedule.ts` (pure algorithm + tests), `dates.ts`, `api.ts`, `api-client.ts`.
- `models/` — `User`, `Employee`, `CalendarEntry` (per-day docs).
- `components/` — `dashboard/`, `calendar/`, `three/`, `ui/`.
- `proxy.ts` — route protection (Next 16's successor to `middleware.ts`).

## Data model

WFH assignments are stored as **one document per employee per day**
(`CalendarEntry`), which keeps drag/reassign/delete/manual-add uniform. A
generated week creates 5 weekday docs sharing a `weekKey`. `type` is either
`Generated` (wiped & rebuilt on regenerate) or `Manual_Override` (preserved).
