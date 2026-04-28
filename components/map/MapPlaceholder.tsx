export function MapPlaceholder() {
  return (
    <div className="w-full h-full bg-[#0a0c10] flex flex-col items-center justify-center gap-4 relative overflow-hidden">
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />
      <div className="relative flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white/20">
            <path
              d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-white/40 text-sm font-mono">
            Add{' '}
            <code className="text-[#c47bff]/80 bg-[#c47bff]/10 px-1.5 py-0.5 rounded text-xs">
              NEXT_PUBLIC_MAPBOX_TOKEN
            </code>
          </p>
          <p className="text-white/40 text-sm font-mono mt-1">to .env.local to enable live map</p>
        </div>
        <a
          href="https://account.mapbox.com/access-tokens/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white/20 hover:text-white/40 text-xs font-mono underline underline-offset-2 transition-colors mt-1"
        >
          Get token at account.mapbox.com →
        </a>
      </div>
    </div>
  )
}
