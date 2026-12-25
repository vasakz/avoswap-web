import { useEffect, useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import ImageCropper from '../../components/ui/ImageCropper'
import { ripenessOptions } from '../../constants/ripeness'
import { updateListing } from '../../services/listingService'

export default function EditListing({ listing, uid, onSaved, onCancel }) {
  const [ripeness, setRipeness] = useState(listing.ripeness)
  const [quantity, setQuantity] = useState(listing.quantity)
  const [photo, setPhoto] = useState(listing.photo ?? '')
  const [photoError, setPhotoError] = useState('')
  const [cropSrc, setCropSrc] = useState('')
  const [cropping, setCropping] = useState(false)
  const cropSrcRef = useRef('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const inputId = `edit-photo-${listing.id}`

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

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      await updateListing(listing, uid, { ripeness, quantity, photo: photo || null })
      onSaved()
    } catch (err) {
      console.error(err)
      setError(
        err.code === 'has-pending'
          ? 'This listing has pending requests. Reply to or cancel them first, then edit it.'
          : 'Could not save your changes. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 rounded-3xl bg-canvas p-5">
      <div>
        <label
          htmlFor={inputId}
          className="flex h-40 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-accent bg-surface text-muted focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
        >
          {photo ? (
            <img src={photo} alt="Your avocado" className="h-full w-full object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-2">
              <ImagePlus size={26} aria-hidden="true" />
              Add photo
            </span>
          )}
          <input
            id={inputId}
            type="file"
            accept="image/*"
            onChange={handlePhoto}
            className="sr-only"
          />
        </label>
        <p className="mt-2 pl-2 text-sm text-muted">
          {photo ? 'Select the photo again to choose a different one.' : 'No photo yet.'}
        </p>
        {photo && (
          <div className="mt-2 flex flex-wrap gap-2">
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
        <span id={`edit-qty-${listing.id}`} className="text-muted">
          Quantity
        </span>
        <div
          role="group"
          aria-labelledby={`edit-qty-${listing.id}`}
          className="flex items-center gap-5"
        >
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

      <div className="flex flex-wrap gap-3">
        <Button size="md" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
        <Button size="md" variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>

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
