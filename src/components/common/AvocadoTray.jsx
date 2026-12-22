import AvocadoIcon from './AvocadoIcon'

const TRAY_SIZE = 16

export default function AvocadoTray({ saved, shared }) {
  const total = saved + shared
  const filled = Math.min(total, TRAY_SIZE)
  const remaining = TRAY_SIZE - filled
  const percent = Math.round((filled / TRAY_SIZE) * 100)

  const cells = Array.from({ length: TRAY_SIZE }, (_, i) => {
    if (i >= filled) return 'empty'
    return i < saved ? 'ripe' : 'amber'
  })

  return (
    <div className="space-y-5 rounded-3xl bg-surface p-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-primary">Avocado Saver</h2>
        <p className="text-sm text-muted">Every completed swap colors one avocado.</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-canvas p-4">
          <div className="flex items-center gap-2">
            <AvocadoIcon variant="ripe" width={22} />
            <span className="font-display text-3xl font-bold text-primary">{saved}</span>
          </div>
          <p className="text-sm text-muted">Ripe saved</p>
        </div>
        <div className="rounded-3xl bg-canvas p-4">
          <div className="flex items-center gap-2">
            <AvocadoIcon variant="amber" width={22} />
            <span className="font-display text-3xl font-bold text-primary">{shared}</span>
          </div>
          <p className="text-sm text-muted">Unripe shared</p>
        </div>
      </div>

      <div
        role="img"
        aria-label={`${filled} of ${TRAY_SIZE} avocados filled: ${saved} ripe saved, ${shared} unripe shared`}
        className="grid grid-cols-4 justify-items-center gap-y-4 rounded-3xl bg-canvas p-4"
      >
        {cells.map((variant, index) => (
          <AvocadoIcon key={index} variant={variant} width={40} />
        ))}
      </div>

      <div
        role="progressbar"
        aria-label="Avocado Saver progress"
        aria-valuenow={filled}
        aria-valuemin={0}
        aria-valuemax={TRAY_SIZE}
      >
        <div className="flex justify-between text-sm">
          <b className="text-ink">Avocado Saver</b>
          <span className="text-muted">
            {filled} of {TRAY_SIZE}
          </span>
        </div>
        <div className="mt-2 h-2.5 rounded-full bg-canvas">
          <div className="h-2.5 rounded-full bg-accent" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted">
          {remaining > 0 ? `${remaining} more swaps to fill your tray.` : 'Your tray is full!'}
        </p>
      </div>
    </div>
  )
}