# Guardia Command — Claude Code Master Brief

## What this is
Next.js 14 + TypeScript + Firebase + Mapbox + Recharts + Anthropic API.
Command centre dashboard for Guardia — the safety app. Not a consumer UI. Built for security operators, dispatchers, and analysts.
Vercel deployment. Firebase Firestore as the live data layer.

## Deploy rule
ALWAYS: npx vercel --prod

## Design system
- Background: #0a0c10 (near-black, darker than Signal Desk)
- Text primary: #f5f5f7
- Text secondary: rgba(255,255,255,0.30–0.45)
- Accent red: #FF4A5C — active alerts, danger states
- Accent green: #30D158 — resolved, safe, confirmed
- Accent amber: #FFD60A — warnings, false alarms, elevated risk hours
- Accent purple: #c47bff — shake triggers, route-timeout events
- Accent teal: #6dffb8 — active users, community metrics
- Border: rgba(255,255,255,0.07)
- Card background: rgba(255,255,255,0.02)
- Sidebar width: fixed, dark, icon-driven navigation
- Font: Inter — monospaced (font-mono) for data, semibold for labels
- Eyebrows: font-mono, 10px, uppercase, tracking-widest, rgba(255,255,255,0.30)

## Motion principles
This is a command centre — calm, serious, never playful.
- No bounce, no spring animations
- Pulse animation only on live indicator dots (animate-pulse)
- Data loads with opacity fade — no movement
- Charts render on mount with a subtle ease — no dramatic entrance
- Colour changes are instant — status is always immediately legible

## Firebase / Firestore collections
- `sos_alerts` — all SOS events. Fields: userId, status, source, createdAt, location, audioChunks
- `guardians` — registered app users. Fields: userId, status, lastSeen, location
- `dispatch_records` — Phase 4. Links alerts to responder units.
- `incident_reports` — community-filed reports (not SOS). Used in zone health scoring.

## Hooks (lib/hooks/)
- `useSOSAlerts` — live listener: active alerts only
- `useAllSOSAlerts` — last 30 days, not filtered to active. Used for analytics.
- `useGuardianStatus` — live guardian count and locations

## Analytics system (lib/utils/analytics.ts)
All pure functions — no Firebase calls inside. Pass pre-fetched alert arrays.
- `buildDailyCounts(alerts, days)` — daily incident counts for N-day window
- `buildHourlyCounts(alerts)` — 24-hour distribution array
- `buildTriggerBreakdown(alerts)` — manual / shake / route_timeout counts for donut chart
- `statusBreakdown(alerts)` — active / resolved / false_alarm for donut chart
- `calculateZoneHealth(alerts, guardianCount, incidentReportsCount)` — returns ZoneHealthBreakdown (0–100)
- `healthColor(score)` — returns green/amber/red based on score

## Zone Health Score — 0 to 100
Five components:
1. Frequency trend (30 pts): fewer incidents vs last week = better
2. Resolution rate (20 pts): % of alerts resolved
3. Response time (25 pts): STUBBED at 18 — needs dispatch_records in Phase 4
4. Community activity (15 pts): incident reports filed by users
5. Coverage density (10 pts): active guardian count

## Analytics page — /dashboard/analytics
File: app/dashboard/analytics/page.tsx
Layout: 3-column grid. Left: ZoneHealthScore + VeraPatternPanel. Centre+right: 4 chart panels.
Summary pills at top: Active now, Last 7 days, Resolution rate, Active users.
Response Performance section intentionally stubbed — awaiting dispatch_records (Phase 4).

## Analytics components (components/analytics/)
- `ZoneHealthScore.tsx` — circular 0–100 score, 5-component breakdown bars
- `IncidentTrendChart.tsx` — 14-day area chart (recharts, AreaChart)
- `TriggerBreakdownChart.tsx` — trigger donut + status donut side by side (recharts, PieChart)
- `HourlyActivityChart.tsx` — 24-hour bar chart, 18h–23h highlighted amber (SA peak-risk hours)
- `VeraPatternPanel.tsx` — on-demand Vera AI analysis: 7-day pattern intelligence, hotspots, anomalies, recommendations

