'use client'

import { useMemo } from 'react'
import { SOSAlert, GuardianStatus } from '@/types'

interface InsurancePanelProps {
  alerts: SOSAlert[]
  guardians: GuardianStatus[]
  loading: boolean
}

// Compute a zone-level risk index 0-100 from available data
function zoneRiskIndex(alerts: SOSAlert[], guardians: GuardianStatus[]): number {
  const now = Date.now()
  const last7 = alerts.filter(
    (a) => a.createdAt && now - a.createdAt.toMillis() < 7 * 24 * 60 * 60 * 1000
  ).length
  const shakeRatio = alerts.length > 0
    ? alerts.filter((a) => a.source === 'shake').length / alerts.length
    : 0
  const unresolvedRatio = alerts.length > 0
    ? alerts.filter((a) => a.status === 'active').length / alerts.length
    : 0

  // Higher activity + higher shake ratio + higher unresolved = higher risk
  const activity = Math.min(last7 * 5, 40)
  const shake = Math.round(shakeRatio * 30)
  const unresolved = Math.round(unresolvedRatio * 30)
  return Math.min(100, activity + shake + unresolved)
}

function riskColor(score: number): string {
  if (score >= 70) return '#FF4A5C'
  if (score >= 40) return '#FFD60A'
  return '#6dffb8'
}

function riskLabel(score: number): string {
  if (score >= 70) return 'High risk'
  if (score >= 40) return 'Moderate risk'
  return 'Low risk'
}

export function InsurancePanel({ alerts, guardians, loading }: InsurancePanelProps) {
  const riskScore = useMemo(() => zoneRiskIndex(alerts, guardians), [alerts, guardians])
  const color = riskColor(riskScore)

  const last30 = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
    return alerts.filter((a) => a.createdAt && a.createdAt.toMillis() >= cutoff)
  }, [alerts])

  const byTrigger = useMemo(() => {
    const counts = { manual: 0, shake: 0, route_timeout: 0 }
    for (const a of last30) {
      const s = a.source ?? 'manual'
      if (s in counts) counts[s as keyof typeof counts]++
    }
    return counts
  }, [last30])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#6dffb8]" />
          <span className="text-white/60 text-xs font-mono uppercase tracking-widest">Risk Intelligence</span>
        </div>
        <span className="text-white/20 text-[10px] font-mono uppercase tracking-wider">Live</span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-4">
        {/* Zone risk index */}
        <div
          className="rounded-lg p-4 border"
          style={{ backgroundColor: `${color}06`, borderColor: `${color}20` }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Zone Risk Index</span>
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded"
              style={{ color, backgroundColor: `${color}15`, border: `1px solid ${color}30` }}
            >
              {riskLabel(riskScore)}
            </span>
          </div>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-5xl font-semibold tabular-nums leading-none" style={{ color }}>
              {riskScore}
            </span>
            <span className="text-white/20 text-lg font-mono mb-1">/100</span>
          </div>
          <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${riskScore}%`, backgroundColor: color }}
            />
          </div>
          <p className="text-white/20 text-[10px] font-mono mt-2">
            Computed from {last30.length} incidents in the last 30 days · {guardians.length} active users
          </p>
        </div>

        {/* Incident statistics */}
        <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
          <p className="text-white/40 text-[10px] font-mono uppercase tracking-widest mb-3">Incident Statistics — 30 days</p>
          <div className="space-y-2.5">
            <StatRow label="Total incidents" value={last30.length} />
            <StatRow label="Manual triggers" value={byTrigger.manual} sublabel="Distress button pressed" />
            <StatRow label="Shake triggers" value={byTrigger.shake} sublabel="Higher risk — physical struggle" color="#FFD60A" />
            <StatRow label="Route timeouts" value={byTrigger.route_timeout} sublabel="Failed safe arrival check-in" />
            <StatRow label="Active users monitored" value={guardians.length} color="#6dffb8" />
          </div>
        </div>

        {/* Enrolled clients */}
        <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Enrolled Clients</p>
            <span className="text-white/15 text-[10px] font-mono">Requires enrollment API</span>
          </div>
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="w-8 h-8 rounded-full border border-[#6dffb8]/20 bg-[#6dffb8]/[0.05] flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#6dffb8]/50">
                <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M2 13c0-2.21 1.79-4 4-4s4 1.79 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M10 8l1.5 1.5L14 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-white/25 text-xs font-mono text-center">
              Client enrollment and individual safety scores available via the partners API at partners.myguardia.app
            </p>
          </div>
        </div>

        {/* Claim evidence */}
        <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
          <p className="text-white/40 text-[10px] font-mono uppercase tracking-widest mb-3">Claim-Linked Evidence</p>
          <div className="space-y-2">
            <p className="text-white/30 text-xs font-mono leading-relaxed">
              When an enrolled Guardia user files an insurance claim related to a safety incident, their evidence package links directly to the claim.
            </p>
            <ul className="space-y-1.5 mt-3">
              {[
                'Timestamp-verified audio recording',
                'GPS location history (GPX format)',
                'SHA-256 hash manifest — tamper-proof',
                'Contact notification log',
                'Admissible under Electronic Communications Act (SA)',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <div className="w-1 h-1 rounded-full bg-[#6dffb8]/40 mt-1.5 flex-shrink-0" />
                  <span className="text-white/40 text-[11px] font-mono">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Premium discount framework */}
        <div className="border border-[#6dffb8]/15 rounded-lg p-4 bg-[#6dffb8]/[0.03]">
          <p className="text-[#6dffb8]/60 text-[10px] font-mono uppercase tracking-widest mb-3">Premium Discount Engine</p>
          <p className="text-white/30 text-xs font-mono leading-relaxed">
            Set a safety score threshold. Clients maintaining a score above that threshold qualify for a premium discount, calculated monthly via the Guardia API. Ready to connect to your underwriting system.
          </p>
          <button
            disabled
            className="mt-3 w-full py-2 bg-[#6dffb8]/[0.07] border border-[#6dffb8]/20 text-[#6dffb8]/40 text-[10px] font-mono uppercase tracking-wider rounded cursor-not-allowed"
          >
            Configure discount rules — Phase 4+
          </button>
        </div>
      </div>
    </div>
  )
}

function StatRow({
  label,
  value,
  sublabel,
  color = 'rgba(245,245,247,0.7)',
}: {
  label: string
  value: number
  sublabel?: string
  color?: string
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-white/40 text-[11px] font-mono">{label}</p>
        {sublabel && <p className="text-white/20 text-[10px] font-mono">{sublabel}</p>}
      </div>
      <span className="text-xl font-semibold tabular-nums" style={{ color }}>
        {value}
      </span>
    </div>
  )
}
