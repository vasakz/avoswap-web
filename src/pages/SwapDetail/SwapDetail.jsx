import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import AvocadoIcon from '../../components/common/AvocadoIcon'
import {
  getSwap,
  respondToSwap,
  cancelSwap,
  getSwapErrorMessage,
} from '../../services/swapService'
import { getListing } from '../../services/listingService'
import { getRipenessLabel, isRipe } from '../../constants/ripeness'
import { getSpotLabel, getTimeLabel } from '../../constants/meetup'
import { formatQuantity } from '../../utils/format'

const statusLabels = {
  pending: 'Waiting for a reply',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  completed: 'Completed',
}

const statusStyles = {
  pending: 'bg-white text-ink',
  accepted: 'bg-primary text-white',
  declined: 'bg-white text-muted',
  cancelled: 'bg-white text-muted',
  completed: 'bg-primary text-white',
}

function AvocadoPanel({ heading, ripeness, quantity, listing }) {
  return (
    <Card className="space-y-4 p-6">
      <h2 className="text-lg font-bold text-ink">{heading}</h2>
      <div className="flex h-56 items-center justify-center overflow-hidden rounded-3xl bg-canvas">
        {listing?.photo ? (
          <img
            src={listing.photo}
            alt={`Photo of ${heading}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <AvocadoIcon variant={isRipe(ripeness) ? 'ripe' : 'unripe'} width={64} />
        )}
      </div>
      <div>
        <p className="font-semibold text-ink">
          {getRipenessLabel(ripeness)} · {formatQuantity(quantity)}
        </p>
        {listing?.neighborhood && <p className="text-muted">{listing.neighborhood}</p>}
      </div>
    </Card>
  )
}

export default function SwapDetail() {
  const { swapId } = useParams()
  const user = useSelector((state) => state.auth.user)
  const [swap, setSwap] = useState(null)
  const [listings, setListings] = useState({ offered: null, requested: null })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await getSwap(swapId)
      if (!data) {
        setSwap(null)
        return
      }
      const [offered, requested] = await Promise.all([
        getListing(data.offeredListingId).catch(() => null),
        getListing(data.requestedListingId).catch(() => null),
      ])
      setSwap(data)
      setListings({ offered, requested })
    } catch (err) {
      console.error(err)
      setSwap(null)
    } finally {
      setLoading(false)
    }
  }, [swapId])

  useEffect(() => {
    load()
  }, [load])

  async function runAction(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      await load()
    } catch (err) {
      console.error(err)
      setError(getSwapErrorMessage(err, 'Could not update this request. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <p className="px-8 py-10 text-muted">Loading…</p>
  }

  if (!swap) {
    return (
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-4xl font-bold text-primary">Swap request</h1>
        <p className="mt-2 text-muted">This request isn’t available.</p>
        <Link to="/my-swaps" className="mt-6 inline-block font-semibold text-primary">
          Back to My swaps
        </Link>
      </div>
    )
  }

  const incoming = swap.toUid === user.uid
  const otherName = incoming ? swap.fromName : swap.toName

  const theirs = incoming
    ? {
        ripeness: swap.offeredRipeness,
        quantity: swap.offeredQuantity,
        listing: listings.offered,
      }
    : {
        ripeness: swap.requestedRipeness,
        quantity: swap.requestedQuantity,
        listing: listings.requested,
      }
  const yours = incoming
    ? {
        ripeness: swap.requestedRipeness,
        quantity: swap.requestedQuantity,
        listing: listings.requested,
      }
    : {
        ripeness: swap.offeredRipeness,
        quantity: swap.offeredQuantity,
        listing: listings.offered,
      }

  const note = isRipe(theirs.ripeness)
    ? `${otherName}’s is ready now; yours will be ready in about 3–4 days.`
    : `${otherName}’s will be ready in about 3–4 days; yours is ready now.`

  const myRating = incoming ? swap.toRating : swap.fromRating

  return (
    <div className="mx-auto max-w-4xl px-8 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">
            {incoming ? `${otherName} wants to swap` : `Your request to ${otherName}`}
          </h1>
          <p className="mt-2 text-muted">Review both avocados before you decide.</p>
        </div>
        <span
          className={`rounded-full px-4 py-1.5 text-sm font-semibold ${statusStyles[swap.status]}`}
        >
          {statusLabels[swap.status] ?? swap.status}
        </span>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <AvocadoPanel
          heading={`${otherName}’s avocado`}
          ripeness={theirs.ripeness}
          quantity={theirs.quantity}
          listing={theirs.listing}
        />
        <AvocadoPanel
          heading="Your avocado"
          ripeness={yours.ripeness}
          quantity={yours.quantity}
          listing={yours.listing}
        />
      </div>

      {(swap.status === 'pending' || swap.status === 'accepted') && (
        <p className="mt-6 pl-2 text-muted">{note}</p>
      )}

      {error && (
        <p role="alert" className="mt-4 pl-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {swap.status === 'pending' && incoming && (
          <>
            <Button onClick={() => runAction(() => respondToSwap(swap, true))} disabled={busy}>
              Accept
            </Button>
            <Button
              variant="secondary"
              onClick={() => runAction(() => respondToSwap(swap, false))}
              disabled={busy}
            >
              Decline
            </Button>
          </>
        )}

        {swap.status === 'pending' && !incoming && (
          <Button
            variant="secondary"
            onClick={() => runAction(() => cancelSwap(swap))}
            disabled={busy}
          >
            Cancel request
          </Button>
        )}

        {swap.status === 'accepted' && (
          <Link
            to={`/meetup/${swap.id}`}
            className="inline-flex min-h-14 items-center rounded-full bg-primary px-10 text-lg font-semibold text-white transition hover:bg-primary/90"
          >
            {swap.meetingSpot ? 'View meet-up' : 'Plan meet-up'}
          </Link>
        )}

        {swap.status === 'completed' &&
          (myRating ? (
            <p className="font-semibold text-primary">
              You rated this avocado {myRating} of 5.
            </p>
          ) : (
            <Link
              to={`/rate/${swap.id}`}
              className="inline-flex min-h-14 items-center rounded-full bg-primary px-10 text-lg font-semibold text-white transition hover:bg-primary/90"
            >
              Rate avocado
            </Link>
          ))}

        <Link to="/my-swaps" className="font-semibold text-primary">
          Back to My swaps
        </Link>
      </div>

      {swap.status === 'accepted' && swap.meetingSpot && (
        <Card className="mt-8">
          <p className="font-semibold text-primary">
            Meet-up: {getSpotLabel(swap.meetingSpot)} · {getTimeLabel(swap.meetingTime)}
          </p>
        </Card>
      )}
    </div>
  )
}