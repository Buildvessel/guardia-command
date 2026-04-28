import { ZoneHealthBreakdown, healthColor } from '@/lib/utils/analytics'

interface ZoneHealthScoreProps {
  health: ZoneHealthBreakdown
  loading?: boolean
}

interface BarProps {
  label: string
  value: number
  max: number
  color: string
}

function HealthBar({ label, value, max, color }: BarProps) {
  const pct = Math.round((value / max) * 100)
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-white/30 text-[10px] font-mono">{label}</span>
        <span className="text-white/40 text-[10px] font-mono">{value}/{max}</span>
      </div>
      <div className="h-1 bg-white/[0.05] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

export function ZoneHealthScore({ health, loading }: ZoneHealthScoreProps) {
  const color = healthColor(health.total)

  if (loading) {
    return (
      <div className="border border-white/[0.07] rounded-lg p-4 animate-pulse">
        <div className="h-3 w-24 bg-white/[0.06] rounded mb-3" />
        <div className="h-10 w-16 bg-white/[0.04] rounded" />
      </div>
    )
  }

  const trendLabel =
    health.total >= 75 ? 'Healthy' : health.total >= 50 ? 'At risk' : 'Critical'

  return (
    <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Zone Health</span>
        <span
          className="text-[10px] font-mono px-2 py-0.5 rounded"
          style={{
            backgroundColor: `${color}15`,
            color,
            border: `1px solid ${color}30`,
          }}
        >
          {trendLabel}
        </span>
      </div>

      {/* Score */}
      <div className="flex items-end gap-2 mb-4">
        <span
          className="text-5xl font-semibold tabular-nums leading-none"
          style={{ color }}
        >
          {health.total}
        </span>
        <span className="text-white/20 text-lg font-mono mb-1">/100</span>
      </div>

      {/* Breakdown bars */}
      <div className="space-y-2.5">
        <HealthBar label="Incident frequency" value={health.frequencyScore} max={30} color={healthColor(Math.round((health.frequencyScore / 30) * 100))} />
        <HealthBar label="Response performance" value={health.responseScore} max={25} color={healthColor(Math.round((health.responseScore / 25) * 100))} />
        <HealthBar label="Resolution rate" value={health.resolutionScore} max={20} color={healthColor(Math.round((health.resolutionScore / 20) * 100))} />
        <HealthBar label="Community activity" value={health.communityScore} max={15} color={healthColor(Math.round((health.communityScore / 15) * 100))} />
        <HealthBar label="Coverage density" value={health.coverageScore} max={10} color={healthColor(Math.round((health.coverageScore / 10) * 100))} />
      </div>

      <p className="text-white/15 text-[10px] font-mono mt-3">Recalculated from live Firebase data</p>
    </div>
  )
}
