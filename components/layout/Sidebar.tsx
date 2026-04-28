'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface NavItem {
  id: string
  label: string
  href: string
  icon: React.ReactNode
}

const navItems: NavItem[] = [
  {
    id: 'live',
    label: 'Live Operations',
    href: '/dashboard',
    icon: <LiveIcon />,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    href: '/dashboard/analytics',
    icon: <AnalyticsIcon />,
  },
  {
    id: 'rideshare',
    label: 'Rideshare Safety',
    href: '/dashboard/rideshare',
    icon: <RideshareIcon />,
  },
  {
    id: 'insurance',
    label: 'Insurance & Risk',
    href: '/dashboard/insurance',
    icon: <InsuranceIcon />,
  },
  {
    id: 'evidence',
    label: 'Evidence Vault',
    href: '/dashboard/evidence',
    icon: <EvidenceIcon />,
  },
  {
    id: 'units',
    label: 'Unit Management',
    href: '/dashboard/military',
    icon: <UnitsIcon />,
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/dashboard/settings',
    icon: <SettingsIcon />,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const [tooltip, setTooltip] = useState<string | null>(null)

  return (
    <aside className="w-14 flex flex-col items-center py-4 gap-1 border-r border-white/[0.07] bg-[#0a0c10] flex-shrink-0 z-20">
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
        return (
          <div key={item.id} className="relative w-full flex justify-center">
            <Link
              href={item.href}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150 ${
                isActive
                  ? 'bg-[#FF4A5C]/15 text-[#FF4A5C]'
                  : 'text-white/30 hover:text-white/70 hover:bg-white/[0.05]'
              }`}
              onMouseEnter={() => setTooltip(item.id)}
              onMouseLeave={() => setTooltip(null)}
              aria-label={item.label}
            >
              {item.icon}
            </Link>
            {tooltip === item.id && (
              <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 bg-[#1a1d24] border border-white/10 text-white/80 text-xs font-mono px-2.5 py-1.5 rounded whitespace-nowrap pointer-events-none z-50">
                {item.label}
                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[#1a1d24]" />
              </div>
            )}
          </div>
        )
      })}
    </aside>
  )
}

function LiveIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="2.5" fill="currentColor" />
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1" opacity="0.4" />
    </svg>
  )
}

function AnalyticsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="10" width="3" height="6" rx="1" fill="currentColor" opacity="0.6" />
      <rect x="7" y="6" width="3" height="10" rx="1" fill="currentColor" />
      <rect x="12" y="2" width="3" height="14" rx="1" fill="currentColor" opacity="0.6" />
    </svg>
  )
}

function EvidenceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="3" y="2" width="12" height="14" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 6h6M6 9h6M6 12h3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function UnitsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="6" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="12" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M2 15c0-2.21 1.79-4 4-4s4 1.79 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M10 15c0-2.21 1.79-4 4-4s4 1.79 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function RideshareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="7" width="14" height="7" rx="2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 7V5a4 4 0 018 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="5.5" cy="14" r="1.5" fill="currentColor" />
      <circle cx="12.5" cy="14" r="1.5" fill="currentColor" />
    </svg>
  )
}

function InsuranceIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M9 2L3 4.5v5C3 12.9 5.7 15.7 9 16.5c3.3-.8 6-3.6 6-7V4.5L9 2Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M6 9l2 2 4-4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M9 2v1.5M9 14.5V16M2 9h1.5M14.5 9H16M3.93 3.93l1.06 1.06M13.01 13.01l1.06 1.06M3.93 14.07l1.06-1.06M13.01 4.99l1.06-1.06"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
