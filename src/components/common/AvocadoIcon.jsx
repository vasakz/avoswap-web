const skin =
  'M24 3C31 3 34 11 35 19C36 24 44 29 44 40C44 52 35 60 24 60C13 60 4 52 4 40C4 29 12 24 13 19C14 11 17 3 24 3Z'
const flesh =
  'M24 9C28.5 9 30.5 14.5 31.3 21C32 26 38 30 38 40C38 49 32 54 24 54C16 54 10 49 10 40C10 30 16 26 16.7 21C17.5 14.5 19.5 9 24 9Z'

const palettes = {
  ripe: { skin: '#9CCBA8', flesh: '#EEF5CF', pit: '#D6AE86', shine: '#EBD0B4' },
  unripe: { skin: '#7FB38F', flesh: '#C6E0A8', pit: '#E0C9A6', shine: '#F0E2CB' },
  amber: { skin: '#F0C987', flesh: '#FBF3D6', pit: '#D6AE86', shine: '#EBD0B4' },
  dark: { skin: '#1F4D36', flesh: '#E3EDB5', pit: '#8A5A2B', shine: '#B88555' },
}

export default function AvocadoIcon({ variant = 'ripe', width = 40, className = '' }) {
  const height = Math.round((width * 62) / 48)

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 62"
      aria-hidden="true"
      className={className}
    >
      {variant === 'empty' ? (
        <>
          <path d={skin} fill="#F6FAF7" stroke="#9CCBA8" strokeWidth="2.5" />
          <circle cx="24" cy="41" r="8" fill="none" stroke="#B9D6C5" strokeWidth="2.5" />
        </>
      ) : (
        <>
          <path d={skin} fill={palettes[variant].skin} />
          <path d={flesh} fill={palettes[variant].flesh} />
          <circle cx="24" cy="41" r="8.5" fill={palettes[variant].pit} />
          <circle cx="21" cy="38" r="2.5" fill={palettes[variant].shine} />
        </>
      )}
    </svg>
  )
}