export const meetingSpots = [
  { value: 'corner-grocery', label: 'Corner grocery', description: 'Staffed · open late' },
  { value: 'pharmacy', label: 'Pharmacy entrance', description: 'Staffed · well lit' },
  { value: 'cafe', label: 'Neighborhood café', description: 'Busy public place' },
]

export const meetingTimes = [
  { value: '15:30', label: '3:30 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '16:30', label: '4:30 PM' },
]

export function getSpotLabel(value) {
  return meetingSpots.find((spot) => spot.value === value)?.label ?? value
}

export function getTimeLabel(value) {
  return meetingTimes.find((time) => time.value === value)?.label ?? value
}