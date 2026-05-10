# Safety Connect MVP

A consent-based safety web app prototype that supports:

- Phone OTP sign-in (stubbed UI flow)
- Trusted contact invites by phone number
- Consent management for location and screen sharing
- SOS and check-in actions
- Screen sharing requests that require explicit host approval
- Full audit event capture in backend API

> This project intentionally **does not** implement covert access, remote control, or hidden surveillance.

## Tech

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment

Copy `.env.example` to `.env.local` and fill values when integrating Supabase.

## Bug fixes in current revision

- Added UI error handling for failed audit API calls.
- Added phone normalization + validation to avoid invalid invites.
- Added disabled/loading interaction state to prevent duplicate submissions.
- Improved accessibility with `aria-live` status updates and labeled phone input.
- Hardened audit API validation and persistent in-process storage for dev hot reload.

## Notes

Current implementation is MVP UI + API stubs and in-memory demo behavior to show safe architecture. Replace stubs with Supabase Auth, DB, and Realtime for production.
