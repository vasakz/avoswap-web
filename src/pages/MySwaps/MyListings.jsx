import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import EditListing from './EditListing'
import { getMyOpenListings, hasPendingSwaps, removeListing } from '../../services/listingService'
import { getRipenessLabel } from '../../constants/ripeness'
import { formatQuantity } from '../../utils/format'

export default function MyListings({ user, onRemoved }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirmId, setConfirmId] = useState(null)
  const [editId, setEditId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setListings(await getMyOpenListings(user.uid))
      setError('')
    } catch (err) {
      console.error(err)
      setError('Could not load your listings.')
    } finally {
      setLoading(false)
    }
  }, [user.uid])

  useEffect(() => {
    load()
  }, [load])

  async function startEdit(listing) {
    setBusyId(listing.id)
    setError('')
    try {
      if (await hasPendingSwaps(listing, user.uid)) {
        setError('This listing has pending requests. Reply to or cancel them first, then edit it.')
        return
      }
      setConfirmId(null)
      setEditId(listing.id)
    } catch (err) {
      console.error(err)
      setError('Could not open the editor. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleRemove(listing) {
    setBusyId(listing.id)
    setError('')
    try {
      await removeListing(listing, { uid: user.uid, name: user.name })
      setConfirmId(null)
      await load()
      onRemoved?.()
    } catch (err) {
      console.error(err)
      setError('Could not remove this listing. Please try again.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      {loading && <p className="text-muted">Loading listings…</p>}

      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}

      {!loading && listings.length === 0 && (
        <p className="text-muted">
          You have no open listings.{' '}
          <Link to="/add-listing" className="font-semibold text-primary">
            Add listing
          </Link>
        </p>
      )}

      {listings.map((listing) => (
        <div key={listing.id} className="rounded-3xl bg-surface">
          <div className="flex flex-wrap items-center gap-4 px-5 py-4">
            {listing.photo ? (
              <img
                src={listing.photo}
                alt=""
                className="h-12 w-12 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span className="h-12 w-12 shrink-0 rounded-full bg-accent/40" aria-hidden="true" />
            )}

            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">
                {getRipenessLabel(listing.ripeness)} · {formatQuantity(listing.quantity)}
              </p>
              <p className="text-sm text-muted">{listing.neighborhood}</p>
            </div>

            {confirmId === listing.id ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted">Remove this listing?</span>
                <Button
                  size="md"
                  onClick={() => handleRemove(listing)}
                  disabled={busyId === listing.id}
                >
                  {busyId === listing.id ? 'Removing…' : 'Yes, remove'}
                </Button>
                <Button
                  size="md"
                  variant="light"
                  onClick={() => setConfirmId(null)}
                  disabled={busyId === listing.id}
                >
                  Keep
                </Button>
              </div>
            ) : (
              editId !== listing.id && (
                <div className="flex gap-2">
                  <Button
                    size="md"
                    variant="light"
                    onClick={() => startEdit(listing)}
                    disabled={busyId === listing.id}
                  >
                    Edit
                  </Button>
                  <Button size="md" variant="light" onClick={() => setConfirmId(listing.id)}>
                    Remove
                  </Button>
                </div>
              )
            )}
          </div>

          {editId === listing.id && (
            <div className="px-5 pb-5">
              <EditListing
                listing={listing}
                uid={user.uid}
                onSaved={() => {
                  setEditId(null)
                  load()
                }}
                onCancel={() => setEditId(null)}
              />
            </div>
          )}
        </div>
      ))}

      <p className="text-sm text-muted">
        Removing a listing also declines or cancels any pending requests that involve it.
      </p>
    </div>
  )
}
