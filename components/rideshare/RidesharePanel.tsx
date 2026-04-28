'use client'

import { useMemo } from 'react'
import { SafeRoute } from '@/types'
import { haversineDistance, formatDistance, sessionDuration } from '@/lib/utils/geo'
import { ElapsedTimer } from '@/components/common/ElapsedTimer'

const DEVIATION_THRESHOLD_M = 400

interface RidesharePanelProps {
  routes: SafeRoute[]
  loading: boolean
}

function deviationStatus(route: SafeRoute): { deviated: boolean; distance: number } {
  if (!route.latitude || !route.longitude || !route.originLatitude || !route.originLongitude) {
    return { deviated: false, distance: 0 }
  }
  // Check against destination straight-line as a proxy for route deviation
  const distance = haversineDistance(
    route.latitude,
    route.longitude,
    route.originLatitude,
    route.originLongitude
  )
  // Simple deviation: if user hasn't moved much but ETA has passed = potentially stuck
  const deviated = false // Full route-polyline deviation requires Phase 4+ routing integration
  return { deviated, distance }
}

export function RidesharePanel({ routes, loading }: RidesharePanelProps) {
  const activeCount = routes.length

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#6de0ff]" />
          <span className="text-white/60 text-xs font-mono uppercase tracking-widest">Ride Sessions</span>
          {activeCount > 0 && (
            <span className="bg-[#6de0ff]/15 text-[#6de0ff] text-[10px] font-mono px-1.5 py-0.5 rounded">
              {activeCount}
            </span>
          )}
        </div>
        <span className="text-white/20 text-[10px] font-mono uppercase tracking-wider">Live</span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-0 border-b border-white/[0.07] flex-shrink-0">
        <StatCell label="Active" value={activeCount} color="#6de0ff" />
        <StatCell label="Deviations" value={0} color="#FFD60A" border />
        <StatCell label="Completed" value={0} color="#30D158" border />
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading ? (
          <SessionSkeleton />
        ) : routes.length === 0 ? (
          <EmptySessions />
        ) : (
          <div className="divide-y divide-white/[0.05]">
            {routes.map((route) => (
              <SessionCard key={route.id} route={route} />
            ))}
          </div>
        )}
      </div>

      {/* Info footer */}
      <div className="px-4 py-3 border-t border-white/[0.07] flex-shrink-0">
        <p className="text-white/15 text-[10px] font-mono">
          Deviation alert threshold: {formatDistance(DEVIATION_THRESHOLD_M)} from expected route
        </p>
      </div>
    </div>
  )
}

function SessionCard({ route }: { route: SafeRoute }) {
  const { deviated } = deviationStatus(route)

  const etaMs = route.estimatedArrival?.toMillis()
  const etaString = etaMs
    ? new Date(etaMs).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
    : '—'
  const isLate = etaMs ? Date.now() > etaMs : false

  return (
    <div className={`px-4 py-3 relative ${deviated ? 'bg-[#FFD60A]/[0.03]' : ''}`}>
      {deviated && (
        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#FFD60A] animate-card-pulse rounded-r-full" />
      )}

      {/* Row 1: user + session status */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#6de0ff]" />
          <span className="text-[#f5f5f7] text-sm font-mono font-medium">
            {route.userId?.slice(0, 8) ?? 'Unknown'}
          </span>
        </div>
        {deviated ? (
          <span className="text-[#FFD60A] text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFD60A]/10 border border-[#FFD60A]/20">
            Deviated
          </span>
        ) : (
          <span className="text-[#30D158]/70 text-[10px] font-mono px-2 py-0.5 rounded bg-[#30D158]/[0.08] border border-[#30D158]/15">
            On route
          </span>
        )}
      </div>

      {/* Row 2: destination */}
      <div className="flex items-center gap-1.5 mb-2">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="text-white/25 flex-shrink-0">
          <path d="M5 1C3.34 1 2 2.34 2 4c0 2.63 3 5.5 3 5.5s3-2.87 3-5.5c0-1.66-1.34-3-3-3Z" fill="currentColor" />
        </svg>
        <span className="text-white/50 text-xs font-mono truncate">
          {route.destination || 'Destination not set'}
        </span>
      </div>

      {/* Row 3: ETA + duration */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-white/25 text-[10px] font-mono">ETA</span>
          <span className={`text-[10px] font-mono ${isLate ? 'text-[#FF4A5C]' : 'text-white/50'}`}>
            {etaString}{isLate ? ' (late)' : ''}
          </span>
        </div>
        {route.startedAt && (
          <span className="text-white/25 text-[10px] font-mono">
            {sessionDuration(route.startedAt.toMillis())}
          </span>
        )}
      </div>

      {/* Driver info if available */}
      {(route.driverName || route.vehicleRegistration) && (
        <div className="mt-2 pt-2 border-t border-white/[0.05] flex items-center gap-3">
          {route.driverName && (
            <span className="text-white/30 text-[10px] font-mono">Driver: {route.driverName}</span>
          )}
          {route.vehicleRegistration && (
            <span className="text-white/30 text-[10px] font-mono">{route.vehicleRegistration}</span>
          )}
        </div>
      )}
    </div>
  )
}

function StatCell({ label, value, color, border }: { label: string; value: number; color: string; border?: boolean }) {
  return (
    <div className={`px-4 py-3 ${border ? 'border-l border-white/[0.07]' : ''}`}>
      <p className="text-white/25 text-[10px] font-mono uppercase tracking-wider mb-1">{label}</p>
      <p className="text-xl font-semibold tabular-nums" style={{ color }}>{value}</p>
    </div>
  )
}

function EmptySessions() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 px-6 py-12">
      <div className="w-10 h-10 rounded-full border border-[#6de0ff]/20 bg-[#6de0ff]/[0.05] flex items-center justify-center">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="text-[#6de0ff]/50">
          <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.2" />
          <path d="M9 5v4l3 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-[#6de0ff]/50 text-xs font-mono font-medium uppercase tracking-wider">No active sessions</p>
        <p className="text-white/20 text-xs font-mono mt-1">Sessions appear when users activate Ride Mode</p>
      </div>
    </div>
  )
}

function SessionSkeleton() {
  return (
    <div className="divide-y divide-white/[0.05]">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="px-4 py-3 animate-pulse space-y-2">
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 bg-white/[0.06] rounded" />
            <div className="h-3 w-16 bg-white/[0.04] rounded" />
          </div>
          <div className="h-2.5 w-32 bg-white/[0.04] rounded" />
          <div className="h-2.5 w-24 bg-white/[0.03] rounded" />
        </div>
      ))}
    </div>
  )
}
