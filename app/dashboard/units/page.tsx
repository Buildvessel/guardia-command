'use client'

export const dynamic = 'force-dynamic'

import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'

export default function UnitsPage() {
  const { alerts } = useSOSAlerts()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar activeCount={alerts.length} unitsDeployed={0} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-[#0a0c10]">
          <div className="flex flex-col items-center gap-4">
            <ClockIcon />
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/30">
              Unit Management
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/20 text-center max-w-xs">
              Response unit assignment and tracking — coming in Phase 4
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ClockIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white/20">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.2" />
      <path d="M12 7v5l3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
