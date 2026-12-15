import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dayPartAt, type DayPart, type Locale, type SectionId } from '@/domain'

export type Theme = DayPart
interface UiState {
  /** Which part of the room the camera is looking at. */
  section: SectionId
  /** Has the visitor passed the welcome screen? */
  entered: boolean
  /** The visitor is walking through the front door right now. */
  transit: 'none' | 'entering' | 'leaving'
  locale: Locale
  theme: Theme
  /** Room lamps on/off. */
  lamps: boolean
  /** Window blind up (open) or down (closed). */
  blindOpen: boolean
  doorOpen: boolean
  select: (section: SectionId) => void
  /** Open the door and walk in. */
  enter: () => void
  /** Open the door and walk out, back to the welcome screen. */
  leave: () => void
  /** The camera calls this when a walk through the door is over. */
  finishTransit: () => void
  setLocale: (locale: Locale) => void
  /** Re-read the clock: day or night is decided by the time, never by the visitor. */
  syncThemeWithClock: () => void
  toggleLamps: () => void
  toggleBlind: () => void
  toggleDoor: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      section: 'home',
      entered: false,
      transit: 'none',
      locale: 'ar',
      theme: dayPartAt(new Date()),
      lamps: true,
      blindOpen: true,
      doorOpen: false,
      select: (section) => set({ section }),
      enter: () => set((s) => (s.transit === 'none' && !s.entered ? { entered: true, transit: 'entering', doorOpen: true } : s)),
      leave: () => set((s) => (s.transit === 'none' && s.entered ? { transit: 'leaving', doorOpen: true, section: 'home' } : s)),
      finishTransit: () => set((s) => (s.transit === 'leaving' ? { transit: 'none', entered: false, doorOpen: false } : { transit: 'none', doorOpen: false })),
      setLocale: (locale) => set({ locale }),
      syncThemeWithClock: () => set((s) => (s.theme !== dayPartAt(new Date()) ? { theme: dayPartAt(new Date()) } : s)),
      toggleLamps: () => set((s) => ({ lamps: !s.lamps })),
      toggleBlind: () => set((s) => ({ blindOpen: !s.blindOpen })),
      toggleDoor: () => set((s) => ({ doorOpen: !s.doorOpen })),
    }),
    {
      name: 'cozy-desk-ui-v2',
      // only remember preferences, never the navigation state
      partialize: (s) => ({ locale: s.locale }),
    },
  ),
)
