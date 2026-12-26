# EventFlow Check-in

Event registration, QR tickets and door check-in for EventFlow Africa. Part of the EventFlow family (Forms, DP, Check-in).

Organizers create an event, share a registration link, approve guests if they want, and check people in at the door by scanning QR codes. Guests get a ticket page and three emails.

## Stack

- **Next.js 16** (App Router, Turbopack, `cacheComponents` on), React, TypeScript
- **Tailwind CSS v4**, lucide-react, framer-motion
- **Firebase**: Auth (email + password, email verification required) and Firestore. Runs on the free Spark plan.
- **Cloudinary**: image uploads (profile photo, event cover), signed on the server
- **Email**: any Resend-compatible provider (default Notix), sent from Next.js API routes
- **Hosting**: Vercel. A GitHub Actions job triggers the reminder emails.
- Fonts: Dela Gothic One (`.display`, headlines) and Noto Sans (body)

## Getting started

```
npm install
cp .env.example .env.local   # fill in the values, see "Environment variables"
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run lint`. Type-check with `npx tsc --noEmit`.

Publish the Firestore rules: copy `firestore.rules` into Firebase console, Firestore, Rules, then Publish. **Re-publish whenever this file changes.**

## Environment variables

Set them in `.env.local` for local work and in Vercel for production. Restart or redeploy after changing any.

| Variable | Where it's used | Notes |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` | Browser | Firebase console, Project settings, Web app |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Browser | Public |
| `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Server only | Signs uploads |
| `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY` | Server only | Service account JSON (`client_email`, `private_key`). Keep the `\n` characters. **Treat as a password: it can read the whole project.** |
| `ADMIN_EMAILS` | Server only | Comma-separated emails allowed into `/admin` (must be verified accounts) |
| `EMAIL_API_KEY`, `EMAIL_FROM` | Server only | e.g. `EventFlow Check-in <hello@yourdomain.com>`. The domain must be verified with the email provider |
| `EMAIL_API_BASE` | Server only | Optional. Default `https://app.usenotix.dev/api/compat/resend`. For Resend: `https://api.resend.com` |
| `CRON_SECRET` | Server only | Any long random string. Same value as the GitHub secret below |
| `PAYSTACK_SECRET_KEY` | Server only | Paystack secret key (`sk_test_...` to test, `sk_live_...` for real money). Set the Paystack webhook URL to `https://YOUR-SITE/api/paystack/webhook` |

Never prefix server-only values with `NEXT_PUBLIC_`.

GitHub repo secrets (Settings, Secrets and variables, Actions): `CRON_SECRET` and `APP_URL` (live site address, no trailing slash). `.github/workflows/reminders.yml` calls `/api/cron/reminders` every 5 minutes.

## How it fits together

### Pages
| Route | Purpose |
|---|---|
| `/`, `/pricing`, `/sign-in`, `/get-started`, `/forgot-password`, `/verify-email` | Marketing and auth |
| `/dashboard` | Organizer workspace: events, event workspace (Overview, Registrations, Access, Check-in), billing, settings |
| `/e/[id]` | Public registration page for an event |
| `/t/[token]` | A guest's ticket (QR + 8-digit code). The token is the secret |
| `/scan/[code]` | Public door scanner for staff, opened from a door link (no sign-in) |
| `/admin` | EventFlow staff panel (users, events, payments, suspend). Hidden: non-staff see "Page not found" |

### Firestore data
- `events/{id}`: the event (owner, settings, status, `registered` / `checkedIn` counters, `checkinAt` in ms, `suspended` flag set only by staff)
- `events/{id}/registrations/{emailHash}`: one per guest. The id is the SHA-256 of the lower-cased email (first 32 hex chars), so one email can register once. Holds `status` (pending / approved / rejected), `ticket` (32-hex secret), `code` (8 digits), `checkedInAt`, and email-sent markers (`confirmationSentAt`, `reminderSentAt`, `checkinEmailSentAt`)
- `events/{id}/secrets/{invite|door|forms}`: owner-only secrets (invitation code, door link code, Forms key)
- `tickets/{token}`: public, readable by `get` only. Holds just what the ticket page needs
- `notifications/{id}`: organizer bell notifications
- Server-only writes: `credits/{uid}` (`purchased`) and `payments/{reference}` (owners may read their own). Server-only entirely: `doorLinks/{code}`, `connectKeys/{key}`

