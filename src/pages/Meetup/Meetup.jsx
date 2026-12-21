import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import ListRow from '../../components/ui/ListRow'
import Chat from './Chat'
import { getSwap, setMeetup } from '../../services/swapService'
import { meetingSpots, meetingTimes, getSpotLabel, getTimeLabel } from '../../constants/meetup'

export default function Meetup() {
  const { swapId } = useParams()
  const user = useSelector((state) => state.auth.user)
  const [swap, setSwap] = useState(null)
  const [spot, setSpot] = useState('')
  const [time, setTime] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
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
      await setMeetup(swapId, { spot, time, uid: user.uid })
      setSaved(true)
    } catch (err) {
      console.error(err)
      setError('Could not save the meet-up. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="px-8 py-10 text-muted">Loading…</p>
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
        </div>

        <aside>
          <Chat swapId={swapId} user={user} otherName={otherName} />
        </aside>
      </div>
    </div>
  )
}