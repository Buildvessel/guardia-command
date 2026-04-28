'use client'

import { useState, useEffect } from 'react'
import { Timestamp } from 'firebase/firestore'

interface ElapsedTimerProps {
  createdAt: Timestamp | null | undefined
  className?: string
}

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) return `${hours}h ${minutes}m ago`
  if (minutes > 0) return `${minutes}m ${seconds}s ago`
  return `${seconds}s ago`
}

export function ElapsedTimer({ createdAt, className }: ElapsedTimerProps) {
  const [elapsed, setElapsed] = useState('...')

  useEffect(() => {
    if (!createdAt) return

    const startMs = createdAt.toMillis()

    const tick = () => {
      const diff = Date.now() - startMs
      setElapsed(formatElapsed(diff))
    }

    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [createdAt])

  return <span className={className}>{elapsed}</span>
}
