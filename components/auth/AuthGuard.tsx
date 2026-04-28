'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/hooks/useAuth'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-[#FF4A5C]/30 border-t-[#FF4A5C] rounded-full animate-spin" />
          <span className="text-white/30 text-xs font-mono tracking-widest uppercase">Authenticating</span>
        </div>
      </div>
    )
  }

  if (!user) return null

  return <>{children}</>
}
