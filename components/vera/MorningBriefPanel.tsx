'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { VeraBrief } from '@/types/vera'
import type { SOSAlert } from '@/types'

interface MorningBriefPanelProps {
  recentAlerts: SOSAlert[]
  onClose: () => void
}

export function MorningBriefPanel({ recentAlerts, onClose }: MorningBriefPanelProps) {
  const [brief, setBrief] = useState<VeraBrief | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function generateBrief() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/vera/brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidents: recentAlerts.map((a) => ({
            id: a.id,
            source: a.source,
            createdAt: a.createdAt?.toDate().toISOString(),
            outcome: a.status === 'resolved' ? 'resolved' : 'active',
          })),
          zone: 'Johannesburg',
          date: new Date().toISOString().split('T')[0],
        }),
      })
      if (!res.ok) throw new Error(`Brief generation failed: ${res.status}`)
      const generated: VeraBrief = await res.json()
      setBrief(generated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate brief')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors" aria-label="Close brief">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-[#c47bff]" />
            <span className="text-white/60 text-xs font-mono uppercase tracking-widest">Morning Brief</span>
          </div>
        </div>
        <span className="text-white/20 text-[10px] font-mono">
          {new Date().toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' })}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4">
        {!brief && !loading && (
          <div className="flex flex-col items-center justify-center h-full gap-4">
            <div className="w-12 h-12 rounded-full border border-[#c47bff]/20 bg-[#c47bff]/[0.05] flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-[#c47bff]/60">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.2" />
                <path d="M10 6v4l3 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-white/50 text-sm font-mono mb-1">
                {recentAlerts.length} incident{recentAlerts.length !== 1 ? 's' : ''} in feed
              </p>
              <p className="text-white/25 text-xs font-mono">Vera will analyse patterns and generate intelligence</p>
            </div>
            <button
              onClick={generateBrief}
              className="px-4 py-2 bg-[#c47bff]/10 hover:bg-[#c47bff]/15 border border-[#c47bff]/30 text-[#c47bff] text-xs font-mono uppercase tracking-widest rounded transition-colors"
            >
              Generate Brief
            </button>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            <div className="w-6 h-6 border-2 border-[#c47bff]/30 border-t-[#c47bff] rounded-full animate-spin" />
            <p className="text-[#c47bff]/50 text-xs font-mono">Vera is analysing overnight activity...</p>
          </div>
        )}

        {error && (
          <div className="bg-[#FF4A5C]/[0.08] border border-[#FF4A5C]/20 rounded-lg p-3 mb-4">
            <p className="text-[#FF4A5C]/70 text-xs font-mono">{error}</p>
            <button onClick={generateBrief} className="text-[#FF4A5C]/50 text-[10px] font-mono underline mt-1">
              Try again
            </button>
          </div>
        )}

        {brief && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Overnight summary */}
              <BriefSection title="Overnight summary">
                <p className="text-white/60 text-xs leading-relaxed font-mono">{brief.overnightSummary}</p>
              </BriefSection>

              {/* Zone health */}
              <BriefSection title="Zone health">
                <p className="text-[#c47bff]/80 text-xs font-mono">{brief.zoneHealthChange}</p>
              </BriefSection>

              {/* Top risks */}
              {brief.topRisks?.length > 0 && (
                <BriefSection title="Top risks today">
                  <div className="space-y-1.5">
                    {brief.topRisks.map((risk, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="text-[#FFD60A]/60 text-[10px] font-mono flex-shrink-0 mt-0.5">{i + 1}.</span>
                        <span className="text-white/50 text-xs font-mono">{risk}</span>
                      </div>
                    ))}
                  </div>
                </BriefSection>
              )}

              {/* Response performance */}
              <BriefSection title="Response performance">
                <p className="text-white/50 text-xs font-mono">{brief.responsePerformance}</p>
              </BriefSection>

              {/* Anomalies */}
              {brief.anomalies?.length > 0 && (
                <BriefSection title="Anomalies detected">
                  <div className="space-y-1.5">
                    {brief.anomalies.map((anomaly, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-[#FF4A5C]/60 mt-1.5 flex-shrink-0" />
                        <span className="text-white/50 text-xs font-mono">{anomaly}</span>
                      </div>
                    ))}
                  </div>
                </BriefSection>
              )}

              {/* Recommended deployments */}
              {brief.recommendedDeployments?.length > 0 && (
                <BriefSection title="Vera recommends">
                  <div className="space-y-1.5">
                    {brief.recommendedDeployments.map((dep, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-[#c47bff]/60 mt-1.5 flex-shrink-0" />
                        <span className="text-white/60 text-xs font-mono">{dep}</span>
                      </div>
                    ))}
                  </div>
                </BriefSection>
              )}

              {/* Timestamp */}
              <p className="text-white/15 text-[10px] font-mono text-center pt-2">
                Generated {new Date(brief.generatedAt).toLocaleTimeString('en-ZA')} · Vera Intelligence Layer
              </p>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

function BriefSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border border-white/[0.06] rounded-lg p-3">
      <p className="text-white/25 text-[10px] font-mono uppercase tracking-wider mb-2">{title}</p>
      {children}
    </div>
  )
}
