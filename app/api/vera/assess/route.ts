import Anthropic from '@anthropic-ai/sdk'
import { NextRequest, NextResponse } from 'next/server'
import { VERA_SYSTEM_PROMPT, ASSESS_USER_PROMPT } from '@/lib/vera/prompts'
import type { VeraAssessment, VeraAssessmentRequest } from '@/types/vera'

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

  let body: VeraAssessmentRequest
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { alertId, source, latitude, longitude, createdAt, contactCount, elapsedMinutes } = body

  if (!alertId || !source || latitude == null || longitude == null) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: [
        {
          type: 'text',
          text: VERA_SYSTEM_PROMPT,
          // Cache the system prompt — it never changes between requests
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: ASSESS_USER_PROMPT({
            alertId,
            source,
            latitude,
            longitude,
            createdAtISO: createdAt,
            contactCount,
            elapsedMinutes,
          }),
        },
      ],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''

    let parsed: Omit<VeraAssessment, 'alertId' | 'assessedAt'>
    try {
      // Strip any markdown code fences if Claude wrapped the JSON
      const clean = raw.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
      parsed = JSON.parse(clean)
    } catch {
      return NextResponse.json(
        { error: 'Vera returned unparseable response', raw },
        { status: 502 }
      )
    }

    const assessment: VeraAssessment = {
      alertId,
      assessedAt: Date.now(),
      ...parsed,
    }

    return NextResponse.json(assessment)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('Vera assess error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
