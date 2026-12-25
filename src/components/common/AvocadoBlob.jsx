import AvocadoIcon from './AvocadoIcon'

const sizes = {
  md: { box: 'h-[340px] w-[360px]', avocado: 150 },
  lg: { box: 'h-[420px] w-[440px]', avocado: 190 },
  xl: { box: 'h-[500px] w-[520px]', avocado: 240 },
}

export default function AvocadoBlob({ size = 'md' }) {
  const config = sizes[size]

  return (
    <div
      className={`flex items-center justify-center bg-accent ${config.box}`}
      style={{ borderRadius: '58% 42% 55% 45% / 50% 56% 44% 50%' }}
      aria-hidden="true"
    >
      <AvocadoIcon variant="dark" width={config.avocado} />
    </div>
  )
}