'use client'

import { useRef, useEffect, useCallback } from 'react'
import Map, { Marker, NavigationControl } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapPlaceholder } from './MapPlaceholder'
import { ActiveIncident, GuardianStatus, SOSAlert, SafeRoute, IncidentReport } from '@/types'

export type MapMode = 'live' | 'rideshare' | 'military'

interface LiveMapProps {
  incidents: ActiveIncident[]
  guardians: GuardianStatus[]
  sosAlerts: SOSAlert[]
  safeRoutes?: SafeRoute[]
  fieldReports?: IncidentReport[]
  selectedAlertId?: string | null
  onAlertClick?: (id: string) => void
  mode?: MapMode
}

const MODE_LEGEND: Record<MapMode, Array<{ color: string; label: string; pulse?: boolean }>> = {
  live: [
    { color: '#FF4A5C', label: 'Active SOS', pulse: true },
    { color: '#FFD60A', label: 'Community incident' },
    { color: 'rgba(255,255,255,0.8)', label: 'Active user' },
  ],
  rideshare: [
    { color: '#6de0ff', label: 'Active session' },
    { color: '#FFD60A', label: 'Deviation alert', pulse: true },
    { color: 'rgba(255,255,255,0.5)', label: 'Guardian' },
  ],
  military: [
    { color: '#ffd97d', label: 'Unit member' },
    { color: '#FF4A5C', label: 'Field incident' },
    { color: '#30D158', label: 'Check-in OK' },
  ],
}

export function LiveMap({
  incidents,
  guardians,
  sosAlerts,
  safeRoutes = [],
  fieldReports = [],
  selectedAlertId,
  onAlertClick,
  mode = 'live',
}: LiveMapProps) {
  const mapToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  const mapRef = useRef<MapRef>(null)

  const flyToAlert = useCallback((alert: SOSAlert) => {
    mapRef.current?.flyTo({ center: [alert.longitude, alert.latitude], zoom: 14, duration: 1200 })
  }, [])

  useEffect(() => {
    if (selectedAlertId) {
      const alert = sosAlerts.find((a) => a.id === selectedAlertId)
      if (alert) flyToAlert(alert)
    }
  }, [selectedAlertId, sosAlerts, flyToAlert])

  if (!mapToken) return <MapPlaceholder />

  const legend = MODE_LEGEND[mode]

  return (
    <div className="w-full h-full relative">
      <Map
        ref={mapRef}
        mapboxAccessToken={mapToken}
        initialViewState={{ longitude: 28.0473, latitude: -26.2041, zoom: 11 }}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        attributionControl={false}
      >
        <NavigationControl position="bottom-right" showCompass={false} />

        {/* ── LIVE MODE ── */}
        {mode === 'live' && (
          <>
            {guardians.filter((g) => g.latitude && g.longitude).map((g) => (
              <Marker key={g.id} longitude={g.longitude} latitude={g.latitude} anchor="center">
                <div
                  className="w-2.5 h-2.5 rounded-full bg-white/80 border border-white/40"
                  title={`User active — battery: ${g.batteryLevel ?? '?'}%`}
                />
              </Marker>
            ))}
            {incidents.filter((i) => i.lat && i.lng).map((incident) => (
              <Marker key={incident.id} longitude={incident.lng} latitude={incident.lat} anchor="center">
                <div className="w-3 h-3 rounded-full bg-[#FFD60A]/80 border border-[#FFD60A]/40" />
              </Marker>
            ))}
            {sosAlerts.filter((a) => a.latitude && a.longitude).map((alert) => (
              <Marker
                key={alert.id}
                longitude={alert.longitude}
                latitude={alert.latitude}
                anchor="center"
                onClick={() => onAlertClick?.(alert.id)}
              >
                <SOSMapMarker
                  isSelected={selectedAlertId === alert.id}
                  createdAt={alert.createdAt?.toMillis?.() ?? Date.now()}
                />
              </Marker>
            ))}
          </>
        )}

        {/* ── RIDESHARE MODE ── */}
        {mode === 'rideshare' && (
          <>
            {guardians.filter((g) => g.latitude && g.longitude).map((g) => (
              <Marker key={g.id} longitude={g.longitude} latitude={g.latitude} anchor="center">
                <div className="w-2 h-2 rounded-full bg-white/30 border border-white/20" />
              </Marker>
            ))}
            {safeRoutes.filter((r) => r.latitude && r.longitude).map((route) => (
              <Marker key={route.id} longitude={route.longitude!} latitude={route.latitude!} anchor="center">
                <RideshareMapMarker route={route} />
              </Marker>
            ))}
          </>
        )}

        {/* ── MILITARY MODE ── */}
        {mode === 'military' && (
          <>
            {guardians.filter((g) => g.latitude && g.longitude).map((g) => (
              <Marker key={g.id} longitude={g.longitude} latitude={g.latitude} anchor="center">
                <MilitaryMapMarker member={g} />
              </Marker>
            ))}
            {fieldReports.filter((r) => r.latitude && r.longitude).map((report) => (
              <Marker key={report.id} longitude={report.longitude} latitude={report.latitude} anchor="center">
                <FieldReportMarker severity={report.severity} />
              </Marker>
            ))}
          </>
        )}
      </Map>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2.5">
        {legend.map((item) => (
          <LegendItem key={item.label} color={item.color} label={item.label} pulse={item.pulse} />
        ))}
      </div>
    </div>
  )
}