Public registration is one atomic batch from the browser: counter +1, registration, ticket and notification. The rules (`firestore.rules`) tie them together using `getAfter` / `existsAfter`. Capacity and duplicate limits are only partly enforced by rules; a server-side registration route would be airtight (the Forms connection already works that way).

### Server routes (`src/app/api`)
- `cloudinary/sign`: verifies the Firebase ID token, returns a signed upload
- `email`: sends the confirmation (guest proves it with their ticket token, or the organizer) and check-in emails; each is sent once
- `cron/reminders`: protected by `CRON_SECRET`; emails each approved guest once when check-in is 30 to 60 minutes away
- `door`: organizer creates or turns off a door link; staff scan with it (checks in, no sign-in)
- `connect/key`: organizer creates or turns off the Forms key for an event
- `connect/forms`: **EventFlow Forms calls this** to add a guest (Bearer key, one registration per email)
- `admin`: staff panel data and suspend actions, restricted to `ADMIN_EMAILS`

Server code that touches Firestore uses the Admin SDK (`src/lib/admin-server.ts`), which bypasses the rules, so every route does its own authorization.

### Emails
Three emails, built in `src/lib/email/`: confirmation (after registering or approval), a 1-hour reminder, and a thank-you after check-in. Confirmation and reminder wording is fixed and includes a Google Maps link and the guest's code. Only the after-check-in message is edited by the organizer (Access step). Check-in time is required on every event: the reminder is timed from it.

### Other features
- **Invitation-only events**: the organizer sets an 8-character code; guests enter it in the form. The rules check it against the private `secrets/invite` document.
- **Door link**: short link for staff, with sound and vibration feedback per result (`src/lib/feedback.ts`). Works online only.
- **CSV import / export** of guests (`src/lib/csv-import.ts`, `src/lib/csv.ts`).
- **Payments (Paystack):** `/api/paystack/checkout` starts a payment (price chosen on the server from `CREDIT_PACKAGES`), the organizer pays on Paystack, `/api/paystack/webhook` (signature checked) and `/api/paystack/verify` (return page) confirm with Paystack and add the credits exactly once.
- **Credits:** one pool per account: `50 free + purchased - used` (`lib/credits.ts`). A credit is used once per guest: when they register (open and invitation events) or when the organizer first approves them (approval events). Rejecting never refunds; restoring a charged guest is free. At zero credits, public registration shows "Registration is currently closed", approval is blocked, and the organizer sees a banner and a notification. The rules live in `lib/charge.ts` (pure, unit-tested); `lib/registrations-server.ts` applies them atomically.
- **Guests are written only by the server:** `/api/register` (public form), `/api/registrations` (approve / reject / restore), `/api/import` (CSV, 200 per request) and `/api/connect/forms` (Forms). Firestore rules forbid the browser from creating registrations, tickets or notifications, so credits cannot be bypassed. The browser may only check guests in (`checkedInAt`).

### Code map
- `src/lib/event-form.ts`: the event draft, validation, defaults, Firestore mapping
- `src/lib/events-db.ts`: all client Firestore reads and writes for events and registrations
- `src/lib/registration.ts`, `src/lib/ticket.ts`: registration rules, ticket tokens, QR scan parsing
- `src/lib/admin-server.ts`: Admin SDK setup and the admin/owner checks
- `src/components/events/wizard`: create / edit event steps
- `src/components/events/workspace`: event workspace tabs and cards
- `src/components/dashboard`: dashboard shell, sidebar, topbar
- `AGENTS.md`: notes for AI coding tools

## Testing notes
- The Firestore emulator needs a Java download that may be blocked in some environments, so Firestore behaviour (rules, batches, counters, emails) should be tested on a real Firebase project. The Firebase Auth emulator works: set `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` (and `FIREBASE_AUTH_EMULATOR_HOST` for server routes).
- Real camera scanning must be tried on a phone over HTTPS.

## Known gaps / next steps
- Payments (Paystack or Flutterwave): real credit balances, one credit per approved guest, payment history
- Forms integration: Check-in side is done; the Forms side (sending guests to `/api/connect/forms`) is built in the Forms project. EventFlow Tickets connection is not built
- Resend-email button for guests; confirmation emails for CSV-imported guests
- Staff accounts with names for scanning; delete / archive event; terms, privacy and 404 pages; attendee "my tickets" lookup
- Rate limiting on the public API routes