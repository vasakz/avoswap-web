import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import AvocadoTray from '../../components/common/AvocadoTray'
import Tabs from '../../components/ui/Tabs'
import MyListings from './MyListings'
import {
  getMySwaps,
  respondToSwap,
  cancelSwap,
  getSwapErrorMessage,
} from '../../services/swapService'
import { markListingMatched } from '../../services/listingService'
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

function describe(ripeness, quantity) {
  return `${getRipenessLabel(ripeness)} · ${formatQuantity(quantity)}`
}

function givenRipeness(swap, uid) {
  return swap.fromUid === uid ? swap.offeredRipeness : swap.requestedRipeness
}

// Listings already marked in this browser session, so opening My swaps again
// does not repeat the same writes.
const syncedListingIds = new Set()

async function syncMyMatchedListings(list, uid) {
  const mine = list.filter(
    (swap) =>
      (swap.status === 'accepted' || swap.status === 'completed') &&
      swap.fromUid === uid &&
      !syncedListingIds.has(swap.offeredListingId),
  )
  await Promise.all(
    mine.map((swap) => {
      syncedListingIds.add(swap.offeredListingId)
      return markListingMatched(swap.offeredListingId).catch(() => {
        syncedListingIds.delete(swap.offeredListingId)
      })
    }),
  )
}

