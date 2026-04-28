'use client'

// Dashboard requires auth + live Firebase — never prerender
export const dynamic = 'force-dynamic'

import dynamicImport from 'next/dynamic'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { TopBar } from '@/components/layout/TopBar'
import { Sidebar } from '@/components/layout/Sidebar'
import { IncidentFeed } from '@/components/incidents/IncidentFeed'
import { IncidentDetail } from '@/components/incidents/IncidentDetail'
import { MorningBriefPanel } from '@/components/vera/MorningBriefPanel'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'
import { useActiveIncidents } from '@/lib/hooks/useActiveIncidents'
import { useGuardianStatus } from '@/lib/hooks/useGuardianStatus'
import { useVeraAssessments } from '@/lib/hooks/useVeraAssessments'

// LiveMap must be client-only — Mapbox GL requires the browser
const LiveMap = dynamicImport(
  () => import('@/components/map/LiveMap').then((m) => ({ default: m.LiveMap })),
  { ssr: false, loading: () => <MapLoadingState /> }
)

export default function DashboardPage() {
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null)
  const [showBrief, setShowBrief] = useState(false)

  const { alerts, loading: alertsLoading } = useSOSAlerts()
  const { incidents } = useActiveIncidents()
  const { guardians } = useGuardianStatus()
  const { assessments } = useVeraAssessments(alerts)

  const selectedAlert = alerts.find((a) => a.id === selectedAlertId) ?? null
  const selectedAssessment = selectedAlertId ? assessments.get(selectedAlertId) : undefined

  function handleSelectAlert(id: string) {
    setShowBrief(false)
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
            assessments={assessments}
            onOpenBrief={() => {
              setSelectedAlertId(null)
              setShowBrief(true)
            }}
          />

          {/* Detail panel — slides over feed */}
          <IncidentDetail
            alert={selectedAlert}
            onClose={handleCloseDetail}
            assessment={selectedAssessment}
          />

          {/* Morning brief panel — slides over feed */}
          <AnimatePresence>
            {showBrief && (
              <motion.div
                key="brief"
                initial={{ x: 320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 320, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="absolute inset-0 bg-[#0a0c10] z-10 flex flex-col"
              >
                <MorningBriefPanel
                  recentAlerts={alerts}
                  onClose={() => setShowBrief(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>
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
