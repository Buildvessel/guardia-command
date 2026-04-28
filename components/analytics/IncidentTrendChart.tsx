'use client'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { DailyCount } from '@/lib/utils/analytics'

interface IncidentTrendChartProps {
  data: DailyCount[]
  loading?: boolean
}

function CustomTooltip({ active, payload, label }: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0d1117] border border-white/10 rounded px-2.5 py-1.5">
      <p className="text-white/40 text-[10px] font-mono mb-0.5">{label}</p>
      <p className="text-[#FF4A5C] text-xs font-mono font-medium">{payload[0].value} incident{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  )
}

export function IncidentTrendChart({ data, loading }: IncidentTrendChartProps) {
  const hasData = data.some((d) => d.count > 0)

  return (
    <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Incidents — 14 days</span>
        {hasData && (
          <span className="text-white/20 text-[10px] font-mono">
            {data.reduce((s, d) => s + d.count, 0)} total
          </span>
        )}
      </div>

      {loading ? (
        <div className="h-24 bg-white/[0.02] rounded animate-pulse" />
      ) : !hasData ? (
        <EmptyChart label="No incident data yet" />
      ) : (
        <ResponsiveContainer width="100%" height={96}>
          <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="incidentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF4A5C" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#FF4A5C" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              interval={Math.floor(data.length / 5)}
            />
            <YAxis
              tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#FF4A5C"
              strokeWidth={1.5}
              fill="url(#incidentGradient)"
              dot={false}
              activeDot={{ r: 3, fill: '#FF4A5C', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="h-24 flex items-center justify-center">
      <span className="text-white/15 text-[10px] font-mono">{label}</span>
    </div>
  )
}
