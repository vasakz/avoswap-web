import { useEffect } from 'react'
import { MapContainer, TileLayer, CircleMarker, Circle, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { getDistrictCoords, listingPin, viewerCoords } from '../../utils/geo'

const DEFAULT_CENTER = [41.0, 29.12]

function Recenter({ center }) {
  const map = useMap()
  const [lat, lng] = center
  useEffect(() => {
    map.setView([lat, lng])
  }, [map, lat, lng])
  return null
}

function jitter(id, coords) {
  let hash = 0
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) | 0
  const a = ((hash & 0xff) / 255 - 0.5) * 0.012
  const b = (((hash >> 8) & 0xff) / 255 - 0.5) * 0.012
  return [coords[0] + a, coords[1] + b]
}

export default function NearbyMap({ listings, selectedId, onSelect, viewer, radiusKm }) {
  const userCoords = viewerCoords(viewer)
  const center = userCoords ?? DEFAULT_CENTER

  return (
    <div
      role="region"
      aria-label="Map of nearby listings. The list next to it shows the same listings."
      className="relative z-0 h-[420px] overflow-hidden rounded-3xl lg:h-full lg:min-h-[560px]"
    >
      <MapContainer center={center} zoom={11} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Recenter center={center} />

        {userCoords && radiusKm > 0 && (
          <Circle
            center={userCoords}
            radius={radiusKm * 1000}
            pathOptions={{
              color: '#609e7c',
              dashArray: '6 6',
              fillColor: '#609e7c',
              fillOpacity: 0.12,
            }}
          />
        )}

        {userCoords && (
          <CircleMarker
            center={userCoords}
            radius={9}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#16291F', fillOpacity: 1 }}
          >
            <Tooltip>You</Tooltip>
          </CircleMarker>
        )}

        {listings.map((listing) => {
          const pin = listingPin(listing)
          const coords = pin ?? getDistrictCoords(listing.neighborhood)
          if (!coords) return null
          const selected = listing.id === selectedId
          return (
            <CircleMarker
              key={listing.id}
              center={pin ?? jitter(listing.id, coords)}
              radius={selected ? 13 : 9}
              pathOptions={{
                color: '#ffffff',
                weight: 3,
                fillColor: selected ? '#2E6B4C' : '#609e7c',
                fillOpacity: 1,
              }}
              eventHandlers={{ click: () => onSelect(listing.id) }}
            >
              <Tooltip>{listing.ownerName}</Tooltip>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}