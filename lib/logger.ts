/**
 * Signal Desk — Centralised Error Logger
 * Drop this in lib/logger.ts in every app.
 * Uses Vercel's built-in logging (zero config, zero cost).
 * When Sentry is added later, replace the console calls here only.
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug'

interface LogEntry {
  level: LogLevel
  message: string
  context?: Record<string, unknown>
  userId?: string
  requestId?: string
  timestamp: string
}

function log(level: LogLevel, message: string, context?: Record<string, unknown>) {
  const entry: LogEntry = {
    level,
    message,
    context,
    timestamp: new Date().toISOString(),
  }

  // Structured JSON logging — Vercel captures this automatically
  if (level === 'error') {
    console.error(JSON.stringify(entry))
  } else if (level === 'warn') {
    console.warn(JSON.stringify(entry))
  } else {
    console.log(JSON.stringify(entry))
  }
}

export const logger = {
  info:  (msg: string, ctx?: Record<string, unknown>) => log('info',  msg, ctx),
  warn:  (msg: string, ctx?: Record<string, unknown>) => log('warn',  msg, ctx),
  error: (msg: string, ctx?: Record<string, unknown>) => log('error', msg, ctx),
  debug: (msg: string, ctx?: Record<string, unknown>) => {
    if (process.env.NODE_ENV === 'development') log('debug', msg, ctx)
  },
}

/**
 * Usage in API routes:
 * 
 * import { logger } from '@/lib/logger'
 * 
 * export async function POST(req: Request) {
 *   try {
 *     const body = await req.json()
 *     logger.info('Signup received', { email: body.email })
 *     // ... your logic
 *   } catch (err) {
 *     logger.error('Signup failed', { error: String(err) })
 *     return Response.json({ error: 'Internal error' }, { status: 500 })
 *   }
 * }
 */
