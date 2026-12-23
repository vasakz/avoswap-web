import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import AvocadoRating from '../../components/common/AvocadoRating'
import { getSwap, rateSwap } from '../../services/swapService'

const ratingLabels = {
  1: 'Not good',
  2: 'Okay',
  3: 'Good',
  4: 'Nicely ripe',
  5: 'Perfect',
}

const feedbackOptions = [
  { value: 'as-described', label: 'As described' },
  { value: 'still-firm', label: 'Still firm' },
  { value: 'too-soft', label: 'Too soft' },
]

export default function Rate() {
  const { swapId } = useParams()
  const user = useSelector((state) => state.auth.user)
  const [swap, setSwap] = useState(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [feedback, setFeedback] = useState('as-described')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadSwap() {
      try {
        setSwap(await getSwap(swapId))
      } catch (err) {
        console.error(err)
        setSwap(null)
      } finally {
        setLoading(false)
      }
    }
    loadSwap()
  }, [swapId])

  if (loading) {
    return <p className="px-8 py-10 text-muted">Loading…</p>
  }

  const isParty = swap && (swap.fromUid === user.uid || swap.toUid === user.uid)

  if (!isParty || swap.status !== 'completed') {
    return (
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-4xl font-bold text-primary">Rate your avocado</h1>
        <p className="mt-2 text-muted">You can rate an avocado once the swap is completed.</p>
        <Link to="/my-swaps" className="mt-6 inline-block font-semibold text-primary">
          Back to My swaps
        </Link>
      </div>
    )
  }

  const role = swap.fromUid === user.uid ? 'from' : 'to'
  const otherName = role === 'from' ? swap.toName : swap.fromName
  const savedRating = swap[`${role}Rating`]

  async function handleSubmit() {
    setSaving(true)
    setError('')
    try {
      await rateSwap(swapId, { role, rating, feedback })
      setSwap({ ...swap, [`${role}Rating`]: rating, [`${role}Feedback`]: feedback })
    } catch (err) {
      console.error(err)
      setError('Could not save your rating. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-8 py-10">
      <h1 className="font-display text-4xl font-bold text-primary">Rate your avocado</h1>
      <p className="mt-2 text-muted">How was {otherName}’s avocado?</p>

      {savedRating ? (
        <Card className="mt-8 flex flex-col items-center gap-4 p-8">
          <AvocadoRating value={savedRating} readOnly />
          <p className="text-xl font-bold text-ink">Thanks for rating!</p>
          <p className="text-muted">
            You gave {savedRating} of 5 · {ratingLabels[savedRating]}
          </p>
          <Link to="/my-swaps" className="font-semibold text-primary">
            Back to My swaps
          </Link>
        </Card>
      ) : (
        <>
          <Card className="mt-8 flex flex-col items-center gap-4 p-8">
            <AvocadoRating value={rating} onChange={setRating} />
            <p aria-live="polite" className="text-xl font-bold text-ink">
              {rating ? ratingLabels[rating] : 'Tap an avocado to rate'}
              {rating ? <span className="font-normal text-muted"> · {rating} of 5</span> : null}
            </p>
          </Card>

          <div className="mt-8 space-y-2">
            <p id="feedback-label" className="pl-2 text-sm text-muted">
              What was it like?
            </p>
            <div role="group" aria-labelledby="feedback-label" className="flex flex-wrap gap-2">
              {feedbackOptions.map((option) => (
                <Chip
                  key={option.value}
                  selected={feedback === option.value}
                  onClick={() => setFeedback(option.value)}
                >
                  {option.label}
                </Chip>
              ))}
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 pl-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button onClick={handleSubmit} disabled={!rating || saving}>
              {saving ? 'Saving…' : 'Submit rating'}
            </Button>
            <Link to="/my-swaps" className="font-semibold text-primary">
              Skip
            </Link>
          </div>

          <p className="mt-8 text-muted">
            Something wrong?{' '}
            <Link to={`/report?swap=${swapId}`} className="font-semibold text-red-700">
              Report a problem
            </Link>
          </p>
        </>
      )}
    </div>
  )
}