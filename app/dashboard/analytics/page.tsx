'use client'

export const dynamic = 'force-dynamic'

import { useMemo } from 'react'
import { TopBar } from '@/components/layout/TopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { ZoneHealthScore } from '@/components/analytics/ZoneHealthScore'
import { IncidentTrendChart } from '@/components/analytics/IncidentTrendChart'
import { TriggerBreakdownChart } from '@/components/analytics/TriggerBreakdownChart'
import { HourlyActivityChart } from '@/components/analytics/HourlyActivityChart'
import { VeraPatternPanel } from '@/components/analytics/VeraPatternPanel'
import { useAllSOSAlerts } from '@/lib/hooks/useAllSOSAlerts'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'
import { useGuardianStatus } from '@/lib/hooks/useGuardianStatus'
import {
  buildDailyCounts,
  buildHourlyCounts,
  buildTriggerBreakdown,
  calculateZoneHealth,
  statusBreakdown,
} from '@/lib/utils/analytics'

export default function AnalyticsPage() {
  const { alerts: activeAlerts } = useSOSAlerts()
  const { alerts: allAlerts, loading } = useAllSOSAlerts()
  const { guardians } = useGuardianStatus()

  const dailyCounts = useMemo(() => buildDailyCounts(allAlerts, 14), [allAlerts])
  const hourlyCounts = useMemo(() => buildHourlyCounts(allAlerts), [allAlerts])
  const triggerData = useMemo(() => buildTriggerBreakdown(allAlerts), [allAlerts])
  const statusData = useMemo(() => statusBreakdown(allAlerts), [allAlerts])
  const health = useMemo(
    () => calculateZoneHealth(allAlerts, guardians.length, 0),
    [allAlerts, guardians.length]
  )

  // Summary stats
  const totalLast7 = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
    return allAlerts.filter((a) => a.createdAt?.toMillis() >= cutoff).length
  }, [allAlerts])

  const resolvedCount = useMemo(
    () => allAlerts.filter((a) => a.status === 'resolved').length,
    [allAlerts]
  )

  const resolutionRate = allAlerts.length > 0
    ? Math.round((resolvedCount / allAlerts.length) * 100)
    : 0

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar activeCount={activeAlerts.length} unitsDeployed={0} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Analytics takes full remaining width — map not shown on analytics view */}
        <div className="flex-1 overflow-y-auto scrollbar-thin bg-[#0a0c10]">
          <div className="max-w-6xl mx-auto px-6 py-6">
            {/* Page header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-[#f5f5f7] text-lg font-semibold">Analytics</h1>
                <p className="text-white/30 text-xs font-mono mt-0.5">
                  Zone: Johannesburg · Last 30 days · {allAlerts.length} records
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#30D158] animate-pulse" />
                <span className="text-white/30 text-[10px] font-mono uppercase tracking-wider">Live data</span>
              </div>
            </div>

            {/* Summary stat pills */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              <StatPill label="Active now" value={activeAlerts.length} color="#FF4A5C" />
              <StatPill label="Last 7 days" value={totalLast7} color="#FFD60A" />
              <StatPill label="Resolution rate" value={`${resolutionRate}%`} color="#30D158" />
              <StatPill label="Active users" value={guardians.length} color="#6dffb8" />
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-3 gap-4">
              {/* Left column — zone health + pattern intel */}
              <div className="space-y-4">
                <ZoneHealthScore health={health} loading={loading} />
                <VeraPatternPanel alerts={allAlerts} windowDays={7} />
              </div>

              {/* Centre + right — charts */}
              <div className="col-span-2 space-y-4">
                <IncidentTrendChart data={dailyCounts} loading={loading} />

                <div className="grid grid-cols-2 gap-4">
                  <TriggerBreakdownChart
                    triggers={triggerData}
                    statuses={statusData}
                    loading={loading}
                  />
                  <HourlyActivityChart data={hourlyCounts} loading={loading} />
                </div>

                {/* Response performance placeholder */}
                <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Response performance</span>
                    <span className="text-white/15 text-[10px] font-mono">Requires dispatch records</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <ResponseMetric label="Avg dispatch time" value="—" sublabel="Available in Phase 4" />
                    <ResponseMetric label="Units deployed" value="0" sublabel="Dispatch module pending" />
                    <ResponseMetric label="Avg resolution" value="—" sublabel="Available in Phase 4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatPill({
  label,
  value,
  color,
}: {
  label: string
  value: number | string
  color: string
}) {
  return (
    <div
      className="rounded-lg px-4 py-3 border"
      style={{
        backgroundColor: `${color}08`,
        borderColor: `${color}20`,
      }}
    >
      <p className="text-white/30 text-[10px] font-mono uppercase tracking-wider mb-1">{label}</p>
      <p className="text-2xl font-semibold tabular-nums" style={{ color }}>
        {value}
      </p>
    </div>
  )
}

function ResponseMetric({
  label,
  value,
  sublabel,
}: {
  label: string
  value: string
  sublabel: string
}) {
  return (
    <div>
      <p className="text-white/20 text-[10px] font-mono mb-1">{label}</p>
      <p className="text-[#f5f5f7]/60 text-xl font-mono font-medium">{value}</p>
      <p className="text-white/15 text-[10px] font-mono mt-0.5">{sublabel}</p>
    </div>
  )
}
