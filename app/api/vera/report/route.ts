import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { VERA_SYSTEM_PROMPT, REPORT_USER_PROMPT } from '@/lib/vera/prompts'
import type { VeraReport, VeraReportRequest } from '@/types/vera'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY not configured' },
      { status: 503 }
    )
  }

  let body: VeraReportRequest
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { alertId, source, latitude, longitude, createdAt, resolvedAt, contactCount, outcome, assessment } = body

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: [
        {
          type: 'text',
          text: VERA_SYSTEM_PROMPT,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: REPORT_USER_PROMPT({
            alertId,
            source,
            latitude,
            longitude,
            createdAtISO: createdAt,
            resolvedAtISO: resolvedAt,
            contactCount,
            outcome,
            priorityScore: assessment?.priorityScore,
            veraSummary: assessment?.summary,
          }),
        },
      ],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''

    let parsed: Omit<VeraReport, 'alertId' | 'generatedAt'>
    try {
      const clean = raw.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
      parsed = JSON.parse(clean)
    } catch {
      return NextResponse.json({ error: 'Vera returned unparseable response', raw }, { status: 502 })
    }

    const report: VeraReport = {
      alertId,
      generatedAt: Date.now(),
      ...parsed,
    }

    return NextResponse.json(report)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('Vera report error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
