interface StatusBadgeProps {
  label: string
  variant: 'sos' | 'dispatched' | 'resolved' | 'manual' | 'shake' | 'route_timeout' | 'vera' | 'default'
  className?: string
}

const variantStyles: Record<StatusBadgeProps['variant'], string> = {
  sos: 'bg-[#FF4A5C]/10 text-[#FF4A5C] border border-[#FF4A5C]/30',
  dispatched: 'bg-[#FFD60A]/10 text-[#FFD60A] border border-[#FFD60A]/30',
  resolved: 'bg-[#30D158]/10 text-[#30D158] border border-[#30D158]/30',
  manual: 'bg-[#FF4A5C]/10 text-[#FF4A5C] border border-[#FF4A5C]/20',
  shake: 'bg-[#FF4A5C]/15 text-[#FF4A5C] border border-[#FF4A5C]/30',
  route_timeout: 'bg-[#FFD60A]/10 text-[#FFD60A] border border-[#FFD60A]/20',
  vera: 'bg-[#c47bff]/10 text-[#c47bff] border border-[#c47bff]/30',
  default: 'bg-white/5 text-white/50 border border-white/10',
}

export function StatusBadge({ label, variant, className = '' }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-medium ${variantStyles[variant]} ${className}`}
    >
      {label}
    </span>
  )
}
