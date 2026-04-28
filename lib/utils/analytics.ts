import { SOSAlert } from '@/types'
import { Timestamp } from 'firebase/firestore'

export interface DailyCount {
  date: string // 'DD MMM'
  count: number
}

export interface HourlyCount {
  hour: number
  label: string // '00h', '06h', etc.
  count: number
}

export interface TriggerBreakdown {
  name: string
  value: number
  color: string
}

export interface ZoneHealthBreakdown {
  total: number
  frequencyScore: number   // 30 pts max
  resolutionScore: number  // 20 pts max
  responseScore: number    // 25 pts max (placeholder)
  communityScore: number   // 15 pts max
  coverageScore: number    // 10 pts max
}

// Build daily incident counts for the last N days
export function buildDailyCounts(alerts: SOSAlert[], days = 14): DailyCount[] {
  const counts: Record<string, number> = {}

  // Initialise all days to 0
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' })
    counts[key] = 0
  }

  for (const alert of alerts) {
    if (!alert.createdAt) continue
    const d = alert.createdAt.toDate()
    const daysAgo = (Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)
    if (daysAgo > days) continue
    const key = d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' })
    if (key in counts) counts[key]++
  }

  return Object.entries(counts).map(([date, count]) => ({ date, count }))
}

// Hourly incident distribution
export function buildHourlyCounts(alerts: SOSAlert[]): HourlyCount[] {
  const counts = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    label: `${String(i).padStart(2, '0')}h`,
    count: 0,
  }))

  for (const alert of alerts) {
    if (!alert.createdAt) continue
    const hour = alert.createdAt.toDate().getHours()
    counts[hour].count++
  }

  return counts
}

// Trigger type breakdown for pie chart
export function buildTriggerBreakdown(alerts: SOSAlert[]): TriggerBreakdown[] {
  const counts: Record<string, number> = { manual: 0, shake: 0, route_timeout: 0 }

  for (const alert of alerts) {
    const src = alert.source ?? 'manual'
    counts[src] = (counts[src] ?? 0) + 1
  }

  return [
    { name: 'Manual', value: counts.manual, color: '#FF4A5C' },
    { name: 'Shake', value: counts.shake, color: '#FFD60A' },
    { name: 'Route timeout', value: counts.route_timeout, color: '#c47bff' },
  ].filter((d) => d.value > 0)
}

// Zone health score — 0 to 100
export function calculateZoneHealth(
  alerts: SOSAlert[],
  guardianCount: number,
  incidentReportsCount: number
): ZoneHealthBreakdown {
  const now = Date.now()
  const oneWeekMs = 7 * 24 * 60 * 60 * 1000

  const lastWeek = alerts.filter(
    (a) => a.createdAt && now - a.createdAt.toMillis() <= oneWeekMs
  )
  const prevWeek = alerts.filter((a) => {
    if (!a.createdAt) return false
    const age = now - a.createdAt.toMillis()
    return age > oneWeekMs && age <= 2 * oneWeekMs
  })

  // Frequency trend: fewer incidents vs last week = better
  let frequencyScore = 20 // neutral
  if (prevWeek.length > 0) {
    const change = (lastWeek.length - prevWeek.length) / prevWeek.length
    if (change <= -0.2) frequencyScore = 30       // improving
    else if (change <= 0.1) frequencyScore = 22   // stable
    else if (change <= 0.3) frequencyScore = 14   // worsening
    else frequencyScore = 6                        // significantly worse
  } else if (lastWeek.length === 0) {
    frequencyScore = 30
  }

  // Resolution rate
  const thirtyDayAlerts = alerts.slice(0, 100)
  const resolved = thirtyDayAlerts.filter((a) => a.status === 'resolved').length
  const resolutionRate = thirtyDayAlerts.length > 0 ? resolved / thirtyDayAlerts.length : 0
  const resolutionScore = Math.round(resolutionRate * 20)

  // Response time — placeholder until dispatch records exist
  const responseScore = 18

  // Community activity
  const communityScore = Math.min(15, Math.round((incidentReportsCount / 10) * 15))

  // Coverage density
  const coverageScore = Math.min(10, Math.round((guardianCount / 20) * 10))

  const total = frequencyScore + resolutionScore + responseScore + communityScore + coverageScore

  return {
    total: Math.min(100, Math.max(0, total)),
    frequencyScore,
    resolutionScore,
    responseScore,
    communityScore,
    coverageScore,
  }
}

export function healthColor(score: number): string {
  if (score >= 75) return '#30D158'
  if (score >= 50) return '#FFD60A'
  return '#FF4A5C'
}

export function statusBreakdown(alerts: SOSAlert[]) {
  const counts = { active: 0, resolved: 0, false_alarm: 0 }
  for (const a of alerts) {
    const s = a.status ?? 'active'
    if (s in counts) counts[s as keyof typeof counts]++
  }
  return [
    { name: 'Active', value: counts.active, color: '#FF4A5C' },
    { name: 'Resolved', value: counts.resolved, color: '#30D158' },
    { name: 'False alarm', value: counts.false_alarm, color: '#FFD60A' },
  ].filter((d) => d.value > 0)
}
