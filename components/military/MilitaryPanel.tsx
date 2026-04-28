'use client'

import { GuardianStatus, IncidentReport } from '@/types'
import { formatDistanceToNow } from 'date-fns'

interface MilitaryPanelProps {
  members: GuardianStatus[]
  fieldReports: IncidentReport[]
  loading: boolean
}

function batteryColor(level?: number): string {
  if (!level) return 'rgba(255,255,255,0.2)'
  if (level > 50) return '#30D158'
  if (level > 20) return '#FFD60A'
  return '#FF4A5C'
}

function lastSeen(member: GuardianStatus): string {
  if (!member.lastActiveAt) return 'Unknown'
  try {
    return formatDistanceToNow(member.lastActiveAt.toDate(), { addSuffix: true })
  } catch {
    return '—'
  }
}

function isOnline(member: GuardianStatus): boolean {
  if (!member.lastActiveAt) return false
  return Date.now() - member.lastActiveAt.toMillis() < 5 * 60 * 1000
}

const severityConfig: Record<string, { label: string; color: string }> = {
  low: { label: 'Low', color: '#30D158' },
  medium: { label: 'Medium', color: '#FFD60A' },
  high: { label: 'High', color: '#FF4A5C' },
  critical: { label: 'Critical', color: '#FF4A5C' },
}

export function MilitaryPanel({ members, fieldReports, loading }: MilitaryPanelProps) {
  const onlineCount = members.filter(isOnline).length
  const offlineCount = members.length - onlineCount

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-sm bg-[#ffd97d]" />
          <span className="text-white/60 text-xs font-mono uppercase tracking-widest">Unit Status</span>
        </div>
        <span className="text-white/20 text-[10px] font-mono uppercase tracking-wider">Live</span>
      </div>

      {/* Unit summary */}
      <div className="grid grid-cols-3 gap-0 border-b border-white/[0.07] flex-shrink-0">
        <UnitStat label="Total" value={members.length} color="#ffd97d" />
        <UnitStat label="Online" value={onlineCount} color="#30D158" border />
        <UnitStat label="Offline" value={offlineCount} color="#FF4A5C" border />
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {/* Member grid */}
        <div className="px-4 pt-4 pb-2">
          <p className="text-white/25 text-[10px] font-mono uppercase tracking-widest mb-3">Personnel</p>
          {loading ? (
            <MemberSkeleton />
          ) : members.length === 0 ? (
            <EmptyMembers />
          ) : (
            <div className="space-y-1.5">
              {members.map((m) => (
                <MemberRow key={m.id} member={m} />
              ))}
            </div>
          )}
        </div>

        {/* Field reports */}
        <div className="px-4 pb-4 mt-2">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/25 text-[10px] font-mono uppercase tracking-widest">Field Reports</p>
            {fieldReports.length > 0 && (
              <span className="text-[#ffd97d]/60 text-[10px] font-mono">{fieldReports.length} total</span>
            )}
          </div>
          {fieldReports.length === 0 ? (
            <p className="text-white/15 text-[10px] font-mono py-2">No field reports submitted</p>
          ) : (
            <div className="space-y-2">
              {fieldReports.slice(0, 10).map((r) => (
                <FieldReportRow key={r.id} report={r} />
              ))}
            </div>
          )}
        </div>

        {/* Offline mesh note */}
        <div className="mx-4 mb-4 border border-[#ffd97d]/15 rounded-lg p-3 bg-[#ffd97d]/[0.03]">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-1 h-1 rounded-full bg-[#ffd97d]/50" />
            <span className="text-[#ffd97d]/50 text-[10px] font-mono uppercase tracking-wider">Offline mesh networking</span>
          </div>
          <p className="text-white/25 text-[10px] font-mono leading-relaxed">
            Bluetooth mesh relay for Cabo Delgado, DRC, and SADC deployments — available in Phase V4. Offline members will show last known position.
          </p>
        </div>
      </div>
    </div>
  )
}

function MemberRow({ member }: { member: GuardianStatus }) {
  const online = isOnline(member)
  const bat = member.batteryLevel

  return (
    <div className="flex items-center gap-3 py-2 px-3 rounded-lg bg-white/[0.02] border border-white/[0.05]">
      {/* Status indicator */}
      <div
        className={`w-2 h-2 rounded-sm flex-shrink-0 ${online ? '' : 'opacity-30'}`}
        style={{ backgroundColor: '#ffd97d' }}
      />

      {/* ID */}
      <span className="text-[#f5f5f7]/70 text-xs font-mono font-medium flex-1 min-w-0 truncate">
        {member.userId?.slice(0, 8) ?? member.id.slice(0, 8)}
      </span>

      {/* Motion */}
      <span className="text-white/30 text-[10px] font-mono capitalize">
        {member.motionStatus ?? '—'}
      </span>

      {/* Battery */}
      {bat !== undefined && (
        <div className="flex items-center gap-1">
          <div className="w-5 h-2.5 border border-white/20 rounded-sm overflow-hidden relative">
            <div
              className="h-full rounded-sm"
              style={{ width: `${bat}%`, backgroundColor: batteryColor(bat) }}
            />
          </div>
          <span className="text-[10px] font-mono" style={{ color: batteryColor(bat) }}>
            {bat}%
          </span>
        </div>
      )}

      {/* Last seen */}
      <span className={`text-[10px] font-mono flex-shrink-0 ${online ? 'text-[#30D158]/60' : 'text-white/20'}`}>
        {online ? 'Online' : lastSeen(member)}
      </span>
    </div>
  )
}

function FieldReportRow({ report }: { report: IncidentReport }) {
  const sev = severityConfig[report.severity] ?? severityConfig.medium
  return (
    <div className="flex items-start gap-3 py-2 px-3 rounded-lg bg-white/[0.02] border border-white/[0.04]">
      <div
        className="w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0"
        style={{ backgroundColor: sev.color }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="text-[#f5f5f7]/70 text-[11px] font-mono truncate">{report.title}</span>
          <span
            className="text-[9px] font-mono flex-shrink-0"
            style={{ color: sev.color }}
          >
            {sev.label}
          </span>
        </div>
        {report.description && (
          <p className="text-white/30 text-[10px] font-mono leading-relaxed line-clamp-2">
            {report.description}
          </p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <span className="text-white/20 text-[10px] font-mono">{report.type}</span>
          {report.verified && (
            <span className="text-[#30D158]/50 text-[9px] font-mono">✓ Verified</span>
          )}
        </div>
      </div>
    </div>
  )
}

function UnitStat({ label, value, color, border }: { label: string; value: number; color: string; border?: boolean }) {
  return (
    <div className={`px-4 py-3 ${border ? 'border-l border-white/[0.07]' : ''}`}>
      <p className="text-white/25 text-[10px] font-mono uppercase tracking-wider mb-1">{label}</p>
      <p className="text-xl font-semibold tabular-nums" style={{ color }}>{value}</p>
    </div>
  )
}

function EmptyMembers() {
  return (
    <div className="py-6 flex flex-col items-center gap-2">
      <p className="text-white/20 text-xs font-mono">No unit members in guardian_status</p>
      <p className="text-white/10 text-[10px] font-mono">Members appear when they activate the Guardia app</p>
    </div>
  )
}

function MemberSkeleton() {
  return (
    <div className="space-y-1.5">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-10 bg-white/[0.03] rounded-lg animate-pulse" />
      ))}
    </div>
  )
}
