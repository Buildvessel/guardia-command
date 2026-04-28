'use client'

import { useState, useEffect } from 'react'
import { onSnapshot } from 'firebase/firestore'
import { activeIncidentsRef } from '../firebase/firestore'
import { ActiveIncident } from '@/types'

export function useActiveIncidents() {
  const [incidents, setIncidents] = useState<ActiveIncident[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      activeIncidentsRef(),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as ActiveIncident[]
        setIncidents(data)
        setLoading(false)
      },
      (err) => {
        console.error('Active incidents subscription error:', err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [])

  return { incidents, loading }
}
