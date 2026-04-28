'use client'

import { useState, useEffect } from 'react'
import { query, orderBy, limit, onSnapshot } from 'firebase/firestore'
import { incidentReportsRef } from '../firebase/firestore'
import { IncidentReport } from '@/types'

export function useIncidentReports(maxRecords = 50) {
  const [reports, setReports] = useState<IncidentReport[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      incidentReportsRef(),
      orderBy('createdAt', 'desc'),
      limit(maxRecords)
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as IncidentReport[]
        setReports(data)
        setLoading(false)
      },
      (err) => {
        console.error('Incident reports subscription error:', err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [maxRecords])

  return { reports, loading }
}
