import { useEffect, useRef, useState } from 'react'
import Button from './Button'
import Chip from './Chip'
import { cropImageToDataUrl } from '../../utils/image'

const MIN_PX = 48
const KEY_STEP = 8

const ratios = [
  { id: 'free', label: 'Free', value: null },
  { id: 'square', label: 'Square', value: 1 },
  { id: '4-3', label: '4:3', value: 4 / 3 },
  { id: '3-4', label: '3:4', value: 3 / 4 },
  { id: '16-9', label: '16:9', value: 16 / 9 },
]

const handles = [
  { dir: 'nw', position: 'left-0 top-0 cursor-nwse-resize' },
  { dir: 'n', position: 'left-1/2 top-0 cursor-ns-resize' },
  { dir: 'ne', position: 'left-full top-0 cursor-nesw-resize' },
  { dir: 'e', position: 'left-full top-1/2 cursor-ew-resize' },
  { dir: 'se', position: 'left-full top-full cursor-nwse-resize' },
  { dir: 's', position: 'left-1/2 top-full cursor-ns-resize' },
  { dir: 'sw', position: 'left-0 top-full cursor-nesw-resize' },
  { dir: 'w', position: 'left-0 top-1/2 cursor-ew-resize' },
]

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function moveRect(start, dx, dy, size) {
  return {
    ...start,
    x: clamp(start.x + dx, 0, size.w - start.w),
    y: clamp(start.y + dy, 0, size.h - start.h),
  }
}

function resizeRect(start, dir, dx, dy, size) {
  const next = { ...start }
  if (dir.includes('e')) next.w = clamp(start.w + dx, MIN_PX, size.w - start.x)
  if (dir.includes('s')) next.h = clamp(start.h + dy, MIN_PX, size.h - start.y)
  if (dir.includes('w')) {
    const x = clamp(start.x + dx, 0, start.x + start.w - MIN_PX)
    next.w = start.w + (start.x - x)
    next.x = x
  }
  if (dir.includes('n')) {
    const y = clamp(start.y + dy, 0, start.y + start.h - MIN_PX)
    next.h = start.h + (start.y - y)
    next.y = y
  }
  return next
}

export default function ImageCropper({ src, onApply, onCancel, onError }) {
  const dialogRef = useRef(null)
  const imgRef = useRef(null)
  const drag = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  // The crop area is stored as fractions (0–1) of the image, so it stays correct
  // when the window is resized.
  const [box, setBox] = useState({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 })
  const [ratioId, setRatioId] = useState('free')

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  useEffect(() => {
    const img = imgRef.current
    if (!img) return undefined
    const observer = new ResizeObserver(() => {
      setSize({ w: img.clientWidth, h: img.clientHeight })
    })
    observer.observe(img)
    return () => observer.disconnect()
  }, [])

  function toPx(rect) {
    return {
      x: rect.x * size.w,
      y: rect.y * size.h,
      w: rect.w * size.w,
      h: rect.h * size.h,
    }
  }

  function commit(px) {
    if (!size.w || !size.h) return
    setBox({ x: px.x / size.w, y: px.y / size.h, w: px.w / size.w, h: px.h / size.h })
  }

  function beginDrag(e, mode) {
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { mode, px: e.clientX, py: e.clientY, start: toPx(box) }
  }

  function handleMove(e) {
    const current = drag.current
    if (!current) return
    const dx = e.clientX - current.px
    const dy = e.clientY - current.py
    if (current.mode === 'move') commit(moveRect(current.start, dx, dy, size))
    else commit(resizeRect(current.start, current.mode, dx, dy, size))
    setRatioId('free')
  }

  function endDrag() {
    drag.current = null
  }

  function handleBoxKeyDown(e) {
    const arrows = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const direction = arrows[e.key]
    if (!direction) return
    e.preventDefault()
    const start = toPx(box)
    const dx = direction[0] * KEY_STEP
    const dy = direction[1] * KEY_STEP
    commit(e.shiftKey ? resizeRect(start, 'se', dx, dy, size) : moveRect(start, dx, dy, size))
    setRatioId('free')
  }

  function applyRatio(option) {
    setRatioId(option.id)
    if (!option.value || !size.w || !size.h) return
    let w = size.w * 0.9
    let h = w / option.value
    if (h > size.h * 0.9) {
      h = size.h * 0.9
      w = h * option.value
    }
    commit({ x: (size.w - w) / 2, y: (size.h - h) / 2, w, h })
  }

  function handleApply() {
    const img = imgRef.current
    if (!img) return
    const width = img.naturalWidth
    const height = img.naturalHeight
    onApply(
      cropImageToDataUrl(img, {
        x: box.x * width,
        y: box.y * height,
        w: box.w * width,
        h: box.h * height,
      }),
    )
  }

  function handleDialogKeyDown(e) {
    if (e.key === 'Escape') onCancel()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink/60 p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className="flex w-full max-w-2xl flex-col gap-5 rounded-3xl bg-canvas p-6 outline-none sm:p-8"
      >
        <div>
          <h2 id="crop-title" className="font-display text-2xl font-bold text-primary">
            Crop your photo
          </h2>
          <p className="mt-1 text-sm text-muted">
            Drag the frame to move it and the dots to resize it. With the keyboard, use the arrow
            keys to move and Shift + arrows to resize.
          </p>
        </div>

        <div className="flex justify-center overflow-hidden rounded-2xl bg-ink/80 p-4">
          <div className="relative inline-block touch-none select-none">
            <img
              ref={imgRef}
              src={src}
              alt="Photo to crop"
              draggable={false}
              onError={onError}
              className="block max-h-[50vh] max-w-full"
            />
            <div
              role="group"
              aria-label="Crop area"
              tabIndex={0}
              onPointerDown={(e) => beginDrag(e, 'move')}
              onPointerMove={handleMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={handleBoxKeyDown}
              className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              style={{
                left: `${box.x * 100}%`,
                top: `${box.y * 100}%`,
                width: `${box.w * 100}%`,
                height: `${box.h * 100}%`,
              }}
            >
              {handles.map((handle) => (
                <span
                  key={handle.dir}
                  onPointerDown={(e) => beginDrag(e, handle.dir)}
                  onPointerMove={handleMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  className={`absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-white ${handle.position}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div role="group" aria-label="Crop shape" className="flex flex-wrap gap-2">
          {ratios.map((option) => (
            <Chip
              key={option.id}
              selected={ratioId === option.id}
              onClick={() => applyRatio(option)}
            >
              {option.label}
            </Chip>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleApply}>Use photo</Button>
        </div>
      </div>
    </div>
  )
}
