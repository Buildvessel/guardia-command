'use client'

export const dynamic = 'force-dynamic'

import dynamicImport from 'next/dynamic'
import { TopBar } from '@/components/layout/TopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { InsurancePanel } from '@/components/insurance/InsurancePanel'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'
import { useActiveIncidents } from '@/lib/hooks/useActiveIncidents'
import { useGuardianStatus } from '@/lib/hooks/useGuardianStatus'
import { useAllSOSAlerts } from '@/lib/hooks/useAllSOSAlerts'
import { useIncidentReports } from '@/lib/hooks/useIncidentReports'

const LiveMap = dynamicImport(
  () => import('@/components/map/LiveMap').then((m) => ({ default: m.LiveMap })),
  { ssr: false, loading: () => <MapLoading /> }
)

export default function InsurancePage() {
  const { alerts: activeAlerts } = useSOSAlerts()
  const { incidents } = useActiveIncidents()
  const { guardians } = useGuardianStatus()
  const { alerts: allAlerts, loading } = useAllSOSAlerts()
  const { reports } = useIncidentReports()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar activeCount={activeAlerts.length} unitsDeployed={0} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Map — 65%, live mode showing incident density */}
        <div className="flex-1 relative">
          <LiveMap
            incidents={incidents}
            guardians={guardians}
            sosAlerts={activeAlerts}
            mode="live"
          />
        </div>

        {/* Right column — 35% */}
        <div
          className="relative flex-shrink-0 border-l border-white/[0.07] bg-[#0a0c10] flex flex-col overflow-hidden"
          style={{ width: '35%' }}
        >
          <InsurancePanel
            alerts={allAlerts}
            guardians={guardians}
            loading={loading}
          />
        </div>
      </div>
    </div>
  )
}

function MapLoading() {
  return (
    <div className="w-full h-full bg-[#0a0c10] flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-white/10 border-t-white/30 rounded-full animate-spin" />
    </div>
  )
}
