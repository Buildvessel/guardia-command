const R = 6371000 // Earth radius in metres

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lng2 - lng1) * Math.PI) / 180

  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// Nearest point on the line segment (start→end) to point p
// Returns distance in metres
export function distanceFromRoute(
  pLat: number,
  pLng: number,
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number
): number {
  // Project onto line segment in equirectangular approximation
  const dx = endLng - startLng
  const dy = endLat - startLat
  const lenSq = dx * dx + dy * dy

  if (lenSq === 0) return haversineDistance(pLat, pLng, startLat, startLng)

  let t = ((pLng - startLng) * dx + (pLat - startLat) * dy) / lenSq
  t = Math.max(0, Math.min(1, t))

  const nearestLat = startLat + t * dy
  const nearestLng = startLng + t * dx

  return haversineDistance(pLat, pLng, nearestLat, nearestLng)
}

export function formatDistance(metres: number): string {
  if (metres < 1000) return `${Math.round(metres)}m`
  return `${(metres / 1000).toFixed(1)}km`
}

export function sessionDuration(startedAt: number): string {
  const ms = Date.now() - startedAt
  const mins = Math.floor(ms / 60000)
  const hrs = Math.floor(mins / 60)
  if (hrs > 0) return `${hrs}h ${mins % 60}m`
  return `${mins}m`
}
