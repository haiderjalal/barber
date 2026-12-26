# Barber Shop Booking & Live Queue

A Next.js app where customers book a time slot with a barber, get a queue number, watch their place move up live, and get alerted when they're next. Each barber signs in to their own dashboard to manage their queue and their time slots. Data lives in Supabase.

## Features

**Customers**
- Choose a service, a barber, a day (next 7 days), and a time slot. Slots show live availability for that barber.
- Get a queue number straight after booking.
- A live tracking page shows the barber, the number being served, how many people are ahead, the estimated wait, and the estimated turn time.
- Alerts when you're **next** (second in line) and when it's **your turn**: an on-screen toast, a chime, vibration, and a system notification if allowed.
- Cancel while still waiting.
- The home page shows each barber's current number and waiting count.

**Barbers** (each barber has their own login and dashboard)
- Sign in with email and password. A barber only sees their own bookings.
- **Call next** serves the next waiting customer and closes the one being served.
- Per-booking actions: Call, Done, No-show, Cancel.
- Day switcher with pending counts, status filters, and per-status totals.
- **My schedule**: open or close each time slot for a day. Closed slots show as unavailable to customers. A slot with active bookings cannot be closed.
- Dashboard refreshes every 5 seconds.

## Quick start

Requires Node.js 20 or newer and a Supabase project.

```powershell
npm install
```

1. **Create the database.** In the Supabase dashboard, open **SQL Editor**, paste the whole of [supabase/migrations/0001_barber_accounts.sql](supabase/migrations/0001_barber_accounts.sql), and run it once.
2. **Add the keys.** Copy `.env.example` to `.env.local` and fill in the values from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only, never commit it)
3. **Start the app:**

```powershell
npm run dev
```

- Customer site: http://localhost:3000
- Barber sign-in: http://localhost:3000/admin/login

## Adding a barber

Barbers are created by the shop owner in Supabase. The migration file has the same steps as comments at the top.

1. In Supabase, go to **Authentication → Users → Add user → Create new user**. Enter the barber's email and a password, and tick **Auto Confirm User**.
2. Copy the new user's **UUID** and run this in the **SQL Editor**:

```sql
insert into public.barbers (id, display_name)
values ('<user-uuid>', 'Ahmed');
```

To stop a barber signing in or being booked, run `update public.barbers set is_active = false where id = '<user-uuid>';`.

## Configuration

Shop name, services, opening hours, slot length, and the booking window are in [src/config/shop.ts](src/config/shop.ts).

| Setting | Default | Meaning |
| --- | --- | --- |
| `OPENING_MINUTES` / `CLOSING_MINUTES` | 10:00 to 20:00 | Opening hours |
| `SLOT_INTERVAL_MINUTES` | 30 | Length of each time slot |
| `SLOT_CAPACITY` | 3 | Maximum active bookings per barber per slot |
| `BOOKING_WINDOW_DAYS` | 7 | How far ahead customers can book |

`SLOT_CAPACITY` is also written into the `prepare_booking()` function in the migration. If you change it, update both places.

Environment variables (`.env.local`, never commit it):

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Public key used for barber sign-in |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Server-side access to the database. Bypasses Row Level Security. |
| `SHOP_TIMEZONE` | No | IANA timezone for hours and slots. Defaults to the server's timezone. |

## How the queue works

- Each barber has their **own queue** for each day. Queue numbers (tokens) start at 1 for each barber and date, and are never reused on the same day, even after a cancellation.
- Customers are served in token order within their barber's queue.
- **Next** means exactly one person is ahead (the customer is second in line). **Your turn** means the customer is being served, or first in line and due.
- A booking only becomes "next" or "your turn" on its own day and within 30 minutes of its slot. Future bookings stay as "waiting".
- The **estimated turn time** is the later of "now" and the booked slot, plus the total service time of the people ahead.

## Project structure

```
supabase/
  migrations/0001_barber_accounts.sql   Tables, slot rules, Row Level Security
src/
  proxy.ts                Refreshes barber sessions (Next.js 16 proxy convention)
  app/                    Routes only. Pages call services and render feature components.
    (site)/               Customer pages: home, /book, /queue/[id] (shared header and footer)
    admin/                Barber pages: /admin/login, /admin (bookings), /admin/schedule
    api/                  JSON endpoints: queue status, availability, public shop status
  features/
    barber/               Barber profiles, sign-in guard, barber repository
    booking/              Booking types, validation (Zod), slot availability, booking rules,
                          booking service and repository, customer booking UI
    queue/                Queue rules (pure), queue snapshot service, tracking UI and alerts
    admin/                Barber service, server actions, dashboard and schedule UI
    landing/              Home page sections
  lib/
    supabase/             Supabase clients: service role (server), cookie-bound auth client, env
    time.ts               Shop-timezone helpers
  components/             Shared UI (Button, TextField, animations)
  config/shop.ts          Services, hours, capacity
```

Layering: UI components call server actions or the API. Actions and API routes check the signed-in barber and validate input, then call services. Services apply the pure rules in `*Rules.ts` and persist through repositories. The UI never talks to the database directly.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (time, availability, queue rules) |

## Data and security

- Bookings, barbers, and slot closures are stored in Supabase Postgres. The database assigns queue numbers and enforces slot capacity and closed slots inside a transaction-safe trigger, so two customers booking at the same moment cannot get the same number or overfill a slot.
- The app reads and writes through the server with the service role key. Every barber action first checks the signed-in barber and only touches that barber's rows.
- Row Level Security is also enabled, so a barber's browser session (with the anon key) can read only their own bookings and closures, and can only change a booking's status. Customers have no direct database access.
- Barber sessions are Supabase Auth sessions stored in cookies. The proxy refreshes them.
- Customer input is validated on the client and again on the server with Zod. A hidden honeypot field blocks simple bots on the booking form.
- The public status endpoint returns only queue numbers and counts, never customer names.
- Tracking pages are `noindex`. A booking's ID (a random UUID) is what grants access to its page, so keep the link private.

Not yet included: rate limiting on sign-in and booking, customer accounts, SMS or WhatsApp notifications, and an owner dashboard across all barbers.
