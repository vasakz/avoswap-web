import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import AvocadoTray from '../../components/common/AvocadoTray'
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

function SwapCard({ swap, uid, busy, onAccept, onDecline, onCancel }) {
  const incoming = swap.toUid === uid
  const otherName = incoming ? swap.fromName : swap.toName
  const theyGive = incoming
    ? describe(swap.offeredRipeness, swap.offeredQuantity)
    : describe(swap.requestedRipeness, swap.requestedQuantity)
  const youGive = incoming
    ? describe(swap.requestedRipeness, swap.requestedQuantity)
    : describe(swap.offeredRipeness, swap.offeredQuantity)
  const myRating = incoming ? swap.toRating : swap.fromRating

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-ink">
            {incoming ? `${otherName} wants to swap` : `Request to ${otherName}`}
          </h3>
          <p className="text-muted">They give: {theyGive}</p>
          <p className="text-muted">You give: {youGive}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${statusStyles[swap.status]}`}
        >
          {statusLabels[swap.status] ?? swap.status}
        </span>
      </div>

      <Link
        to={`/swaps/${swap.id}`}
        className="inline-block font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        View details and photos ›
      </Link>

      {swap.status === 'pending' && incoming && (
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
    </Card>
  )
}

const TABS = [
  { id: 'incoming', label: 'Requests for you' },
  { id: 'outgoing', label: 'Your requests' },
  { id: 'listings', label: 'Your listings' },
]

function TabBar({ active, onChange, badges }) {
  function handleKeyDown(event, index) {
    let next = null
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = TABS.length - 1
    if (next === null) return
    event.preventDefault()
    onChange(TABS[next].id)
    document.getElementById(`tab-${TABS[next].id}`)?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label="My swaps"
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface p-1"
    >
      {TABS.map((tab, index) => {
        const selected = tab.id === active
        const badge = badges[tab.id] ?? 0
        return (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              selected ? 'bg-primary font-semibold text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {tab.label}
            {badge > 0 && (
              <span
                className={`min-w-6 rounded-full px-2 py-0.5 text-xs font-bold ${
                  selected ? 'bg-white text-primary' : 'bg-accent text-primary'
                }`}
              >
                {badge}
                <span className="sr-only"> waiting for your reply</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default function MySwaps() {
  const user = useSelector((state) => state.auth.user)
  const [swaps, setSwaps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState(null)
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
    return list.map((swap) => (
      <SwapCard
        key={swap.id}
        swap={swap}
        uid={user.uid}
        busy={busyId === swap.id}
        onAccept={() => runAction(swap, () => respondToSwap(swap, true))}
        onDecline={() => runAction(swap, () => respondToSwap(swap, false))}
        onCancel={() => runAction(swap, () => cancelSwap(swap))}
      />
    ))
  }

  const showSwapTabs = activeTab !== 'listings'

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">My swaps</h1>
      <p className="mt-2 text-muted">Your requests and your listings in one place.</p>

      <div className="mt-6">
        <TabBar active={activeTab} onChange={changeTab} badges={{ incoming: waitingForYou }} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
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
