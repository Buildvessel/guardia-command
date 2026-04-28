'use client'

import { useRef, useEffect, useCallback } from 'react'
import Map, { Marker, NavigationControl, Source, Layer } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapPlaceholder } from './MapPlaceholder'
import { ActiveIncident, GuardianStatus, SOSAlert } from '@/types'

interface LiveMapProps {
  incidents: ActiveIncident[]
  guardians: GuardianStatus[]
  sosAlerts: SOSAlert[]
  selectedAlertId?: string | null
  onAlertClick?: (id: string) => void
}

export function LiveMap({ incidents, guardians, sosAlerts, selectedAlertId, onAlertClick }: LiveMapProps) {
  const mapToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
  const mapRef = useRef<MapRef>(null)

  const flyToAlert = useCallback(
    (alert: SOSAlert) => {
      mapRef.current?.flyTo({
        center: [alert.longitude, alert.latitude],
        zoom: 14,
        duration: 1200,
      })
    },
    []
  )

  useEffect(() => {
    if (selectedAlertId) {
      const alert = sosAlerts.find((a) => a.id === selectedAlertId)
      if (alert) flyToAlert(alert)
    }
  }, [selectedAlertId, sosAlerts, flyToAlert])

  if (!mapToken) return <MapPlaceholder />

  return (
    <div className="w-full h-full relative">
      <Map
        ref={mapRef}
        mapboxAccessToken={mapToken}
        initialViewState={{
          longitude: 28.0473,
          latitude: -26.2041,
          zoom: 11,
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/dark-v11"
        attributionControl={false}
      >
        <NavigationControl position="bottom-right" showCompass={false} />

        {/* Guardian status — white dots */}
        {guardians
          .filter((g) => g.latitude && g.longitude)
          .map((g) => (
            <Marker key={g.id} longitude={g.longitude} latitude={g.latitude} anchor="center">
              <div
                className="w-2.5 h-2.5 rounded-full bg-white/80 border border-white/40"
                title={`User active — battery: ${g.batteryLevel ?? '?'}%`}
              />
            </Marker>
          ))}

        {/* Active incidents — community broadcasts */}
        {incidents
          .filter((i) => i.lat && i.lng)
          .map((incident) => (
            <Marker key={incident.id} longitude={incident.lng} latitude={incident.lat} anchor="center">
              <div className="relative flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-[#FFD60A]/80 border border-[#FFD60A]/40" />
              </div>
            </Marker>
          ))}

        {/* SOS alerts — pulsing red rings */}
        {sosAlerts
          .filter((a) => a.latitude && a.longitude)
          .map((alert) => (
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
      </Map>

      {/* Layer legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2.5">
        <LegendItem color="#FF4A5C" label="Active SOS" pulse />
        <LegendItem color="#FFD60A" label="Community incident" />
        <LegendItem color="rgba(255,255,255,0.8)" label="Active user" />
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
      aria-label="SOS Alert — click to open"
    >
      {/* Outer pulse ring */}
      <span
        className="absolute rounded-full border border-[#FF4A5C]/60 animate-sos-pulse"
        style={{ width: ringSize, height: ringSize }}
      />
      {/* Inner dot */}
      <span
        className={`relative z-10 rounded-full bg-[#FF4A5C] transition-all ${isSelected ? 'w-4 h-4' : 'w-3 h-3'} shadow-[0_0_12px_#FF4A5C]`}
      />
      {isSelected && (
        <span className="absolute rounded-full border-2 border-[#FF4A5C]" style={{ width: ringSize + 8, height: ringSize + 8 }} />
      )}
    </button>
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
