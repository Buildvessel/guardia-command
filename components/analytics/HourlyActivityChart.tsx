'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { HourlyCount } from '@/lib/utils/analytics'

interface HourlyActivityChartProps {
  data: HourlyCount[]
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
      <p className="text-[#FFD60A] text-xs font-mono font-medium">{payload[0].value} incident{payload[0].value !== 1 ? 's' : ''}</p>
    </div>
  )
}

// Peak hours are 18:00-23:00 in SA urban crime context
function isHighRiskHour(hour: number): boolean {
  return hour >= 18 && hour <= 23
}

export function HourlyActivityChart({ data, loading }: HourlyActivityChartProps) {
  const hasData = data.some((d) => d.count > 0)
  // Show every 4th label to avoid crowding
  const tickData = data.filter((d) => d.hour % 4 === 0)

  return (
    <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Activity by hour</span>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-sm bg-[#FFD60A]/60" />
          <span className="text-white/20 text-[10px] font-mono">Peak risk 18h-23h</span>
        </div>
      </div>

      {loading ? (
        <div className="h-20 bg-white/[0.02] rounded animate-pulse" />
      ) : !hasData ? (
        <div className="h-20 flex items-center justify-center">
          <span className="text-white/15 text-[10px] font-mono">No data yet</span>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={80}>
          <BarChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: -28 }} barSize={5}>
            <XAxis
              dataKey="label"
              tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 8, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              ticks={tickData.map((d) => d.label)}
            />
            <YAxis
              tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 8, fontFamily: 'var(--font-mono)' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[2, 2, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={isHighRiskHour(entry.hour)
                    ? 'rgba(255, 214, 10, 0.5)'
                    : 'rgba(255, 74, 92, 0.35)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
