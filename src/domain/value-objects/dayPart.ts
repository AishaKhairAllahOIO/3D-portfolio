/** Is it light outside, or dark? The room follows the visitor's own clock. */
export type DayPart = 'day' | 'night'

/** Local hour (0–24) when the light comes on, and when it goes down. */
export const SUNRISE_HOUR = 6
export const SUNSET_HOUR = 18

export function dayPartAt(date: Date): DayPart {
  const hour = date.getHours() + date.getMinutes() / 60
  return hour >= SUNRISE_HOUR && hour < SUNSET_HOUR ? 'day' : 'night'
}
