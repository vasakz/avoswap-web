import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import ListRow from '../../components/ui/ListRow'
import Chat from './Chat'
import { getSwap, setMeetup, completeSwap } from '../../services/swapService'
import { meetingSpots, meetingTimes, getSpotLabel, getTimeLabel } from '../../constants/meetup'

export default function Meetup() {
  const { swapId } = useParams()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const [swap, setSwap] = useState(null)
  const [spot, setSpot] = useState('')
  const [time, setTime] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [completing, setCompleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadSwap() {
      try {
        const data = await getSwap(swapId)
        setSwap(data)
        if (data?.meetingSpot) {
          setSpot(data.meetingSpot)
          setTime(data.meetingTime)
          setSaved(true)
        }
      } catch (err) {
        console.error(err)
        setSwap(null)
      } finally {
        setLoading(false)
      }
    }
    loadSwap()
  }, [swapId])

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await setMeetup(swap, { spot, time, uid: user.uid })
      setSaved(true)
    } catch (err) {
      console.error(err)
      setError('Could not save the meet-up. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleComplete() {
    setCompleting(true)
    setError('')
    try {
      await completeSwap(swap, user.uid)
      navigate(`/rate/${swapId}`)
    } catch (err) {
      console.error(err)
      setError('Could not complete the swap. Please try again.')
      setCompleting(false)
    }
  }

  if (loading) {
    return <p className="px-8 py-10 text-muted">Loading…</p>
  }

  if (swap?.status === 'completed') {
    return (
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-4xl font-bold text-primary">Swap completed</h1>
        <p className="mt-2 text-muted">This swap is done. Tell us how the avocado turned out.</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            to={`/rate/${swapId}`}
            className="inline-flex min-h-14 items-center rounded-full bg-primary px-10 text-lg font-semibold text-white transition hover:bg-primary/90"
          >
            Rate avocado
          </Link>
          <Link to="/my-swaps" className="font-semibold text-primary">
            Back to My swaps
          </Link>
        </div>
      </div>
    )
  }

  if (!swap || swap.status !== 'accepted') {
    return (
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-4xl font-bold text-primary">Meet-up</h1>
        <p className="mt-2 text-muted">This swap isn’t available or hasn’t been accepted yet.</p>
        <Link to="/my-swaps" className="mt-6 inline-block font-semibold text-primary">
          Back to My swaps
        </Link>
      </div>
    )
  }

  const otherName = swap.fromUid === user.uid ? swap.toName : swap.fromName

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">Swap accepted</h1>
      <p className="mt-2 text-muted">Pick a safe public spot with {otherName}.</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <section aria-labelledby="spots-heading" className="space-y-3">
            <h2 id="spots-heading" className="pl-2 text-sm text-muted">
              Safe meeting spots
            </h2>
            {meetingSpots.map((item) => (
              <ListRow
                key={item.value}
                title={item.label}
                subtitle={item.description}
                selected={spot === item.value}
                onClick={() => {
                  setSpot(item.value)
                  setSaved(false)
                }}
              />
            ))}
          </section>

          <section aria-labelledby="time-heading" className="mt-8 space-y-3">
            <h2 id="time-heading" className="pl-2 text-sm text-muted">
              Time
            </h2>
            <div role="group" aria-labelledby="time-heading" className="flex flex-wrap gap-2">
              {meetingTimes.map((item) => (
                <Chip
                  key={item.value}
                  selected={time === item.value}
                  onClick={() => {
                    setTime(item.value)
                    setSaved(false)
                  }}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
          </section>

          <p className="mt-8 pl-2 text-sm text-muted">
            Meet in a public place, ideally in daylight. Never share your home address.
          </p>

          {error && (
            <p role="alert" className="mt-4 pl-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {saved && (
            <Card className="mt-6">
              <p role="status" className="font-semibold text-primary">
                Meet-up set: {getSpotLabel(spot)} · {getTimeLabel(time)}
              </p>
              <p className="text-muted">{otherName} can see this under My swaps.</p>
            </Card>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button onClick={handleSave} disabled={!spot || !time || saving || saved}>
              {saving ? 'Saving…' : saved ? 'Saved' : 'Save meet-up'}
            </Button>
            <Link to="/my-swaps" className="font-semibold text-primary">
              Back to My swaps
            </Link>
          </div>

          <Card className="mt-10 space-y-3">
            <h2 className="font-display text-2xl font-bold text-primary">Done swapping?</h2>
            <p className="text-muted">
              Mark the swap as completed once you’ve exchanged avocados. Then you can rate the one
              you got.
            </p>
            <Button variant="secondary" onClick={handleComplete} disabled={completing}>
              {completing ? 'Completing…' : 'Swap completed'}
            </Button>
          </Card>
        </div>

        <aside>
          <Chat swapId={swapId} user={user} otherName={otherName} />
        </aside>
      </div>
    </div>
  )
}