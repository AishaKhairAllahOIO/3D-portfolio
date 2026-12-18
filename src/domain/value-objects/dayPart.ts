export type DayPart = 'day' | 'night'

export const SUNRISE_HOUR = 6
export const SUNSET_HOUR = 18

export function dayPartAt(date: Date): DayPart {
  const hour = date.getHours() + date.getMinutes() / 60
  return hour >= SUNRISE_HOUR && hour < SUNSET_HOUR ? 'day' : 'night'
}
