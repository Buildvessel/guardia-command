'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { SOSAlert } from '@/types'
import type { VeraAssessment } from '@/types/vera'

// In-memory cache that persists for the browser session
const assessmentCache = new Map<string, VeraAssessment>()
const pendingRequests = new Set<string>()

export function useVeraAssessments(alerts: SOSAlert[]) {
  const [assessments, setAssessments] = useState<Map<string, VeraAssessment>>(
    new Map(assessmentCache)
  )
  const alertsRef = useRef(alerts)
  alertsRef.current = alerts

  const triggerAssessment = useCallback(async (alert: SOSAlert) => {
    if (assessmentCache.has(alert.id) || pendingRequests.has(alert.id)) return
    if (!alert.latitude || !alert.longitude || !alert.createdAt) return

    pendingRequests.add(alert.id)

    const elapsedMinutes = Math.floor(
      (Date.now() - alert.createdAt.toMillis()) / 60000
    )

    try {
      const res = await fetch('/api/vera/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId: alert.id,
          source: alert.source,
          latitude: alert.latitude,
          longitude: alert.longitude,
          createdAt: alert.createdAt.toDate().toISOString(),
          contactCount: alert.contactCount ?? 0,
          elapsedMinutes,
        }),
      })

      if (!res.ok) {
        console.error('Vera assess failed:', res.status)
        return
      }

      const assessment: VeraAssessment = await res.json()
      assessmentCache.set(alert.id, assessment)
      setAssessments(new Map(assessmentCache))
    } catch (err) {
      console.error('Vera assess error for alert', alert.id, err)
    } finally {
      pendingRequests.delete(alert.id)
    }
  }, [])

  useEffect(() => {
    for (const alert of alerts) {
      if (!assessmentCache.has(alert.id) && !pendingRequests.has(alert.id)) {
        triggerAssessment(alert)
      }
    }
  }, [alerts, triggerAssessment])

  return { assessments }
}
