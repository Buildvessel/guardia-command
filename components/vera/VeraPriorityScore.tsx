import type { VeraAssessment } from '@/types/vera'

interface VeraPriorityScoreProps {
  assessment: VeraAssessment | undefined
  loading?: boolean
}

function scoreColor(score: number): string {
  if (score >= 8) return '#FF4A5C'
  if (score >= 6) return '#FFD60A'
  if (score >= 4) return '#c47bff'
  return '#30D158'
}

export function VeraPriorityScore({ assessment, loading }: VeraPriorityScoreProps) {
  if (loading || !assessment) {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-1 h-1 rounded-full bg-[#c47bff]/60 animate-pulse" />
        <span className="text-[#c47bff]/60 text-[10px] font-mono">Assessing...</span>
      </div>
    )
  }

  const color = scoreColor(assessment.priorityScore)

  return (
    <div className="flex items-center gap-1.5">
      <div
        className="w-5 h-5 rounded flex items-center justify-center text-[10px] font-mono font-bold"
        style={{ backgroundColor: `${color}18`, border: `1px solid ${color}40`, color }}
      >
        {assessment.priorityScore}
      </div>
      <span className="text-white/30 text-[10px] font-mono">/10</span>
    </div>
  )
}
