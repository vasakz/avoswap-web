export default function Card({ className = '', children, ...props }) {
  return (
    <div className={`rounded-3xl bg-surface p-6 ${className}`} {...props}>
      {children}
    </div>
  )
}