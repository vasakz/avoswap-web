import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import ListRow from '../../components/ui/ListRow'
import { getRipenessLabel, isRipe } from '../../constants/ripeness'
import { formatQuantity } from '../../utils/format'
import { createSwap, getSwapErrorMessage } from '../../services/swapService'

function describe(listing) {
  return `${getRipenessLabel(listing.ripeness)} · ${formatQuantity(listing.quantity)}`
}

export default function SwapRequestPanel({ target, myListings, user }) {
  const targetIsRipe = isRipe(target.ripeness)
  const compatible = myListings.filter((item) => isRipe(item.ripeness) !== targetIsRipe)

  const [offeredId, setOfferedId] = useState(compatible[0]?.id ?? '')
  const [status, setStatus] = useState('idle')
  const [errorText, setErrorText] = useState('')

  const offered = compatible.find((item) => item.id === offeredId) ?? null

  const note = targetIsRipe
    ? `Yours will be ready in about 3–4 days; ${target.ownerName}’s is ready now.`
    : `${target.ownerName}’s will be ready in about 3–4 days; yours is ready now.`

  async function handleSend() {
    setStatus('sending')
    setErrorText('')
    try {
      await createSwap({
        from: { uid: user.uid, name: user.name },
        to: { uid: target.ownerId, name: target.ownerName },
        offered,
        requested: target,
      })
      setStatus('sent')
    } catch (err) {
      console.error(err)
      setErrorText(getSwapErrorMessage(err, 'Could not send your request. Please try again.'))
      setStatus('error')
    }
  }

  return (
    <Card className="space-y-5 p-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Swap request</h2>
        <p className="text-muted">
          {target.ownerName} · {target.neighborhood}
        </p>
      </div>

      <ListRow
        title="Your avocado"
        subtitle={offered ? describe(offered) : 'Choose one of your listings'}
        className="bg-canvas"
        image={offered?.photo || undefined}
      />
      <ListRow
        title={`${target.ownerName}’s avocado`}
        subtitle={describe(target)}
        className="bg-canvas"
        image={target.photo || undefined}
      />

      {compatible.length === 0 && (
        <p className="text-muted">
          You need {targetIsRipe ? 'an unripe' : 'a ripe'} listing to offer.{' '}
          <Link to="/add-listing" className="font-semibold text-primary">
            Add listing
          </Link>
        </p>
      )}

      {compatible.length > 1 && (
        <div role="group" aria-label="Choose which avocado to offer" className="flex flex-wrap gap-2">
          {compatible.map((item) => (
            <Chip
              key={item.id}
              selected={offeredId === item.id}
              onClick={() => setOfferedId(item.id)}
            >
              {describe(item)}
            </Chip>
          ))}
        </div>
      )}

      {offered && <p className="text-muted">{note}</p>}

      {status === 'error' && (
        <p role="alert" className="text-sm text-red-700">
          {errorText}
        </p>
      )}

      {status === 'sent' && (
        <p role="status" className="font-semibold text-primary">
          Request sent. We’ll show it under My swaps once {target.ownerName} responds.
        </p>
      )}

      <Button
        onClick={handleSend}
        disabled={!offered || status === 'sending' || status === 'sent'}
        className="w-full"
      >
        {status === 'sending' ? 'Sending…' : status === 'sent' ? 'Request sent' : 'Request swap'}
      </Button>
    </Card>
  )
}