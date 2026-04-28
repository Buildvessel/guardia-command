import { Timestamp } from 'firebase/firestore'

export interface SOSAlert {
  id: string
  ownerUserId: string
  latitude: number
  longitude: number
  status: 'active' | 'resolved' | 'false_alarm'
  source: 'manual' | 'shake' | 'route_timeout'
  createdAt: Timestamp
  contactCount?: number
  audioChunkCount?: number
}

export interface ActiveIncident {
  id: string
  userId: string
  lat: number
  lng: number
  status: string
  radiusMeters?: number
  createdAt?: Timestamp
}

export interface GuardianStatus {
  id: string
  userId?: string
  latitude: number
  longitude: number
  batteryLevel?: number
  lastActiveAt?: Timestamp
  motionStatus?: 'stationary' | 'moving' | 'running'
}

export interface IncidentReport {
  id: string
  title: string
  type: string
  description?: string
  latitude: number
  longitude: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  verified?: boolean
  createdAt?: Timestamp
}

export interface Operator {
  uid: string
  email: string
  displayName?: string
  organisation?: string
  zone?: string
  role?: 'operator' | 'manager' | 'admin'
}
