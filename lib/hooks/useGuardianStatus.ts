'use client'

import { useState, useEffect } from 'react'
import { onSnapshot } from 'firebase/firestore'
import { guardianStatusRef } from '../firebase/firestore'
import { GuardianStatus } from '@/types'

export function useGuardianStatus() {
  const [guardians, setGuardians] = useState<GuardianStatus[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onSnapshot(
      guardianStatusRef(),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as GuardianStatus[]
        setGuardians(data)
        setLoading(false)
      },
      (err) => {
        console.error('Guardian status subscription error:', err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [])

  return { guardians, loading }
}
