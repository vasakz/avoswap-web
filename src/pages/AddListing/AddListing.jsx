import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import Card from '../../components/ui/Card'
import ListRow from '../../components/ui/ListRow'
import { ripenessOptions, getRipenessLabel } from '../../constants/ripeness'
import { getUserProfile } from '../../services/userService'
import { createListing } from '../../services/listingService'

export default function AddListing() {
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const [neighborhood, setNeighborhood] = useState('')
  const [ripeness, setRipeness] = useState('very-ripe')
  const [quantity, setQuantity] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await getUserProfile(user.uid)
        if (profile) setNeighborhood(profile.neighborhood)
      } catch (err) {
        console.error(err)
      }
    }
    loadProfile()
  }, [user.uid])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await createListing({
        ownerId: user.uid,
        ownerName: user.name,
        ripeness,
        quantity,
        neighborhood,
      })
      navigate('/nearby')
    } catch (err) {
      console.error(err)
      setError('Could not publish your listing. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const quantityText = `${quantity} ${quantity === 1 ? 'avocado' : 'avocados'}`

  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-8 py-10 lg:grid-cols-2">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">Add listing</h1>
          <p className="mt-2 text-muted">Offer your ripe avocado for a swap.</p>
        </div>

        <fieldset>
          <legend className="pl-2 text-sm text-muted">Ripeness</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ripenessOptions.map((option) => (
              <Chip
                key={option.value}
                selected={ripeness === option.value}
                onClick={() => setRipeness(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between px-2">
          <span id="quantity-label" className="text-muted">
            Quantity
          </span>
          <div role="group" aria-labelledby="quantity-label" className="flex items-center gap-5">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-xl text-primary"
            >
              −
            </button>
            <span aria-live="polite" className="w-6 text-center text-xl font-bold">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-xl text-primary"
            >
              +
            </button>
          </div>
        </div>

        {error && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <Button type="submit" disabled={loading} className="self-start">
          {loading ? 'Publishing…' : 'Publish listing'}
        </Button>
      </form>

      <aside>
        <Card className="space-y-5 p-8">
          <h2 className="font-display text-2xl font-bold text-primary">Preview</h2>
          <ListRow
            title={`You · ${neighborhood || '…'}`}
            subtitle={`${getRipenessLabel(ripeness)} · ${quantityText}`}
            className="bg-canvas"
          />
          <div>
            <p className="font-semibold text-ink">Who will see this?</p>
            <p className="text-muted">Neighbors nearby who are looking for a swap.</p>
          </div>
        </Card>
      </aside>
    </div>
  )
}