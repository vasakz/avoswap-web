import AvocadoIcon from '../../components/common/AvocadoIcon'
import { getRipenessLabel, isRipe } from '../../constants/ripeness'
import { formatQuantity, formatTimeAgo } from '../../utils/format'

const iconVariants = {
  unripe: 'unripe',
  ready: 'ripe',
  'very-ripe': 'amber',
}

function getFacts(listing) {
  const createdMs = listing.createdAt?.toMillis?.()
  const facts = [
    ['Ripeness', getRipenessLabel(listing.ripeness)],
    ['Quantity', formatQuantity(listing.quantity)],
    ['Owner', listing.ownerName],
    ['District', listing.neighborhood],
  ]
  if (listing.distance === 0) facts.push(['Distance', 'Same district'])
  else if (typeof listing.distance === 'number') {
    facts.push(['Distance', `${listing.distance.toFixed(1)} km`])
  }
  if (createdMs) facts.push(['Listed', formatTimeAgo(createdMs)])
  return facts
}

export default function ListingDetails({ id, listing }) {
  const ripe = isRipe(listing.ripeness)
  const facts = getFacts(listing)

  return (
    <div
      id={id}
      role="region"
      aria-label={`Details of ${listing.ownerName}’s avocado`}
      className="flex flex-col gap-4 rounded-3xl bg-surface/60 p-5"
    >
      {listing.photo ? (
        <img
          src={listing.photo}
          alt={`${listing.ownerName}’s avocado`}
          className="max-h-72 w-full rounded-2xl bg-canvas object-contain"
        />
      ) : (
        <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-2xl bg-canvas text-muted">
          <AvocadoIcon variant={iconVariants[listing.ripeness] ?? 'ripe'} width={44} />
          <span className="text-sm">No photo added</span>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="text-sm text-muted">
        {ripe ? 'Ready to eat now.' : 'Needs about 3–4 days to ripen.'}
      </p>
    </div>
  )
}
