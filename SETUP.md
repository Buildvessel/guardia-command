# Guardia Command — Setup Guide

## Test Operator Account

Create the test operator in the Firebase console before first login:

1. Go to https://console.firebase.google.com/project/guardia-2b7af/authentication/users
2. Click "Add user"
3. Email: `test@command.myguardia.app`
4. Password: `guardia2026`
5. Click "Add user"

This account is for local development only. Production operators should be created through the operators management panel (Phase 4).

## Mapbox Token

1. Go to https://account.mapbox.com/access-tokens/
2. Create a new public token with `styles:read` and `tiles:read` scopes
3. Paste it into `.env.local` as `NEXT_PUBLIC_MAPBOX_TOKEN`

Without a Mapbox token, the map renders a dark placeholder. All other functionality (incident feed, Firebase subscriptions, auth) works without it.

## Environment Variables

All required variables are in `.env.local`. Never commit this file.

Required for core functionality:
- `NEXT_PUBLIC_FIREBASE_*` — all pre-filled from guardia-2b7af project

Required for map:
- `NEXT_PUBLIC_MAPBOX_TOKEN` — get at account.mapbox.com

Required for Phase 2 (Vera AI):
- `ANTHROPIC_API_KEY` — get at console.anthropic.com

## Running Locally

```bash
npm run dev
```

Open http://localhost:3000 — redirects to /login automatically.

## Firebase Collections

The dashboard reads from these existing collections in guardia-2b7af:
- `sos_alerts` — active SOS events from mobile app
- `active_incidents` — community broadcast incidents
- `guardian_status` — user location heartbeats

No writes in Phase 1 (read-only dashboard). Dispatch and resolution actions will write to Firestore in Phase 2.

## Deployment

```bash
npx vercel --prod
```

Set custom domain: `command.myguardia.app` in Vercel dashboard → Project Settings → Domains.
