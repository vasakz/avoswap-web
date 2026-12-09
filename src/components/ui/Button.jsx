const variants = {
  primary: 'bg-primary text-white hover:bg-primary/90',
  secondary: 'bg-surface text-primary hover:bg-surface/70',
  light: 'bg-white text-primary hover:bg-white/90',
  outline: 'border-2 border-white text-white hover:bg-white/10',
}

const sizes = {
  md: 'min-h-12 px-8 text-base',
  lg: 'min-h-14 px-10 text-lg',
}

export default function Button({
  variant = 'primary',
  size = 'lg',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-full font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}