function SOSMapMarker({ isSelected, createdAt }: { isSelected: boolean; createdAt: number }) {
  const ageMinutes = Math.floor((Date.now() - createdAt) / 60000)
  const ringSize = Math.min(24 + ageMinutes * 2, 48)
  return (
    <button
      className="relative flex items-center justify-center cursor-pointer focus:outline-none"
      style={{ width: ringSize + 16, height: ringSize + 16 }}
      aria-label="SOS Alert"
    >
      <span
        className="absolute rounded-full border border-[#FF4A5C]/60 animate-sos-pulse"
        style={{ width: ringSize, height: ringSize }}
      />
      <span className={`relative z-10 rounded-full bg-[#FF4A5C] transition-all ${isSelected ? 'w-4 h-4' : 'w-3 h-3'} shadow-[0_0_12px_#FF4A5C]`} />
      {isSelected && (
        <span className="absolute rounded-full border-2 border-[#FF4A5C]" style={{ width: ringSize + 8, height: ringSize + 8 }} />
      )}
    </button>
  )
}

function RideshareMapMarker({ route }: { route: SafeRoute }) {
  return (
    <div className="relative flex items-center justify-center">
      <span className="absolute w-6 h-6 rounded-full border border-[#6de0ff]/40 animate-sos-pulse" />
      <div
        className="relative z-10 w-3 h-3 rounded-full shadow-[0_0_8px_#6de0ff]"
        style={{ backgroundColor: '#6de0ff' }}
        title={`Session: ${route.destination}`}
      />
    </div>
  )
}

function MilitaryMapMarker({ member }: { member: GuardianStatus }) {
  const isRecent = member.lastActiveAt
    ? Date.now() - member.lastActiveAt.toMillis() < 5 * 60 * 1000
    : false
  return (
    <div
      className="w-3 h-3 rounded-sm border shadow-[0_0_6px_#ffd97d] flex-shrink-0"
      style={{
        backgroundColor: isRecent ? '#ffd97d' : 'rgba(255,217,125,0.3)',
        borderColor: '#ffd97d',
      }}
      title={`Battery: ${member.batteryLevel ?? '?'}%`}
    />
  )
}

function FieldReportMarker({ severity }: { severity: string }) {
  const color = severity === 'critical' || severity === 'high' ? '#FF4A5C' : '#FFD60A'
  return (
    <div
      className="w-2.5 h-2.5 rotate-45 border"
      style={{ backgroundColor: `${color}60`, borderColor: color }}
    />
  )
}

function LegendItem({ color, label, pulse }: { color: string; label: string; pulse?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-2 h-2 rounded-full flex-shrink-0 ${pulse ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: color }}
      />
      <span className="text-white/40 text-[10px] font-mono">{label}</span>
    </div>
  )
}
