'use client'

import { useAuth } from '@/lib/hooks/useAuth'
import { signOut } from '@/lib/firebase/auth'
import { useRouter } from 'next/navigation'

interface TopBarProps {
  activeCount: number
  unitsDeployed?: number
}

export function TopBar({ activeCount, unitsDeployed = 0 }: TopBarProps) {
  const { user } = useAuth()
  const router = useRouter()

  async function handleSignOut() {
    await signOut()
    router.replace('/login')
  }

  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-white/[0.07] bg-[#0a0c10] flex-shrink-0 z-20">
      {/* Left: brand + zone */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#FF4A5C]" />
          <span className="text-[#f5f5f7] text-sm font-semibold tracking-wide">GUARDIA</span>
          <span className="text-white/20 text-sm">COMMAND</span>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <span className="text-white/40 text-xs font-mono uppercase tracking-wider">Zone: Johannesburg</span>
      </div>

      {/* Centre: live status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          {activeCount > 0 ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF4A5C] animate-pulse" />
              <span className="text-[#FF4A5C] text-xs font-mono font-bold tracking-widest uppercase">
                {activeCount} ACTIVE
              </span>
            </>
          ) : (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[#30D158]" />
              <span className="text-[#30D158] text-xs font-mono font-bold tracking-widest uppercase">ALL CLEAR</span>
            </>
          )}
        </div>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <span className="text-white/30 text-xs font-mono uppercase tracking-wider">Units</span>
          <span className="text-[#FFD60A] text-xs font-mono font-bold">{unitsDeployed}</span>
        </div>
      </div>

      {/* Right: operator info */}
      <div className="flex items-center gap-3">
        <button className="relative p-1.5 text-white/30 hover:text-white/60 transition-colors">
          <BellIcon />
          {activeCount > 0 && (
            <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#FF4A5C]" />
          )}
        </button>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
            <span className="text-white/60 text-[10px] font-mono uppercase">
              {user?.email?.charAt(0) ?? 'O'}
            </span>
          </div>
          <span className="text-white/40 text-xs font-mono max-w-[140px] truncate">
            {user?.email ?? 'Operator'}
          </span>
        </div>
        <button
          onClick={handleSignOut}
          className="text-white/20 hover:text-white/50 text-[10px] font-mono uppercase tracking-wider transition-colors ml-1"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}

function BellIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 1.5C5.5 1.5 3.5 3.5 3.5 6v3.5L2 11h12l-1.5-1.5V6C12.5 3.5 10.5 1.5 8 1.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M6.5 11.5a1.5 1.5 0 003 0" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}