## Vera AI (components/vera/ + app/api/vera/)
- `VeraPatternPanel.tsx` — UI: calls /api/vera/patterns on demand. Shows hotspots, time patterns, anomalies, operational recommendations.
- `app/api/vera/patterns/route.ts` — POST: receives last 7 days of incidents → sends to Anthropic API → returns pattern intelligence. Uses prompt caching.
- Vera voice: ElevenLabs Rachel. Voice ID from .env.local as ELEVENLABS_VERA_VOICE_ID.
- ElevenLabs API key in .env.local as ELEVENLABS_API_KEY — never in browser.

## Vera voice — where and when she speaks
Vera speaks everywhere she operates. Nobody in danger reads. Nobody in a control room should have to.

### Mobile app (already built — Guardia V3)
- Vera speaks safe routes: turn-by-turn via ElevenLabs Rachel
- Vera speaks SOS confirmations and status updates
- Audio session config: playsInSilentModeIOS: true — she speaks even when phone is silenced

### Command dashboard (build next)
- Morning brief: Vera reads the brief aloud when the operator opens the dashboard. Auto-plays. One click to pause.
- New high-priority incident: Vera speaks the alert — "Priority 9. Shake trigger. Sandton City parking level 2. No contact response. Dispatching now."
- Dispatch confirmation: Vera confirms — "Unit 7 dispatched. 4-minute ETA via N1."
- Route recommendation: when operator assigns a unit, Vera speaks the recommended route
- Pattern alert: when Vera detects an anomaly, she speaks it — "Three incidents in the same block in 40 minutes. Possible coordinated activity."
- Implementation: /api/vera/speak route — POST text → ElevenLabs TTS → returns audio stream → plays in browser via Web Audio API
- Volume control in top bar. Never mute by default — operator must choose to mute.

## Vera identity rules
- Vera is Guardia's AI. Calm, authoritative, never panicked — even when reporting danger.
- She speaks in short declarative sentences. No filler. No pleasantries.
- She never introduces herself mid-session. Operators know who she is.
- She does not ask questions. She states, recommends, confirms.
- In text: same voice — terse, data-first, no warmth performance.
- Never make Vera sound like a consumer assistant. She is a command intelligence.

## Pages with errors — not yet built (Phase 4)
- /dashboard/settings — Settings page. Needs: organisation profile, zone configuration, operator management, notification preferences.
- /dashboard/units — Unit Management. Needs: add/remove response units, assign operators, track unit status and location.
- /dashboard/evidence — Evidence Vault. Needs: browse all evidence packages by incident, download audio/location/timeline bundles, chain-of-custody documents.
These pages should show a clean "Coming in Phase 4" placeholder for now rather than an error. Build proper pages in Phase 4.

## What's built — Phase 1 complete
- Auth: login page, Firebase auth, protected dashboard routes
- Layout: Sidebar, TopBar (live alert count)
- Map: Mapbox GL — live alert pins, guardian locations
- Incidents: live SOS alert list, alert detail drawer
- Analytics: full analytics page (see above)

## Phase 4 — next build (approved)
- Rideshare module: Uber/Bolt integration. Panic button → silent dispatch of rideshare vehicle.
- Insurance module: anonymised incident data export. Zone risk scores for insurers.
- Military module: offline mesh networking for conflict zone use (SANDF, SADC, UN missions).
- Dispatch records: write to `dispatch_records` collection when Dispatch button is activated.
  - This unblocks the Response Performance section in Analytics.

## What NOT to change
- Do NOT rewrite the analytics utility functions — they are tested against live data
- Do NOT change the zone health scoring algorithm without updating this file
- Do NOT add GSAP or animation libraries — CSS transitions + Tailwind only
- Do NOT remove the Response Performance stub — it gets filled in Phase 4, not deleted
- Do NOT change the Vera prompt caching setup — Anthropic prompt caching is intentional for cost

## Mapbox
Token in .env.local as NEXT_PUBLIC_MAPBOX_TOKEN
Do not hardcode the token anywhere.

## Environment variables
All in .env.local — never in code, chat, or version control.
Required: NEXT_PUBLIC_FIREBASE_*, NEXT_PUBLIC_MAPBOX_TOKEN, ANTHROPIC_API_KEY
