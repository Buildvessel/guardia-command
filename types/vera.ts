export type VeraRecommendedAction = 'dispatch' | 'monitor' | 'escalate_saps' | 'escalate_ems' | 'community_response'

export type VeraUrgency = 'immediate' | 'urgent' | 'monitor' | 'low'

export interface VeraAssessment {
  alertId: string
  priorityScore: number
  summary: string
  recommendedAction: VeraRecommendedAction
  riskFactors: string[]
  urgency: VeraUrgency
  assessedAt: number
}

export interface VeraReport {
  alertId: string
  title: string
  narrative: string
  timeline: VeraTimelineEntry[]
  outcome: string
  evidenceManifest: string[]
  sapsReferenceField: string
  generatedAt: number
}

export interface VeraTimelineEntry {
  timestamp: string
  event: string
}

export interface VeraBrief {
  date: string
  overnightSummary: string
  zoneHealthChange: string
  topRisks: string[]
  responsePerformance: string
  anomalies: string[]
  recommendedDeployments: string[]
  generatedAt: number
}

export interface VeraAssessmentRequest {
  alertId: string
  source: string
  latitude: number
  longitude: number
  createdAt: string
  contactCount: number
  elapsedMinutes: number
}

export interface VeraReportRequest {
  alertId: string
  source: string
  latitude: number
  longitude: number
  createdAt: string
  resolvedAt: string
  contactCount: number
  outcome: string
  assessment?: VeraAssessment
}

export interface VeraBriefRequest {
  incidents: Array<{
    id: string
    source: string
    createdAt: string
    resolvedAt?: string
    outcome?: string
    priorityScore?: number
  }>
  zone: string
  date: string
}
