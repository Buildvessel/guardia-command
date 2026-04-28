'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { SOSAlert } from '@/types'

interface PatternData {
  hotspots: string[]
  timePatterns: string
  triggerAnalysis: string
  trendDirection: 'improving' | 'stable' | 'worsening'
  trendSummary: string
  operationalRecommendations: string[]
  anomalies: string[]
  generatedAt: number
}

interface VeraPatternPanelProps {
  alerts: SOSAlert[]
  windowDays?: number
}

const trendConfig = {
  improving: { label: 'Improving', color: '#30D158' },
  stable: { label: 'Stable', color: '#FFD60A' },
  worsening: { label: 'Worsening', color: '#FF4A5C' },
}

export function VeraPatternPanel({ alerts, windowDays = 7 }: VeraPatternPanelProps) {
  const [patterns, setPatterns] = useState<PatternData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function generatePatterns() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/vera/patterns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incidents: alerts.map((a) => ({
            id: a.id,
            source: a.source,
            createdAt: a.createdAt?.toDate().toISOString() ?? new Date().toISOString(),
            latitude: a.latitude,
            longitude: a.longitude,
            status: a.status,
          })),
          zone: 'Johannesburg',
          windowDays,
        }),
      })
      if (!res.ok) throw new Error(`Pattern analysis failed: ${res.status}`)
      const data: PatternData = await res.json()
      setPatterns(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed')
    } finally {
      setLoading(false)
    }
  }

  const trend = patterns ? trendConfig[patterns.trendDirection] ?? trendConfig.stable : null

  return (
    <div className="border border-[#c47bff]/20 bg-[#c47bff]/[0.03] rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#c47bff]/10">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#c47bff]" />
          <span className="text-[#c47bff] text-[10px] font-mono uppercase tracking-widest">Pattern Intelligence</span>
        </div>
        {trend && (
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded"
            style={{
              backgroundColor: `${trend.color}12`,
              color: trend.color,
              border: `1px solid ${trend.color}25`,
            }}
          >
            {trend.label}
          </span>
        )}
      </div>

      <div className="p-4">
        {!patterns && !loading && (
          <div className="flex flex-col items-center gap-3 py-2">
            <p className="text-white/30 text-xs font-mono text-center">
              Vera will analyse {alerts.length} incident{alerts.length !== 1 ? 's' : ''} across {windowDays} days
            </p>
            {error && <p className="text-[#FF4A5C]/70 text-[10px] font-mono text-center">{error}</p>}
            <button
              onClick={generatePatterns}
              disabled={alerts.length === 0}
              className="px-3 py-1.5 bg-[#c47bff]/10 hover:bg-[#c47bff]/15 border border-[#c47bff]/30 text-[#c47bff] text-[10px] font-mono uppercase tracking-widest rounded transition-colors disabled:opacity-30"
            >
              Analyse Patterns
            </button>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-3 py-2">
            <div className="w-4 h-4 border border-[#c47bff]/30 border-t-[#c47bff] rounded-full animate-spin flex-shrink-0" />
            <span className="text-[#c47bff]/50 text-xs font-mono">Vera is analysing {alerts.length} incidents...</span>
          </div>
        )}

        <AnimatePresence>
          {patterns && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {/* Trend summary */}
              <p className="text-[#f5f5f7]/70 text-xs font-mono leading-relaxed">{patterns.trendSummary}</p>

              {/* Time patterns */}
              {patterns.timePatterns && (
                <PatternSection title="Time patterns">
                  <p className="text-white/50 text-xs font-mono leading-relaxed">{patterns.timePatterns}</p>
                </PatternSection>
              )}

              {/* Trigger analysis */}
              {patterns.triggerAnalysis && (
                <PatternSection title="Trigger analysis">
                  <p className="text-white/50 text-xs font-mono leading-relaxed">{patterns.triggerAnalysis}</p>
                </PatternSection>
              )}

              {/* Hotspots */}
              {patterns.hotspots?.length > 0 && (
                <PatternSection title="Hotspot patterns">
                  {patterns.hotspots.map((h, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-[#FF4A5C]/50 mt-1.5 flex-shrink-0" />
                      <span className="text-white/40 text-xs font-mono">{h}</span>
                    </div>
                  ))}
                </PatternSection>
              )}

              {/* Anomalies */}
              {patterns.anomalies?.length > 0 && (
                <PatternSection title="Anomalies">
                  {patterns.anomalies.map((a, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-[#FFD60A]/50 mt-1.5 flex-shrink-0" />
                      <span className="text-white/40 text-xs font-mono">{a}</span>
                    </div>
                  ))}
                </PatternSection>
              )}

              {/* Recommendations */}
              {patterns.operationalRecommendations?.length > 0 && (
                <PatternSection title="Vera recommends">
                  {patterns.operationalRecommendations.map((r, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-[#c47bff]/50 mt-1.5 flex-shrink-0" />
                      <span className="text-white/50 text-xs font-mono">{r}</span>
                    </div>
                  ))}
                </PatternSection>
              )}

              <button
                onClick={() => setPatterns(null)}
                className="text-white/15 hover:text-white/30 text-[10px] font-mono transition-colors"
              >
                Refresh analysis
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function PatternSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-white/20 text-[10px] font-mono uppercase tracking-wider mb-2">{title}</p>
      <div className="space-y-1.5">{children}</div>
    </div>
  )
}
