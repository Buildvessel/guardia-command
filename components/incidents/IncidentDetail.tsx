'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { SOSAlert } from '@/types'
import { ElapsedTimer } from '@/components/common/ElapsedTimer'
import { StatusBadge } from '@/components/common/StatusBadge'

interface IncidentDetailProps {
  alert: SOSAlert | null
  onClose: () => void
}

const mapToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN

const sourceConfig = {
  manual: { label: 'Manual', variant: 'manual' as const },
  shake: { label: 'Shake trigger', variant: 'shake' as const },
  route_timeout: { label: 'Route timeout', variant: 'route_timeout' as const },
}

export function IncidentDetail({ alert, onClose }: IncidentDetailProps) {
  return (
    <AnimatePresence>
      {alert && (
        <motion.div
          key={alert.id}
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="absolute inset-0 bg-[#0a0c10] z-10 flex flex-col"
        >
          {/* Detail header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] flex-shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="text-white/30 hover:text-white/70 transition-colors"
                aria-label="Back to feed"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="text-white/60 text-xs font-mono uppercase tracking-widest">Incident Detail</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#FF4A5C] animate-pulse" />
              <span className="text-[#FF4A5C] text-[10px] font-mono uppercase tracking-wider">Active</span>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {/* Vera assessment panel */}
            <div className="mx-3 mt-3 border border-[#c47bff]/20 bg-[#c47bff]/[0.04] rounded-lg p-3.5">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#c47bff] animate-pulse" />
                <span className="text-[#c47bff] text-[10px] font-mono uppercase tracking-widest">Vera Assessment</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-[#c47bff]/30 border-t-[#c47bff] rounded-full animate-spin flex-shrink-0" />
                <span className="text-[#c47bff]/60 text-xs font-mono">Vera is assessing this incident...</span>
              </div>
            </div>

            {/* Map section */}
            <div className="mx-3 mt-3">
              <div className="h-36 rounded-lg overflow-hidden border border-white/[0.07] bg-[#0d1117] relative">
                {mapToken ? (
                  <img
                    src={`https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/pin-s+FF4A5C(${alert.longitude},${alert.latitude})/${alert.longitude},${alert.latitude},14,0/400x144@2x?access_token=${mapToken}`}
                    alt="Incident location"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-white/20 text-[10px] font-mono">
                        {alert.latitude?.toFixed(5)}, {alert.longitude?.toFixed(5)}
                      </p>
                      <p className="text-white/10 text-[10px] font-mono mt-1">Add Mapbox token to enable map</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Incident data */}
            <div className="mx-3 mt-3 space-y-0 border border-white/[0.07] rounded-lg overflow-hidden">
              <DataRow label="User ID" value={alert.ownerUserId?.slice(0, 16) ?? 'Unknown'} mono />
              <DataRow
                label="Elapsed"
                value={<ElapsedTimer createdAt={alert.createdAt} className="text-[#f5f5f7] text-xs font-mono" />}
              />
              <DataRow
                label="Trigger"
                value={
                  <StatusBadge
                    label={sourceConfig[alert.source]?.label ?? alert.source}
                    variant={sourceConfig[alert.source]?.variant ?? 'default'}
                  />
                }
              />
              <DataRow label="Coordinates" value={`${alert.latitude?.toFixed(6)}, ${alert.longitude?.toFixed(6)}`} mono />
              <DataRow label="Status" value={<StatusBadge label={alert.status} variant="sos" />} />
              <DataRow label="Contacts notified" value={String(alert.contactCount ?? 0)} />
            </div>

            {/* Audio section */}
            <div className="mx-3 mt-3 border border-white/[0.07] rounded-lg p-3.5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Audio Evidence</span>
                <span className="text-white/20 text-[10px] font-mono">Chunks uploading from device</span>
              </div>
              <div className="flex items-center gap-3 py-2">
                <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/10 flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-white/30">
                    <rect x="5" y="1.5" width="4" height="7" rx="2" stroke="currentColor" strokeWidth="1" />
                    <path d="M2.5 7c0 2.49 2.01 4.5 4.5 4.5s4.5-2.01 4.5-4.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                    <path d="M7 11.5V13" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                  </svg>
                </div>
                <div>
                  <p className="text-white/30 text-xs font-mono">No audio chunks yet</p>
                  <p className="text-white/15 text-[10px] font-mono mt-0.5">Recording will appear here in real time</p>
                </div>
              </div>
              <div className="mt-2 h-8 bg-white/[0.03] rounded flex items-center justify-center border border-dashed border-white/[0.07]">
                <span className="text-white/15 text-[10px] font-mono">Waveform — waiting for audio</span>
              </div>
            </div>

            {/* Contact responses */}
            <div className="mx-3 mt-3 border border-white/[0.07] rounded-lg p-3.5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Contact Responses</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 border border-white/10 border-t-white/30 rounded-full animate-spin" />
                <span className="text-white/25 text-xs font-mono">Loading contact responses...</span>
              </div>
            </div>

            {/* Evidence vault */}
            <div className="mx-3 mt-3 mb-3 border border-white/[0.07] rounded-lg p-3.5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Evidence</span>
                <span className="text-white/15 text-[10px] font-mono">Generating...</span>
              </div>
              <button
                disabled
                className="w-full py-2 border border-white/[0.07] rounded text-white/20 text-[11px] font-mono uppercase tracking-wider cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-white/20">
                  <path d="M6 1v7M3 5l3 3 3-3M1 10h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Evidence package generating...
              </button>
            </div>

            {/* Dispatch controls */}
            <div className="mx-3 mb-3 space-y-2">
              <button
                onClick={() => console.log('Dispatch unit for:', alert.id)}
                className="w-full py-2.5 bg-[#FFD60A]/10 hover:bg-[#FFD60A]/20 border border-[#FFD60A]/30 text-[#FFD60A] text-xs font-mono uppercase tracking-widest rounded transition-colors"
              >
                Dispatch Unit
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => console.log('Escalate SAPS:', alert.id)}
                  className="py-2 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] text-white/40 text-[10px] font-mono uppercase tracking-wider rounded transition-colors"
                >
                  Escalate SAPS
                </button>
                <button
                  onClick={() => console.log('Escalate EMS:', alert.id)}
                  className="py-2 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] text-white/40 text-[10px] font-mono uppercase tracking-wider rounded transition-colors"
                >
                  Escalate EMS
                </button>
              </div>
              <button
                onClick={() => console.log('Mark resolved:', alert.id)}
                className="w-full py-2.5 bg-[#30D158]/[0.07] hover:bg-[#30D158]/[0.12] border border-[#30D158]/20 text-[#30D158]/70 text-xs font-mono uppercase tracking-widest rounded transition-colors"
              >
                Mark Resolved
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function DataRow({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/[0.05] last:border-0">
      <span className="text-white/30 text-[11px] font-mono">{label}</span>
      {typeof value === 'string' ? (
        <span className={`text-[#f5f5f7] text-xs ${mono ? 'font-mono' : 'font-sans'} max-w-[55%] text-right truncate`}>
          {value}
        </span>
      ) : (
        <div className="max-w-[55%] flex justify-end">{value}</div>
      )}
    </div>
  )
}
