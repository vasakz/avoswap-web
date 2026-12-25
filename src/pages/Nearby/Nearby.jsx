import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import ListRow from '../../components/ui/ListRow'
import { getOpenListings, getMyOpenListings } from '../../services/listingService'
import { getUserProfile } from '../../services/userService'
import { getRipenessLabel, isRipe } from '../../constants/ripeness'
import { formatQuantity } from '../../utils/format'
import { distanceToListing } from '../../utils/geo'
import SwapRequestPanel from './SwapRequestPanel'
import ListingDetails from './ListingDetails'
import NearbyMap from './NearbyMap'

const haveOptions = [
  { value: 'ripe', label: 'I have a ripe one' },
  { value: 'unripe', label: 'I have an unripe one' },
]

const PAGE_SIZE = 10

const rangeOptions = [
  { value: 'all', label: 'Anatolian side', km: null },
  { value: 'district', label: 'My district', km: 0 },
  { value: '5', label: 'Within 5 km', km: 5 },
  { value: '10', label: 'Within 10 km', km: 10 },
]

function byDistanceThenNewest(a, b) {
  const da = a.distance ?? Infinity
  const db = b.distance ?? Infinity
  if (da !== db) return da - db
  return (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
}

function locationText(listing) {
  if (listing.distance === null || listing.distance === 0) return listing.neighborhood
  return `${listing.neighborhood} · ${listing.distance.toFixed(1)} km`
}

export default function Nearby() {
  const user = useSelector((state) => state.auth.user)
  const [listings, setListings] = useState([])
  const [myListings, setMyListings] = useState([])
  const [profile, setProfile] = useState(null)
  const [have, setHave] = useState('ripe')
  const [range, setRange] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const [open, mine, userProfile] = await Promise.all([
          getOpenListings(),
          getMyOpenListings(user.uid),
          getUserProfile(user.uid),
        ])
        setListings(open)
        setMyListings(mine)
        setProfile(userProfile)
      } catch (err) {
        console.error(err)
        setError('Could not load listings. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [user.uid])

  function changeHave(value) {
    setHave(value)
    setVisibleCount(PAGE_SIZE)
  }

  function changeRange(value) {
    setRange(value)
    setVisibleCount(PAGE_SIZE)
  }

  useEffect(() => {
    if (!selectedId) return
    document
      .getElementById(`listing-${selectedId}`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selectedId])

  const rangeKm = rangeOptions.find((option) => option.value === range).km
  const userDistrict = profile?.neighborhood
  const hasPin = typeof profile?.lat === 'number' && typeof profile?.lng === 'number'
  const viewer = userDistrict
    ? { district: userDistrict, lat: profile.lat, lng: profile.lng }
    : null

  const matches = listings
    .filter((listing) => listing.ownerId !== user.uid)
    .filter((listing) => (have === 'ripe' ? !isRipe(listing.ripeness) : isRipe(listing.ripeness)))
    .map((listing) => ({
      ...listing,
      distance: viewer ? distanceToListing(viewer, listing) : null,
    }))
    .filter((listing) => {
      if (range === 'all') return true
      if (range === 'district') return listing.neighborhood === userDistrict
      if (listing.distance === null) return false
      return listing.distance <= rangeKm
    })
    .sort(byDistanceThenNewest)

  const visible = matches.slice(0, visibleCount)
  const remaining = matches.length - visible.length

  function handleSelect(id) {
    const index = matches.findIndex((listing) => listing.id === id)
    if (index >= visibleCount) setVisibleCount(index + 1)
    setSelectedId(id)
  }

  const selected = matches.find((listing) => listing.id === selectedId) ?? null
  const subtitle = have === 'ripe' ? 'Unripe ones near you' : 'Ripe ones near you'

  return (
    <div className="mx-auto max-w-7xl px-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">Nearby avocados</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
        </div>
        <div className="flex flex-col gap-2">
          <p id="range-label" className="pl-2 text-sm text-muted">
            Show swaps within
          </p>
          <div role="group" aria-labelledby="range-label" className="flex flex-wrap gap-2">
            {rangeOptions.map((option) => (
              <Chip
                key={option.value}
                selected={range === option.value}
                onClick={() => changeRange(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div role="group" aria-label="Which avocado do you have?" className="mt-6 flex flex-wrap gap-2">
        {haveOptions.map((option) => (
          <Chip
            key={option.value}
            selected={have === option.value}
            onClick={() => changeHave(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
      <p className="mt-3 pl-2 text-sm text-muted">
        {hasPin ? (
          'Distances are approximate and measured from your pin.'
        ) : (
          <>
            Distances are approximate and measured from the center of your district.{' '}
            <Link to="/profile" className="font-semibold text-primary">
              Add a pin in your profile
            </Link>{' '}
            for better results.
          </>
        )}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-3">
          {loading && <p className="text-muted">Loading listings…</p>}

          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}

          {!loading && !error && matches.length === 0 && (
            <p className="text-muted">No matching listings yet. Check back soon.</p>
          )}

          {visible.map((listing) => {
            const isOpen = selectedId === listing.id
            return (
              <div key={listing.id} id={`listing-${listing.id}`} className="flex flex-col gap-2">
                <ListRow
                  title={listing.ownerName}
                  subtitle={`${getRipenessLabel(listing.ripeness)} · ${formatQuantity(
                    listing.quantity,
                  )} · ${locationText(listing)}`}
                  image={listing.photo || undefined}
                  expanded={isOpen}
                  controls={`details-${listing.id}`}
                  onClick={() => setSelectedId(isOpen ? null : listing.id)}
                />
                {isOpen && <ListingDetails id={`details-${listing.id}`} listing={listing} />}
              </div>
            )
          })}

          {remaining > 0 && (
            <Button
              variant="secondary"
              size="md"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              className="self-start"
            >
              Show more ({remaining} left)
            </Button>
          )}
        </div>

        <NearbyMap
          listings={matches}
          selectedId={selectedId}
          onSelect={handleSelect}
          viewer={viewer}
          radiusKm={rangeKm ?? 0}
        />

        <aside>
          {selected ? (
            <SwapRequestPanel
              key={selected.id}
              target={selected}
              myListings={myListings}
              user={user}
            />
          ) : (
            <Card>
              <p className="text-muted">
                Select a listing on the list or the map to see details and send a swap request.
              </p>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}
