import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { VERA_SYSTEM_PROMPT } from '@/lib/vera/prompts'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 503 })
  }

  let body: {
    incidents: Array<{
      id: string
      source: string
      createdAt: string
      latitude: number
      longitude: number
      status: string
    }>
    zone: string
    windowDays: number
  }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { incidents, zone, windowDays } = body

  const prompt = `Analyse incident patterns for Guardia Command operators in ${zone} over the last ${windowDays} days.

Total incidents: ${incidents.length}

Incident data:
${incidents
  .map((i) => {
    const d = new Date(i.createdAt)
    return `- ${d.toLocaleDateString('en-ZA')} ${d.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })} | ${i.source} | ${i.status} | ${i.latitude.toFixed(3)},${i.longitude.toFixed(3)}`
  })
  .join('\n')}

Return JSON with this exact structure:
{
  "hotspots": ["<2-3 geographic or time-based patterns observed>"],
  "timePatterns": "<1-2 sentences on time-of-day or day-of-week patterns>",
  "triggerAnalysis": "<1-2 sentences on what the trigger type distribution tells operators>",
  "trendDirection": <"improving" | "stable" | "worsening">,
  "trendSummary": "<1 sentence trend summary>",
  "operationalRecommendations": ["<2-3 specific actionable recommendations for this zone>"],
  "anomalies": ["<any unusual patterns, clusters, or outliers. Empty array if none.>"]
}`

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 768,
      system: [
        {
          type: 'text',
          text: VERA_SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''

    let parsed
    try {
      const clean = raw.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
      parsed = JSON.parse(clean)
    } catch {
      return NextResponse.json({ error: 'Vera returned unparseable response', raw }, { status: 502 })
    }

    return NextResponse.json({ ...parsed, generatedAt: Date.now() })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
