'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { TriggerBreakdown } from '@/lib/utils/analytics'

interface TriggerBreakdownChartProps {
  triggers: TriggerBreakdown[]
  statuses: TriggerBreakdown[]
  loading?: boolean
}

function CustomTooltip({ active, payload }: {
  active?: boolean
  payload?: Array<{ name: string; value: number; payload: { color: string } }>
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0d1117] border border-white/10 rounded px-2.5 py-1.5">
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: payload[0].payload.color }} />
        <span className="text-white/60 text-[10px] font-mono">{payload[0].name}</span>
        <span className="text-white/80 text-[10px] font-mono font-medium ml-1">{payload[0].value}</span>
      </div>
    </div>
  )
}

function DonutChart({ data, title }: { data: TriggerBreakdown[]; title: string }) {
  const hasData = data.length > 0 && data.some((d) => d.value > 0)
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div>
      <p className="text-white/25 text-[10px] font-mono uppercase tracking-wider mb-3">{title}</p>
      {!hasData ? (
        <div className="h-20 flex items-center justify-center">
          <span className="text-white/15 text-[10px] font-mono">No data yet</span>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <ResponsiveContainer width={64} height={64}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={20}
                outerRadius={30}
                paddingAngle={2}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-1.5 flex-1">
            {data.map((d, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="text-white/40 text-[10px] font-mono">{d.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-white/60 text-[10px] font-mono">{d.value}</span>
                  <span className="text-white/20 text-[10px] font-mono">
                    {total > 0 ? `${Math.round((d.value / total) * 100)}%` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function TriggerBreakdownChart({ triggers, statuses, loading }: TriggerBreakdownChartProps) {
  return (
    <div className="border border-white/[0.07] rounded-lg p-4 bg-white/[0.02]">
      <span className="text-white/40 text-[10px] font-mono uppercase tracking-widest">Incident breakdown</span>
      {loading ? (
        <div className="h-32 animate-pulse mt-3" />
      ) : (
        <div className="mt-4 space-y-5">
          <DonutChart data={triggers} title="By trigger type" />
          <div className="border-t border-white/[0.05]" />
          <DonutChart data={statuses} title="By status" />
        </div>
      )}
    </div>
  )
}
