'use client'

// Dashboard requires auth + live Firebase — never prerender
export const dynamic = 'force-dynamic'

import dynamicImport from 'next/dynamic'
import { useState } from 'react'
import { TopBar } from '@/components/layout/TopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { IncidentFeed } from '@/components/incidents/IncidentFeed'
import { IncidentDetail } from '@/components/incidents/IncidentDetail'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'
import { useActiveIncidents } from '@/lib/hooks/useActiveIncidents'
import { useGuardianStatus } from '@/lib/hooks/useGuardianStatus'

// LiveMap must be client-only — Mapbox GL requires the browser
const LiveMap = dynamicImport(
  () => import('@/components/map/LiveMap').then((m) => ({ default: m.LiveMap })),
  { ssr: false, loading: () => <MapLoadingState /> }
)

export default function DashboardPage() {
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null)
  const { alerts, loading: alertsLoading } = useSOSAlerts()
  const { incidents } = useActiveIncidents()
  const { guardians } = useGuardianStatus()

  const selectedAlert = alerts.find((a) => a.id === selectedAlertId) ?? null

  function handleSelectAlert(id: string) {
    setSelectedAlertId(id === selectedAlertId ? null : id)
  }

  function handleCloseDetail() {
    setSelectedAlertId(null)
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar activeCount={alerts.length} unitsDeployed={0} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Map — 65% */}
        <div className="flex-1 relative">
          <LiveMap
            incidents={incidents}
            guardians={guardians}
            sosAlerts={alerts}
            selectedAlertId={selectedAlertId}
            onAlertClick={handleSelectAlert}
          />
        </div>

        {/* Right column — 35% */}
        <div
          className="relative flex-shrink-0 border-l border-white/[0.07] bg-[#0a0c10] flex flex-col overflow-hidden"
          style={{ width: '35%' }}
        >
          <IncidentFeed
            alerts={alerts}
            loading={alertsLoading}
            selectedId={selectedAlertId}
            onSelect={handleSelectAlert}
          />
          <IncidentDetail alert={selectedAlert} onClose={handleCloseDetail} />
        </div>
      </div>
    </div>
  )
}

function MapLoadingState() {
  return (
    <div className="w-full h-full bg-[#0a0c10] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-white/10 border-t-white/30 rounded-full animate-spin" />
        <span className="text-white/20 text-xs font-mono uppercase tracking-wider">Loading map</span>
      </div>
    </div>
  )
}
