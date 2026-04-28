'use client'

export const dynamic = 'force-dynamic'

import dynamicImport from 'next/dynamic'
import { TopBar } from '@/components/layout/TopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { RidesharePanel } from '@/components/rideshare/RidesharePanel'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'
import { useActiveIncidents } from '@/lib/hooks/useActiveIncidents'
import { useGuardianStatus } from '@/lib/hooks/useGuardianStatus'
import { useSafeRoutes } from '@/lib/hooks/useSafeRoutes'

const LiveMap = dynamicImport(
  () => import('@/components/map/LiveMap').then((m) => ({ default: m.LiveMap })),
  { ssr: false, loading: () => <MapLoading /> }
)

export default function RidesharePage() {
  const { alerts } = useSOSAlerts()
  const { incidents } = useActiveIncidents()
  const { guardians } = useGuardianStatus()
  const { routes, loading } = useSafeRoutes()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar activeCount={alerts.length} unitsDeployed={0} />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Map — 65%, rideshare mode */}
        <div className="flex-1 relative">
          <LiveMap
            incidents={incidents}
            guardians={guardians}
            sosAlerts={alerts}
            safeRoutes={routes}
            mode="rideshare"
          />
        </div>

        {/* Right column — 35% */}
        <div
          className="relative flex-shrink-0 border-l border-white/[0.07] bg-[#0a0c10] flex flex-col overflow-hidden"
          style={{ width: '35%' }}
        >
          <RidesharePanel routes={routes} loading={loading} />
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
