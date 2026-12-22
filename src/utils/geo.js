import { districtCoords } from '../constants/districts'

export function getDistrictCoords(name) {
  return districtCoords[name] ?? null
}

export function distanceKm(districtA, districtB) {
  const from = getDistrictCoords(districtA)
  const to = getDistrictCoords(districtB)
  if (!from || !to) return null
  if (districtA === districtB) return 0

  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(to[0] - from[0])
  const dLon = toRad(to[1] - from[1])
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}