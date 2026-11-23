# Barber Shop Booking & Live Queue

A Next.js app where customers book a time slot, get a queue number, watch their place move up live, and get alerted when they're next. The owner signs in to see every booking and control the queue.

## Features

**Customers**
- Choose a service, a day (next 7 days), and a time slot. Slots show live availability.
- Get a queue number straight after booking.
- A live tracking page shows the number being served, how many people are ahead, the estimated wait, and the estimated turn time.
- Alerts when you're **next** (second in line) and when it's **your turn**: an on-screen toast, a chime, vibration, and a system notification if allowed.
- Cancel while still waiting.

**Owner**
- Signs in with email and password.
- **Call next** serves the next waiting customer and closes the one being served.
- Per-booking actions: Call, Done, No-show, Cancel.
- Day switcher with pending counts, status filters, and per-status totals.
- Dashboard refreshes every 5 seconds.

## Quick start

Requires Node.js 20 or newer.

```powershell
npm install
```

Create `.env.local` in the project root (see `.env.example`):

```powershell
npm run hash-password -- "choose-a-strong-password"
```

Copy the printed `OWNER_PASSWORD_HASH=...` line into `.env.local`, then add:

```
OWNER_EMAIL=you@example.com
SESSION_SECRET=<at least 32 random characters>
SHOP_TIMEZONE=Asia/Karachi
```

Generate a session secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Start the app:

```powershell
npm run dev
```

- Customer site: http://localhost:3000
- Owner sign-in: http://localhost:3000/admin/login

## Configuration

Shop name, services, opening hours, slot length, slot capacity, and the booking window are in [src/config/shop.ts](src/config/shop.ts).

| Setting | Default | Meaning |
| --- | --- | --- |
| `OPENING_MINUTES` / `CLOSING_MINUTES` | 10:00 to 20:00 | Opening hours |
| `SLOT_INTERVAL_MINUTES` | 30 | Length of each time slot |
| `SLOT_CAPACITY` | 3 | Maximum active bookings per slot |
| `BOOKING_WINDOW_DAYS` | 7 | How far ahead customers can book |

Environment variables (`.env.local`, never commit it):

| Variable | Required | Purpose |
| --- | --- | --- |
| `OWNER_EMAIL` | Yes | Owner sign-in email |
| `OWNER_PASSWORD_HASH` | Yes | scrypt hash from `npm run hash-password` |
| `SESSION_SECRET` | Yes | Signs the owner session cookie (32+ characters) |
| `SHOP_TIMEZONE` | No | IANA timezone for hours and slots. Defaults to the server's timezone. |

## How the queue works

- Each booking gets a **queue number** (token) that is unique per day and assigned in booking order. Numbers are never reused on the same day, even after a cancellation.
- Customers are served in token order.
- **Next** means exactly one person is ahead (the customer is second in line). **Your turn** means the customer is being served, or first in line and due.
- A booking only becomes "next" or "your turn" on its own day and within 30 minutes of its slot. Future bookings stay as "waiting", so nobody is alerted for a slot that hasn't arrived.
- The **estimated turn time** is the later of "now" and the booked slot, plus the total service time of the people ahead.

## Project structure

```
src/
  app/                    Routes only. Pages call services and render feature components.
    (site)/               Customer pages: home, /book, /queue/[id] (shared header and footer)
    admin/                Owner pages: /admin/login and the guarded /admin dashboard
    api/                  JSON endpoints: queue status, availability, public shop status
  features/
    booking/              Booking types, validation (Zod), slot availability, booking rules,
                          booking service, customer booking UI
    queue/                Queue rules (pure), queue snapshot service, tracking UI and alerts
    admin/                Owner service, server actions, dashboard UI
    landing/              Home page sections
  lib/
    auth/                 Owner credentials, password hashing, signed session cookie
    db/jsonStore.ts       File-backed store with a write lock and atomic saves
    time.ts               Shop-timezone helpers
  components/             Shared UI (Button, TextField, animations)
  config/shop.ts          Services, hours, capacity
scripts/hash-password.mjs Generates the owner password hash
```

Layering: UI components call server actions or the API. Actions and API routes validate input and call services. Services apply the pure rules in `*Rules.ts` and persist through the repository. The UI never talks to the store directly.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (time, availability, queue rules, password check) |
| `npm run hash-password -- "<password>"` | Generate an owner password hash |

## Data storage

Bookings are stored in `data/store.json`. The folder is git-ignored. The JSON store suits one server running locally or on a long-lived host. It is **not suitable for serverless hosts such as Vercel**, whose filesystem is read-only and not shared between instances.

To move to a database (for example Supabase Postgres), replace `src/lib/db/jsonStore.ts` and `src/features/booking/bookingRepository.ts`. Business rules and UI stay the same.

## Security notes

- Owner routes check a signed, HttpOnly, SameSite cookie with a 12-hour expiry. Server actions check the session too.
- Passwords are stored as scrypt hashes, and credentials are compared in constant time.
- Customer input is validated on the client and again on the server with Zod.
- A hidden honeypot field blocks simple bots on the booking form.
- The public status endpoint returns only a token number and a count, never customer names.
- Tracking pages are `noindex`. A booking's ID (a random UUID) is what grants access to its page, so keep the link private.

Not yet included: rate limiting on sign-in and booking, SMS or WhatsApp notifications, and multiple owner accounts.
