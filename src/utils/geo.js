import { districtCoords } from '../constants/districts'

// Rough bounds of the Anatolian side of Istanbul. Pins outside are ignored.
const BOUNDS = { minLat: 40.7, maxLat: 41.4, minLng: 28.9, maxLng: 29.9 }

// Pins are rounded to a grid of about 300 m so an exact address is never stored.
const GRID = 0.003

export function getDistrictCoords(name) {
  return districtCoords[name] ?? null
}

export function roundPoint(lat, lng) {
  if (lat < BOUNDS.minLat || lat > BOUNDS.maxLat || lng < BOUNDS.minLng || lng > BOUNDS.maxLng) {
    return null
  }
  const snap = (value) => Number((Math.round(value / GRID) * GRID).toFixed(4))
  return [snap(lat), snap(lng)]
}

export function listingPin(listing) {
  if (typeof listing.lat === 'number' && typeof listing.lng === 'number') {
    return [listing.lat, listing.lng]
  }
  return null
}

export function listingCoords(listing) {
  return listingPin(listing) ?? getDistrictCoords(listing.neighborhood)
}

export function distanceBetween(from, to) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(to[0] - from[0])
  const dLon = toRad(to[1] - from[1])
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLon / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

export function distanceKm(districtA, districtB) {
  const from = getDistrictCoords(districtA)
  const to = getDistrictCoords(districtB)
  if (!from || !to) return null
  if (districtA === districtB) return 0
  return distanceBetween(from, to)
}

export function viewerCoords(viewer) {
  if (!viewer) return null
  if (typeof viewer.lat === 'number' && typeof viewer.lng === 'number') {
    return [viewer.lat, viewer.lng]
  }
  return getDistrictCoords(viewer.district)
}

// Distance from the viewer (their pin, or the center of their district) to a listing
// (its pin, or the center of its district).
export function distanceToListing(viewer, listing) {
  const from = viewerCoords(viewer)
  const to = listingCoords(listing)
  if (!from || !to) return null
  const viewerHasPin = typeof viewer.lat === 'number' && typeof viewer.lng === 'number'
  if (!viewerHasPin && !listingPin(listing) && viewer.district === listing.neighborhood) return 0
  return distanceBetween(from, to)
}
