'use client'

export const dynamic = 'force-dynamic'

import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'
import { useSOSAlerts } from '@/lib/hooks/useSOSAlerts'

export default function EvidencePage() {
  const { alerts } = useSOSAlerts()

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar activeCount={alerts.length} unitsDeployed={0} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-[#0a0c10]">
          <div className="flex flex-col items-center gap-4">
            <LockIcon />
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/30">
              Evidence Vault
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-white/20 text-center max-w-xs">
              Incident evidence packages and chain-of-custody — coming in Phase 4
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function LockIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white/20">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 11V7a4 4 0 018 0v4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="12" cy="16" r="1.5" fill="currentColor" />
    </svg>
  )
}
