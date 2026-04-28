'use client'

import { SOSAlert } from '@/types'
import { ElapsedTimer } from '@/components/common/ElapsedTimer'
import { StatusBadge } from '@/components/common/StatusBadge'

interface IncidentCardProps {
  alert: SOSAlert
  isSelected: boolean
  onClick: () => void
}

const sourceConfig = {
  manual: { label: 'Manual', variant: 'manual' as const },
  shake: { label: 'Shake', variant: 'shake' as const },
  route_timeout: { label: 'Route timeout', variant: 'route_timeout' as const },
}

export function IncidentCard({ alert, isSelected, onClick }: IncidentCardProps) {
  const source = sourceConfig[alert.source] ?? { label: alert.source, variant: 'default' as const }
  const shortId = alert.ownerUserId?.slice(0, 8) ?? 'Unknown'

  return (
    <button
      onClick={onClick}
      className={`w-full text-left transition-all duration-150 group relative ${
        isSelected ? 'bg-white/[0.05]' : 'hover:bg-white/[0.03]'
      }`}
      aria-label={`SOS Alert from user ${shortId}`}
    >
      {/* Pulsing left border */}
      <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FF4A5C] animate-card-pulse rounded-r-full" />

      <div className="pl-4 pr-3 py-3">
        {/* Row 1: ID + elapsed */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[#f5f5f7] text-sm font-mono font-medium">{shortId}</span>
            <span className="text-white/20 text-xs">•</span>
            <ElapsedTimer
              createdAt={alert.createdAt}
              className="text-white/40 text-xs font-mono"
            />
          </div>
          <StatusBadge label={source.label} variant={source.variant} />
        </div>

        {/* Row 2: coords */}
        <div className="flex items-center gap-1.5 mb-2.5">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="text-white/25 flex-shrink-0">
            <path d="M5 1C3.34 1 2 2.34 2 4c0 2.63 3 5.5 3 5.5s3-2.87 3-5.5c0-1.66-1.34-3-3-3Z" fill="currentColor" />
          </svg>
          <span className="text-white/30 text-[11px] font-mono">
            {alert.latitude?.toFixed(4)}, {alert.longitude?.toFixed(4)}
          </span>
        </div>

        {/* Row 3: audio status + Vera */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-white/25">
              <rect x="4.5" y="1.5" width="3" height="6" rx="1.5" stroke="currentColor" strokeWidth="1" />
              <path d="M2 6c0 2.21 1.79 4 4 4s4-1.79 4-4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
              <path d="M6 10v1.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
            </svg>
            <span className="text-white/25 text-[10px] font-mono">No audio</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-1 h-1 rounded-full bg-[#c47bff]/60 animate-pulse" />
            <span className="text-[#c47bff]/70 text-[10px] font-mono">Assessing...</span>
          </div>
        </div>

        {/* Row 4: contacts + dispatch */}
        <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-white/[0.05]">
          <span className="text-white/30 text-[10px] font-mono">
            {alert.contactCount ?? 0} contacts notified
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              console.log('Dispatch:', alert.id)
            }}
            className="px-2.5 py-1 bg-[#FFD60A]/10 hover:bg-[#FFD60A]/20 border border-[#FFD60A]/30 text-[#FFD60A] text-[10px] font-mono uppercase tracking-wider rounded transition-colors"
          >
            Dispatch
          </button>
        </div>
      </div>
    </button>
  )
}
