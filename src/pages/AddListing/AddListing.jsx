import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { ImagePlus } from 'lucide-react'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import Card from '../../components/ui/Card'
import ListRow from '../../components/ui/ListRow'
import ImageCropper from '../../components/ui/ImageCropper'
import { ripenessOptions, getRipenessLabel } from '../../constants/ripeness'
import { districts } from '../../constants/districts'
import { formatQuantity } from '../../utils/format'
import { getUserProfile } from '../../services/userService'
import { createListing } from '../../services/listingService'

export default function AddListing() {
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const [neighborhood, setNeighborhood] = useState('')
  const [profileLoading, setProfileLoading] = useState(true)
  const [ripeness, setRipeness] = useState('very-ripe')
  const [quantity, setQuantity] = useState(1)
  const [photo, setPhoto] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [pin, setPin] = useState(null)
  const [cropSrc, setCropSrc] = useState('')
  const [cropping, setCropping] = useState(false)
  const cropSrcRef = useRef('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    async function loadProfile() {
      try {
        const profile = await getUserProfile(user.uid)
        if (profile) {
          setNeighborhood(profile.neighborhood)
          if (typeof profile.lat === 'number' && typeof profile.lng === 'number') {
            setPin([profile.lat, profile.lng])
          }
        }
      } catch (err) {
        console.error(err)
      } finally {
        setProfileLoading(false)
      }
    }
    loadProfile()
  }, [user.uid])

  useEffect(() => {
    return () => {
      if (cropSrcRef.current) URL.revokeObjectURL(cropSrcRef.current)
    }
  }, [])

  function replaceCropSource(url) {
    if (cropSrcRef.current) URL.revokeObjectURL(cropSrcRef.current)
    cropSrcRef.current = url
    setCropSrc(url)
  }

  function handlePhoto(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPhotoError('')
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file.')
      return
    }
    replaceCropSource(URL.createObjectURL(file))
    setCropping(true)
  }

  function handleCropApply(dataUrl) {
    setPhoto(dataUrl)
    setCropping(false)
  }

  function handleCropCancel() {
    setCropping(false)
    if (!photo) replaceCropSource('')
  }

  function handleCropError() {
    setCropping(false)
    replaceCropSource('')
    setPhotoError('Could not read this image. Please choose another photo.')
  }

  function handleRemovePhoto() {
    setPhoto('')
    replaceCropSource('')
  }

  const hasValidDistrict = districts.includes(neighborhood)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!hasValidDistrict) return
    setLoading(true)
    try {
      await createListing({
        ownerId: user.uid,
        ownerName: user.name,
        ripeness,
        quantity,
        neighborhood,
        photo: photo || null,
        lat: pin ? pin[0] : null,
        lng: pin ? pin[1] : null,
      })
      navigate('/nearby')
    } catch (err) {
      console.error(err)
      setError('Could not publish your listing. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-8 py-10 lg:grid-cols-[minmax(0,560px)_1fr]">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-4xl font-bold text-primary">Add listing</h1>
          <p className="mt-2 text-muted">Offer your ripe avocado for a swap.</p>
        </div>

        <div>
          <label
            htmlFor="listing-photo"
            className="flex h-52 cursor-pointer items-center justify-center overflow-hidden rounded-3xl border border-dashed border-accent bg-surface text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
          >
            {photo ? (
              <img
                src={photo}
                alt="Preview of your avocado"
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="flex flex-col items-center gap-2">
                <ImagePlus size={28} aria-hidden="true" />
                Add photo
              </span>
            )}
            <input
              id="listing-photo"
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              className="sr-only"
            />
          </label>
          <p className="mt-2 pl-2 text-sm text-muted">
            {photo
              ? 'Select the photo again to choose a different one.'
              : 'A clear photo in daylight helps neighbors judge ripeness. You can crop it yourself.'}
          </p>
          {photo && (
            <div className="mt-3 flex flex-wrap gap-2">
              {cropSrc && (
                <Button variant="secondary" size="md" onClick={() => setCropping(true)}>
                  Crop again
                </Button>
              )}
              <Button variant="secondary" size="md" onClick={handleRemovePhoto}>
                Remove photo
              </Button>
            </div>
          )}
          {photoError && (
            <p role="alert" className="mt-1 pl-2 text-sm text-red-700">
              {photoError}
            </p>
          )}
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

        {hasValidDistrict && (
          <p className="pl-2 text-sm text-muted">
            {pin
              ? 'Your listing appears near the location saved in your profile.'
              : 'Your listing appears at the center of your district.'}{' '}
            <Link to="/profile" className="font-semibold text-primary">
              {pin ? 'Change it in your profile' : 'Add a pin in your profile'}
            </Link>
            .
          </p>
        )}

        {error && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {!profileLoading && !hasValidDistrict && (
          <p role="alert" className="pl-2 text-sm text-red-700">
            Your profile doesn’t have a valid district yet, so neighbors couldn’t find this
            listing.{' '}
            <Link to="/profile" className="font-semibold text-primary">
              Choose your district in your profile
            </Link>
            .
          </p>
        )}

        <Button
          type="submit"
          disabled={loading || profileLoading || !hasValidDistrict}
          className="self-start px-12"
        >
          {loading ? 'Publishing…' : 'Publish listing'}
        </Button>
      </form>

      <aside>
        <Card className="space-y-5 p-8">
          <h2 className="font-display text-2xl font-bold text-primary">Preview</h2>
          <ListRow
            title={`You · ${neighborhood || '…'}`}
            subtitle={`${getRipenessLabel(ripeness)} · ${formatQuantity(quantity)}`}
            image={photo || undefined}
            className="bg-canvas"
          />
          <div>
            <p className="font-semibold text-ink">Who will see this?</p>
            <p className="text-muted">
              Neighbors in nearby districts who are looking for a swap. They see your listing near
              the location saved in your profile, rounded to about 300 m.
            </p>
          </div>
        </Card>
      </aside>

      {cropping && cropSrc && (
        <ImageCropper
          src={cropSrc}
          onApply={handleCropApply}
          onCancel={handleCropCancel}
          onError={handleCropError}
        />
      )}
    </div>
  )
}
