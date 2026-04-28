'use client'

import { useState, useEffect } from 'react'
import { query, where, onSnapshot } from 'firebase/firestore'
import { safeRoutesRef } from '../firebase/firestore'
import { SafeRoute } from '@/types'

export function useSafeRoutes() {
  const [routes, setRoutes] = useState<SafeRoute[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(safeRoutesRef(), where('active', '==', true))

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as SafeRoute[]
        setRoutes(data)
        setLoading(false)
      },
      (err) => {
        console.error('Safe routes subscription error:', err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [])

  return { routes, loading }
}
