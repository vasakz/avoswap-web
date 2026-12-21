import AvocadoBlob from './AvocadoBlob'

export default function AuthSidePanel() {
  return (
    <aside className="hidden flex-col bg-primary p-12 lg:flex">
      <div className="flex flex-1 items-center justify-center">
        <AvocadoBlob size="md" />
      </div>
      <h2 className="font-display text-4xl font-bold leading-tight text-white">
        Don’t let a ripe avocado go to waste.
      </h2>
    </aside>
  )
}