function SwapRow({ swap, uid, busy, open, first, onToggle, onAccept, onDecline, onCancel }) {
  const incoming = swap.toUid === uid
  const otherName = incoming ? swap.fromName : swap.toName
  const theyGiveRipeness = incoming ? swap.offeredRipeness : swap.requestedRipeness
  const youGiveRipeness = incoming ? swap.requestedRipeness : swap.offeredRipeness
  const theyGive = describe(theyGiveRipeness, incoming ? swap.offeredQuantity : swap.requestedQuantity)
  const youGive = describe(youGiveRipeness, incoming ? swap.requestedQuantity : swap.offeredQuantity)
  const myRating = incoming ? swap.toRating : swap.fromRating
  const needsReply = swap.status === 'pending' && incoming
  const statusText = needsReply ? 'Needs your reply' : (statusLabels[swap.status] ?? swap.status)
  const statusClass = needsReply ? 'bg-accent text-white' : statusStyles[swap.status]
  const detailsId = `swap-details-${swap.id}`

  return (
    <div className={first ? '' : 'border-t border-primary/15'}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-white/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/50 font-semibold text-primary"
          aria-hidden="true"
        >
          {otherName?.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-ink">
            {incoming ? otherName : `To ${otherName}`}
          </span>
          <span className="block truncate text-sm text-muted">
            They give {getRipenessLabel(theyGiveRipeness)} · You give{' '}
            {getRipenessLabel(youGiveRipeness)}
          </span>
        </span>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusClass}`}
        >
          {statusText}
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <div id={detailsId} hidden={!open} className="space-y-4 px-5 pb-5 sm:pl-[76px]">
        <div>
          <p className="text-muted">They give: {theyGive}</p>
          <p className="text-muted">You give: {youGive}</p>
        </div>

        <Link
          to={`/swaps/${swap.id}`}
          className="inline-block font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View details and photos ›
        </Link>

        {needsReply && (
          <div className="flex flex-wrap gap-3">
            <Button size="md" onClick={onAccept} disabled={busy}>
              Accept
            </Button>
            <Button size="md" variant="light" onClick={onDecline} disabled={busy}>
              Decline
            </Button>
          </div>
        )}

        {swap.status === 'pending' && !incoming && (
          <Button size="md" variant="light" onClick={onCancel} disabled={busy}>
            Cancel request
          </Button>
        )}

        {swap.status === 'accepted' && (
          <div className="space-y-3">
            {swap.meetingSpot ? (
              <p className="font-semibold text-primary">
                Meet-up: {getSpotLabel(swap.meetingSpot)} · {getTimeLabel(swap.meetingTime)}
              </p>
            ) : (
              <p className="text-muted">No meeting point yet.</p>
            )}
            <Link
              to={`/meetup/${swap.id}`}
              className="inline-flex min-h-12 items-center rounded-full bg-primary px-8 font-semibold text-white transition hover:bg-primary/90"
            >
              {swap.meetingSpot ? 'View meet-up' : 'Plan meet-up'}
            </Link>
          </div>
        )}

        {swap.status === 'completed' && (
          <div className="space-y-3">
            <p className="font-semibold text-primary">Swap completed.</p>
            {myRating ? (
              <p className="text-muted">You rated this avocado {myRating} of 5.</p>
            ) : (
              <Link
                to={`/rate/${swap.id}`}
                className="inline-flex min-h-12 items-center rounded-full bg-primary px-8 font-semibold text-white transition hover:bg-primary/90"
              >
                Rate avocado
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const TABS = [
  { id: 'incoming', label: 'Requests for you' },
  { id: 'outgoing', label: 'Your requests' },
  { id: 'listings', label: 'Your listings' },
]

export default function MySwaps() {
  const user = useSelector((state) => state.auth.user)
  const [swaps, setSwaps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const activeTab = TABS.some((tab) => tab.id === requested) ? requested : 'incoming'

  function changeTab(id) {
    setSearchParams(id === 'incoming' ? {} : { tab: id }, { replace: true })
  }

  const load = useCallback(async () => {
    try {
      const list = await getMySwaps(user.uid)
      setSwaps(list)
      setError('')
      syncMyMatchedListings(list, user.uid)
    } catch (err) {
      console.error(err)
      setError('Could not load your swaps. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [user.uid])

  useEffect(() => {
    load()
  }, [load])

  async function runAction(swap, action) {
    setBusyId(swap.id)
    setActionError('')
    try {
      await action()
      await load()
    } catch (err) {
      console.error(err)
      setActionError(getSwapErrorMessage(err, 'Could not update this request. Please try again.'))
      load()
    } finally {
      setBusyId(null)
    }
  }

  const incoming = swaps.filter((swap) => swap.toUid === user.uid)
  const outgoing = swaps.filter((swap) => swap.fromUid === user.uid)

  const waitingForYou = incoming.filter((swap) => swap.status === 'pending').length

  const completed = swaps.filter((swap) => swap.status === 'completed')
  const saved = completed.filter((swap) => isRipe(givenRipeness(swap, user.uid))).length
  const shared = completed.length - saved

  function renderList(list, emptyText) {
    if (list.length === 0) return <p className="text-muted">{emptyText}</p>
    return (
      <div className="overflow-hidden rounded-3xl bg-surface">
        {list.map((swap, index) => (
          <SwapRow
            key={swap.id}
            swap={swap}
            uid={user.uid}
            busy={busyId === swap.id}
            open={openId === swap.id}
            first={index === 0}
            onToggle={() => setOpenId(openId === swap.id ? null : swap.id)}
            onAccept={() => runAction(swap, () => respondToSwap(swap, true))}
            onDecline={() => runAction(swap, () => respondToSwap(swap, false))}
            onCancel={() => runAction(swap, () => cancelSwap(swap))}
          />
        ))}
      </div>
    )
  }

  const showSwapTabs = activeTab !== 'listings'

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">My swaps</h1>
      <p className="mt-2 text-muted">Your requests and your listings in one place.</p>

      <div className="mt-6">
        <Tabs
          tabs={TABS}
          active={activeTab}
          onChange={changeTab}
          label="My swaps"
          idPrefix="swaps"
          badges={{ incoming: waitingForYou }}
        />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div
          role="tabpanel"
          id={`swaps-panel-${activeTab}`}
          aria-labelledby={`swaps-tab-${activeTab}`}
          className="space-y-4"
        >
          {showSwapTabs && loading && <p className="text-muted">Loading swaps…</p>}

          {showSwapTabs && error && (
            <p role="alert" className="text-red-700">
              {error}
            </p>
          )}

          {actionError && (
            <p role="alert" className="text-red-700">
              {actionError}
            </p>
          )}

          {showSwapTabs && !loading && !error && activeTab === 'incoming' &&
            renderList(incoming, 'No requests yet.')}

          {showSwapTabs && !loading && !error && activeTab === 'outgoing' &&
            renderList(outgoing, 'You haven’t sent any requests yet.')}

          {activeTab === 'listings' && <MyListings user={user} onRemoved={load} />}
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <AvocadoTray saved={saved} shared={shared} />
        </aside>
      </div>
    </div>
  )
}
