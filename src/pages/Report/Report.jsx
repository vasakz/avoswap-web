import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ImagePlus } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Select from '../../components/ui/Select'
import { reportReasons } from '../../constants/reports'
import { getMySwaps } from '../../services/swapService'
import { createReport } from '../../services/reportService'
import { resizeImageToDataUrl } from '../../utils/image'

const NO_SWAP = 'none'

const statusText = {
  pending: 'Waiting for a reply',
  accepted: 'Accepted',
  declined: 'Declined',
  cancelled: 'Cancelled',
  completed: 'Completed',
}

function swapLabel(swap, uid) {
  const otherName = swap.fromUid === uid ? swap.toName : swap.fromName
  const ms = swap.createdAt?.toMillis?.()
  const date = ms
    ? new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    : ''
  return `${otherName}${date ? ` · ${date}` : ''} · ${statusText[swap.status] ?? swap.status}`
}

export default function Report() {
  const user = useSelector((state) => state.auth.user)
  const [searchParams] = useSearchParams()
  const swapParam = searchParams.get('swap')

  const [swaps, setSwaps] = useState([])
  const [swapId, setSwapId] = useState(NO_SWAP)
  const [reason, setReason] = useState('')
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')

  useEffect(() => {
    async function loadSwaps() {
      try {
        const list = await getMySwaps(user.uid)
        setSwaps(list)
        if (swapParam && list.some((swap) => swap.id === swapParam)) {
          setSwapId(swapParam)
        }
      } catch (err) {
        console.error(err)
      }
    }
    loadSwaps()
  }, [user.uid, swapParam])

  async function handlePhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhotoError('')
    try {
      setPhoto(await resizeImageToDataUrl(file))
    } catch (err) {
      console.error(err)
      setPhotoError('Could not read this image. Please choose another photo.')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const next = {}
    if (!reason) next.reason = 'Please choose what happened'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setStatus('sending')
    try {
      await createReport({
        reporter: { uid: user.uid, name: user.name },
        swap: swaps.find((swap) => swap.id === swapId) ?? null,
        reason,
        note: note.trim(),
        photo: photo || null,
      })
      setStatus('sent')
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="mx-auto max-w-2xl px-8 py-10">
        <h1 className="font-display text-4xl font-bold text-primary">Report sent</h1>
        <Card className="mt-8 space-y-3 p-8">
          <p role="status" className="text-xl font-bold text-ink">
            Thank you for letting us know.
          </p>
          <p className="text-muted">
            Your report was saved and will be reviewed. The other person is not notified.
          </p>
          <p className="text-muted">
            If you are in danger, contact local emergency services (112 in Türkiye) first.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/my-swaps"
              className="inline-flex min-h-12 items-center rounded-full bg-primary px-8 font-semibold text-white transition hover:bg-primary/90"
            >
              Back to My swaps
            </Link>
            <Link to="/home" className="font-semibold text-primary">
              Go to Home
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  const swapOptions = [
    { value: NO_SWAP, label: 'Not about a specific swap' },
    ...swaps.map((swap) => ({ value: swap.id, label: swapLabel(swap, user.uid) })),
  ]

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-8 py-10 lg:grid-cols-[minmax(0,560px)_1fr]">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">Report a problem</h1>
          <p className="mt-2 text-muted">Tell us what went wrong with your swap.</p>
        </div>

        <Select
          label="Which swap is this about?"
          value={swapId}
          onChange={(e) => setSwapId(e.target.value)}
          options={swapOptions}
        />

        <fieldset className="space-y-3">
          <legend className="pl-2 text-sm text-muted">What happened?</legend>
          {reportReasons.map((option) => (
            <label key={option.value} className="block cursor-pointer">
              <input
                type="radio"
                name="reason"
                value={option.value}
                checked={reason === option.value}
                onChange={() => setReason(option.value)}
                className="peer sr-only"
              />
              <span className="flex items-center justify-between gap-4 rounded-3xl bg-surface px-6 py-4 transition hover:bg-surface/70 peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                <span className="font-semibold text-ink">{option.label}</span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                    reason === option.value ? 'border-primary bg-primary' : 'border-accent'
                  }`}
                >
                  {reason === option.value && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
              </span>
            </label>
          ))}
          {errors.reason && (
            <p role="alert" className="pl-2 text-sm text-red-700">
              {errors.reason}
            </p>
          )}
        </fieldset>

        <div className="flex flex-col gap-2">
          <label htmlFor="report-note" className="pl-2 text-sm text-muted">
            Details (optional)
          </label>
          <textarea
            id="report-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Tell us more about what happened"
            className="w-full resize-none rounded-3xl bg-surface px-6 py-4 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent"
          />
        </div>

        <div>
          <label
            htmlFor="report-photo"
            className="flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-3xl border border-dashed border-accent bg-surface text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
          >
            {photo ? (
              <img
                src={photo}
                alt="Attached to your report"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex items-center gap-2">
                <ImagePlus size={22} aria-hidden="true" />
                Add a photo (optional)
              </span>
            )}
            <input
              id="report-photo"
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              className="sr-only"
            />
          </label>
          {photo && (
            <button
              type="button"
              onClick={() => setPhoto('')}
              className="mt-2 pl-2 text-sm font-semibold text-primary"
            >
              Remove photo
            </button>
          )}
          {photoError && (
            <p role="alert" className="mt-1 pl-2 text-sm text-red-700">
              {photoError}
            </p>
          )}
        </div>

        {status === 'error' && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            Could not send your report. Please try again.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={status === 'sending'} className="px-12">
            {status === 'sending' ? 'Sending…' : 'Send report'}
          </Button>
          <Link to="/my-swaps" className="font-semibold text-primary">
            Cancel
          </Link>
        </div>
      </form>

      <aside className="self-start">
        <Card className="space-y-5 p-8">
          <h2 className="font-display text-2xl font-bold text-primary">What happens next</h2>
          <div>
            <p className="font-semibold text-ink">We review every report.</p>
            <p className="text-muted">Your report and photo are saved for review.</p>
          </div>
          <div>
            <p className="font-semibold text-ink">It stays private.</p>
            <p className="text-muted">The other person is not told who reported them.</p>
          </div>
          <div>
            <p className="font-semibold text-ink">Urgent safety issue?</p>
            <p className="text-muted">
              Contact local emergency services (112 in Türkiye) first.
            </p>
          </div>
        </Card>
      </aside>
    </div>
  )
}