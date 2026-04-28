'use client'

import { SOSAlert } from '@/types'
import { IncidentCard } from './IncidentCard'
import type { VeraAssessment } from '@/types/vera'

interface IncidentFeedProps {
  alerts: SOSAlert[]
  loading: boolean
  selectedId: string | null
  onSelect: (id: string) => void
  assessments: Map<string, VeraAssessment>
  onOpenBrief?: () => void
}

export function IncidentFeed({ alerts, loading, selectedId, onSelect, assessments, onOpenBrief }: IncidentFeedProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Feed header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-white/60 text-xs font-mono uppercase tracking-widest">Incident Feed</span>
          {alerts.length > 0 && (
            <span className="bg-[#FF4A5C]/15 text-[#FF4A5C] text-[10px] font-mono px-1.5 py-0.5 rounded">
              {alerts.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenBrief}
            className="flex items-center gap-1.5 text-[#c47bff]/50 hover:text-[#c47bff]/80 transition-colors"
            aria-label="Open morning brief"
          >
            <div className="w-1 h-1 rounded-full bg-[#c47bff]/50" />
            <span className="text-[10px] font-mono uppercase tracking-wider">Brief</span>
          </button>
          <span className="text-white/20 text-[10px] font-mono uppercase tracking-wider">Live</span>
        </div>
      </div>

      {/* Feed content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <FeedSkeleton />
        ) : alerts.length === 0 ? (
          <EmptyFeed />
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {alerts.map((alert) => (
              <IncidentCard
                key={alert.id}
                alert={alert}
                isSelected={selectedId === alert.id}
                onClick={() => onSelect(alert.id)}
                assessment={assessments.get(alert.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function EmptyFeed() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 px-6 py-12">
      <div className="w-10 h-10 rounded-full border border-[#30D158]/20 bg-[#30D158]/5 flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="text-[#30D158]/60">
          <path d="M4 9l3 3 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-[#30D158]/70 text-xs font-mono font-medium uppercase tracking-wider">All Clear</p>
        <p className="text-white/20 text-xs font-mono mt-1">No active incidents in this zone</p>
      </div>
    </div>
  )
}

function FeedSkeleton() {
  return (
    <div className="divide-y divide-white/[0.05]">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="pl-4 pr-3 py-3 animate-pulse">
          <div className="flex items-center justify-between mb-2">
            <div className="h-3 w-20 bg-white/[0.06] rounded" />
            <div className="h-3 w-14 bg-white/[0.04] rounded" />
          </div>
          <div className="h-2.5 w-32 bg-white/[0.04] rounded mb-2.5" />
          <div className="flex items-center justify-between">
            <div className="h-2.5 w-16 bg-white/[0.03] rounded" />
            <div className="h-2.5 w-16 bg-white/[0.03] rounded" />
          </div>
        </div>
      ))}
    </div>
  )
}
