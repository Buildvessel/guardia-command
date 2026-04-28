'use client'

import { useState, useEffect } from 'react'
import { query, orderBy, limit, onSnapshot, where, Timestamp } from 'firebase/firestore'
import { sosAlertsRef } from '../firebase/firestore'
import { SOSAlert } from '@/types'

// All alerts for the last 30 days — used by analytics panel
export function useAllSOSAlerts(maxRecords = 200) {
  const [alerts, setAlerts] = useState<SOSAlert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const thirtyDaysAgo = Timestamp.fromDate(
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    )

    const q = query(
      sosAlertsRef(),
      where('createdAt', '>=', thirtyDaysAgo),
      orderBy('createdAt', 'desc'),
      limit(maxRecords)
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as SOSAlert[]
        setAlerts(data)
        setLoading(false)
      },
      (err) => {
        console.error('All SOS alerts subscription error:', err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [maxRecords])

  return { alerts, loading }
}
