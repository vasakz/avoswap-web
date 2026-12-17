import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import ListRow from '../../components/ui/ListRow'
import { getOpenListings, getMyOpenListings } from '../../services/listingService'
import { getRipenessLabel, isRipe } from '../../constants/ripeness'
import { formatQuantity } from '../../utils/format'
import SwapRequestPanel from './SwapRequestPanel'

const haveOptions = [
  { value: 'ripe', label: 'I have a ripe one' },
  { value: 'unripe', label: 'I have an unripe one' },
]

export default function Nearby() {
  const user = useSelector((state) => state.auth.user)
  const [listings, setListings] = useState([])
  const [myListings, setMyListings] = useState([])
  const [have, setHave] = useState('ripe')
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const [open, mine] = await Promise.all([
          getOpenListings(),
          getMyOpenListings(user.uid),
        ])
        setListings(open)
        setMyListings(mine)
      } catch (err) {
        console.error(err)
        setError('Could not load listings. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [user.uid])

  const matches = listings
    .filter((listing) => listing.ownerId !== user.uid)
    .filter((listing) => (have === 'ripe' ? !isRipe(listing.ripeness) : isRipe(listing.ripeness)))
    .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))

  const selected = matches.find((listing) => listing.id === selectedId) ?? null
  const subtitle = have === 'ripe' ? 'Unripe ones near you' : 'Ripe ones near you'

  return (
    <div className="mx-auto max-w-5xl px-8 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">Nearby avocados</h1>
      <p className="mt-2 text-muted">{subtitle}</p>

      <div role="group" aria-label="Which avocado do you have?" className="mt-6 flex flex-wrap gap-2">
        {haveOptions.map((option) => (
          <Chip
            key={option.value}
            selected={have === option.value}
            onClick={() => setHave(option.value)}
          >
            {option.label}
          </Chip>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-3" aria-live="polite">
          {loading && <p className="text-muted">Loading listings…</p>}

          {error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}

          {!loading && !error && matches.length === 0 && (
            <p className="text-muted">No matching listings yet. Check back soon.</p>
          )}

          {matches.map((listing) => (
            <ListRow
              key={listing.id}
              title={listing.ownerName}
              subtitle={`${getRipenessLabel(listing.ripeness)} · ${formatQuantity(
                listing.quantity,
              )} · ${listing.neighborhood}`}
              selected={selectedId === listing.id}
              onClick={() => setSelectedId(listing.id)}
            />
          ))}
        </div>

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
              <p className="text-muted">Select a listing to see details and send a swap request.</p>
            </Card>
          )}
        </aside>
      </div>
    </div>
  )
}