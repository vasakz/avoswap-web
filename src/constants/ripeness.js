export const ripenessOptions = [
  { value: 'unripe', label: 'Unripe' },
  { value: 'ready', label: 'Ready to eat' },
  { value: 'very-ripe', label: 'Very ripe' },
]

export function getRipenessLabel(value) {
  return ripenessOptions.find((option) => option.value === value)?.label ?? value
}

export function isRipe(value) {
  return value === 'ready' || value === 'very-ripe'
}