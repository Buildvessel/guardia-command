'use client'

import { useState } from 'react'
import type { VeraAssessment, VeraReport } from '@/types/vera'
import type { SOSAlert } from '@/types'

interface VeraAssessmentPanelProps {
  assessment: VeraAssessment | undefined
  alert: SOSAlert
  onReportGenerated?: (report: VeraReport) => void
}

const actionLabels: Record<string, string> = {
  dispatch: 'Dispatch unit',
  monitor: 'Monitor — no immediate action',
  escalate_saps: 'Escalate to SAPS',
  escalate_ems: 'Escalate to EMS',
  community_response: 'Request community responder',
}

const urgencyConfig: Record<string, { label: string; color: string }> = {
  immediate: { label: 'Immediate', color: '#FF4A5C' },
  urgent: { label: 'Urgent', color: '#FFD60A' },
  monitor: { label: 'Monitor', color: '#c47bff' },
  low: { label: 'Low', color: '#30D158' },
}

export function VeraAssessmentPanel({ assessment, alert, onReportGenerated }: VeraAssessmentPanelProps) {
  const [generatingReport, setGeneratingReport] = useState(false)
  const [report, setReport] = useState<VeraReport | null>(null)
  const [reportError, setReportError] = useState<string | null>(null)

  async function generateReport(outcome: string) {
    setGeneratingReport(true)
    setReportError(null)
    try {
      const res = await fetch('/api/vera/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId: alert.id,
          source: alert.source,
          latitude: alert.latitude,
          longitude: alert.longitude,
          createdAt: alert.createdAt?.toDate().toISOString(),
          resolvedAt: new Date().toISOString(),
          contactCount: alert.contactCount ?? 0,
          outcome,
          assessment,
        }),
      })
      if (!res.ok) throw new Error(`Report generation failed: ${res.status}`)
      const generated: VeraReport = await res.json()
      setReport(generated)
      onReportGenerated?.(generated)
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Failed to generate report')
    } finally {
      setGeneratingReport(false)
    }
  }

  if (!assessment) {
    return (
      <div className="border border-[#c47bff]/20 bg-[#c47bff]/[0.04] rounded-lg p-3.5">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#c47bff] animate-pulse" />
          <span className="text-[#c47bff] text-[10px] font-mono uppercase tracking-widest">Vera Assessment</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-[#c47bff]/30 border-t-[#c47bff] rounded-full animate-spin flex-shrink-0" />
          <span className="text-[#c47bff]/60 text-xs font-mono">Vera is assessing this incident...</span>
        </div>
      </div>
    )
  }

  const urgency = urgencyConfig[assessment.urgency] ?? urgencyConfig.monitor
  const scoreColor = assessment.priorityScore >= 8
    ? '#FF4A5C'
    : assessment.priorityScore >= 6
    ? '#FFD60A'
    : assessment.priorityScore >= 4
    ? '#c47bff'
    : '#30D158'

  return (
    <div className="border border-[#c47bff]/20 bg-[#c47bff]/[0.04] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#c47bff]/10">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#c47bff]" />
          <span className="text-[#c47bff] text-[10px] font-mono uppercase tracking-widest">Vera Assessment</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold"
            style={{ backgroundColor: `${scoreColor}18`, color: scoreColor, border: `1px solid ${scoreColor}30` }}
          >
            {assessment.priorityScore}/10
          </div>
          <div
            className="px-1.5 py-0.5 rounded text-[10px] font-mono"
            style={{ backgroundColor: `${urgency.color}12`, color: urgency.color, border: `1px solid ${urgency.color}25` }}
          >
            {urgency.label}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="px-3.5 py-3">
        <p className="text-[#f5f5f7]/80 text-xs leading-relaxed">{assessment.summary}</p>
      </div>

      {/* Risk factors */}
      {assessment.riskFactors?.length > 0 && (
        <div className="px-3.5 pb-3">
          <p className="text-white/25 text-[10px] font-mono uppercase tracking-wider mb-2">Risk factors</p>
          <div className="flex flex-col gap-1">
            {assessment.riskFactors.map((factor, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-1 h-1 rounded-full bg-[#c47bff]/50 mt-1.5 flex-shrink-0" />
                <span className="text-white/50 text-[11px] font-mono">{factor}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended action */}
      <div className="px-3.5 pb-3 pt-1 border-t border-[#c47bff]/10">
        <div className="flex items-center gap-2">
          <span className="text-white/25 text-[10px] font-mono uppercase tracking-wider">Vera recommends:</span>
          <span className="text-[#c47bff] text-[11px] font-mono">
            {actionLabels[assessment.recommendedAction] ?? assessment.recommendedAction}
          </span>
        </div>
      </div>

      {/* Report generation */}
      {!report && (
        <div className="px-3.5 pb-3">
          {reportError && (
            <p className="text-[#FF4A5C]/70 text-[10px] font-mono mb-2">{reportError}</p>
          )}
          <button
            onClick={() => generateReport('resolved')}
            disabled={generatingReport}
            className="w-full py-2 bg-[#c47bff]/[0.07] hover:bg-[#c47bff]/[0.12] border border-[#c47bff]/20 text-[#c47bff]/70 text-[10px] font-mono uppercase tracking-wider rounded transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {generatingReport ? (
              <>
                <div className="w-3 h-3 border border-[#c47bff]/30 border-t-[#c47bff]/70 rounded-full animate-spin" />
                Vera generating report...
              </>
            ) : (
              'Generate Incident Report'
            )}
          </button>
        </div>
      )}

      {/* Generated report */}
      {report && (
        <div className="px-3.5 pb-3 border-t border-[#c47bff]/10">
          <div className="flex items-center gap-2 mb-2 mt-2.5">
            <div className="w-1 h-1 rounded-full bg-[#30D158]" />
            <span className="text-[#30D158] text-[10px] font-mono uppercase tracking-wider">Report generated</span>
          </div>
          <p className="text-white/30 text-[11px] font-mono leading-relaxed mb-2">{report.title}</p>
          <p className="text-white/50 text-xs leading-relaxed mb-3">{report.narrative}</p>
          {report.timeline?.length > 0 && (
            <div className="space-y-1.5 mb-3">
              {report.timeline.map((entry, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-white/20 text-[10px] font-mono flex-shrink-0 mt-0.5">
                    {new Date(entry.timestamp).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-white/50 text-[11px] font-mono">{entry.event}</span>
                </div>
              ))}
            </div>
          )}
          <button
            className="w-full py-2 bg-white/[0.04] border border-white/10 text-white/40 text-[10px] font-mono uppercase tracking-wider rounded flex items-center justify-center gap-2"
            disabled
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M5 1v5M2.5 4l2.5 2 2.5-2M1 8h8" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download PDF — coming in Phase 3
          </button>
        </div>
      )}
    </div>
  )
}
