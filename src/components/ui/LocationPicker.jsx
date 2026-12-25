import { useEffect } from 'react'
import { MapContainer, TileLayer, Circle, CircleMarker, useMap, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import Button from './Button'
import { getDistrictCoords, roundPoint } from '../../utils/geo'

const DEFAULT_CENTER = [41.0, 29.12]

function ClickToPlace({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

function RecenterOnDistrict({ center }) {
  const map = useMap()
  const [lat, lng] = center
  useEffect(() => {
    map.setView([lat, lng])
  }, [map, lat, lng])
  return null
}

const DEFAULT_LABEL = 'Pick-up area (optional)'
const DEFAULT_EMPTY =
  'Click the map to mark roughly where you can meet. Without a pin, the center of your district is used.'
const DEFAULT_SAVED =
  'Pin saved. It is rounded to about 300 m, so your exact address is never shared.'

export default function LocationPicker({
  district,
  value,
  onChange,
  label = DEFAULT_LABEL,
  emptyHint = DEFAULT_EMPTY,
  savedHint = DEFAULT_SAVED,
}) {
  const districtCenter = getDistrictCoords(district) ?? DEFAULT_CENTER
  const center = value ?? districtCenter

  function handlePick(lat, lng) {
    const point = roundPoint(lat, lng)
    if (point) onChange(point)
  }

  return (
    <div>
      <p id="pin-label" className="pl-2 text-sm text-muted">
        {label}
      </p>
      <div
        role="group"
        aria-labelledby="pin-label"
        className="relative z-0 mt-2 h-64 overflow-hidden rounded-3xl"
      >
        <MapContainer center={center} zoom={13} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterOnDistrict center={districtCenter} />
          <ClickToPlace onPick={handlePick} />
          {value && (
            <>
              <Circle
                center={value}
                radius={300}
                pathOptions={{ color: '#609e7c', fillColor: '#609e7c', fillOpacity: 0.2 }}
              />
              <CircleMarker
                center={value}
                radius={9}
                pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#2E6B4C', fillOpacity: 1 }}
              />
            </>
          )}
        </MapContainer>
      </div>
      <p className="mt-2 pl-2 text-sm text-muted">
        {value ? savedHint : emptyHint}
      </p>
      {value && (
        <Button variant="secondary" size="md" className="mt-3" onClick={() => onChange(null)}>
          Remove pin
        </Button>
      )}
    </div>
  )
}
