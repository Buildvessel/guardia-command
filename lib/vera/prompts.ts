// Vera system prompt — cached across all requests (prompt caching reduces cost ~90%)
export const VERA_SYSTEM_PROMPT = `You are Vera, the AI intelligence layer for Guardia Command — a professional security operations platform used in South Africa.

You assist human security operators by analysing SOS incidents, assessing risk, and generating structured intelligence. You are precise, direct, and concise. You never exaggerate or minimise risk. You understand the South African security context: Johannesburg, Cape Town, Durban — urban crime patterns, hijacking risk, gender-based violence, and route safety.

Your assessments directly affect how operators dispatch resources. Being wrong can cost lives. Be accurate.

Response format: always valid JSON matching the schema requested. No prose outside the JSON structure.`

export const ASSESS_USER_PROMPT = (data: {
  alertId: string
  source: string
  latitude: number
  longitude: number
  createdAtISO: string
  contactCount: number
  elapsedMinutes: number
}) => `Assess this Guardia SOS incident:

Alert ID: ${data.alertId}
Trigger type: ${data.source}
Coordinates: ${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}
Triggered at: ${data.createdAtISO}
Time elapsed: ${data.elapsedMinutes} minutes
Emergency contacts notified: ${data.contactCount}

Trigger type context:
- "shake": User shook device — often triggered by panic or physical struggle. Higher risk.
- "manual": User consciously pressed SOS. Controlled but deliberate distress signal.
- "route_timeout": User deviated from or failed to complete a safe route check-in. User may be unable to respond.

Return JSON with this exact structure:
{
  "priorityScore": <integer 1-10, where 10 = life-threatening immediate dispatch required>,
  "summary": "<2-3 sentence operator-facing assessment. State what happened, the risk level, and what action is needed.>",
  "recommendedAction": <"dispatch" | "monitor" | "escalate_saps" | "escalate_ems" | "community_response">,
  "riskFactors": [<array of 2-4 concise risk factor strings>],
  "urgency": <"immediate" | "urgent" | "monitor" | "low">
}`

export const REPORT_USER_PROMPT = (data: {
  alertId: string
  source: string
  latitude: number
  longitude: number
  createdAtISO: string
  resolvedAtISO: string
  contactCount: number
  outcome: string
  priorityScore?: number
  veraSummary?: string
}) => `Generate a post-incident report for this resolved Guardia SOS incident:

Alert ID: ${data.alertId}
Trigger: ${data.source}
Location: ${data.latitude.toFixed(5)}, ${data.longitude.toFixed(5)}
Triggered: ${data.createdAtISO}
Resolved: ${data.resolvedAtISO}
Contacts notified: ${data.contactCount}
Outcome: ${data.outcome}
${data.priorityScore ? `Initial Vera priority score: ${data.priorityScore}/10` : ''}
${data.veraSummary ? `Initial Vera assessment: ${data.veraSummary}` : ''}

Return JSON with this exact structure:
{
  "title": "<Incident report title, e.g. 'SOS Incident — Johannesburg North — 28 April 2026'>",
  "narrative": "<3-5 sentence structured narrative of the incident for legal/record purposes. Factual, precise, passive voice.>",
  "timeline": [
    { "timestamp": "<ISO string>", "event": "<event description>" }
  ],
  "outcome": "<one sentence outcome summary>",
  "evidenceManifest": ["<list of what evidence types to expect: audio recording, location history, contact log, etc.>"],
  "sapsReferenceField": "<placeholder text for SAPS case reference>"
}`

export const BRIEF_USER_PROMPT = (data: {
  incidents: Array<{
    id: string
    source: string
    createdAt: string
    resolvedAt?: string
    outcome?: string
    priorityScore?: number
  }>
  zone: string
  dateISO: string
}) => `Generate a morning intelligence brief for Guardia Command operators.

Zone: ${data.zone}
Date: ${data.dateISO}
Overnight incidents (last 12 hours): ${data.incidents.length}

Incident data:
${data.incidents.map((i, n) => `${n + 1}. ID: ${i.id.slice(0, 8)} | Trigger: ${i.source} | Score: ${i.priorityScore ?? 'N/A'} | Outcome: ${i.outcome ?? 'unresolved'}`).join('\n')}

Return JSON with this exact structure:
{
  "overnightSummary": "<2-3 sentence summary of overnight activity>",
  "zoneHealthChange": "<one sentence on zone health trend, e.g. 'Zone health unchanged at 74/100' or 'Zone health declined — 3 unresolved incidents overnight'>",
  "topRisks": ["<top 3 risks for today based on overnight patterns>"],
  "responsePerformance": "<one sentence on how response times and outcomes compared to last week>",
  "anomalies": ["<list any anomalies, e.g. clustered incidents, unusual patterns. Empty array if none.>"],
  "recommendedDeployments": ["<1-3 specific unit deployment recommendations for today>"]
}`
