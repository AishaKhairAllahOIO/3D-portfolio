import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { dayPartAt, type DayPart, type Locale, type SectionId } from '@/domain'

export type Theme = DayPart
export type Transit = 'none' | 'entering' | 'leaving' | 'skipping'
export type EntranceStage = 'idle' | 'ringing' | 'stretching' | 'opening'
interface UiState {
  
  section: SectionId
  
  cameraSection: SectionId
  
  entered: boolean
  
  transit: Transit
  entranceStage: EntranceStage
  entranceHover: boolean
  locale: Locale
  theme: Theme
  
  lamps: boolean
  
  blindOpen: boolean
  doorOpen: boolean
  select: (section: SectionId, focusCamera?: boolean) => void
  
  enter: () => void
  ringBell: () => void
  setEntranceStage: (stage: EntranceStage) => void
  setEntranceHover: (hovered: boolean) => void
  skipTransit: () => void
  
  leave: () => void
  
  finishTransit: () => void
  setLocale: (locale: Locale) => void
  
  syncThemeWithClock: () => void
  toggleLamps: () => void
  toggleBlind: () => void
  toggleDoor: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      section: 'home',
      cameraSection: 'home',
      entered: false,
      transit: 'none',
      entranceStage: 'idle',
      entranceHover: false,
      locale: 'ar',
      theme: dayPartAt(new Date()),
      lamps: true,
      blindOpen: true,
      doorOpen: false,
      select: (section, focusCamera = true) => set(focusCamera ? { section, cameraSection: section } : { section }),
      enter: () => set((s) =>
        s.transit === 'none' && !s.entered
          ? { entered: true, transit: 'entering', doorOpen: true, entranceStage: 'opening', entranceHover: false }
          : s,
      ),
      ringBell: () => set((s) =>
        s.transit === 'none' && !s.entered && s.entranceStage === 'idle'
          ? { entranceStage: 'ringing' }
          : s,
      ),
      setEntranceStage: (entranceStage) => set((s) =>
        !s.entered && s.transit === 'none' ? { entranceStage } : s,
      ),
      setEntranceHover: (entranceHover) => set({ entranceHover }),
      skipTransit: () => set((s) =>
        !s.entered || s.transit !== 'none'
          ? { entered: true, transit: 'skipping', doorOpen: false, entranceStage: 'opening', entranceHover: false, section: 'home', cameraSection: 'home' }
          : s,
      ),
      leave: () => set((s) => (s.transit === 'none' && s.entered ? { transit: 'leaving', doorOpen: true, section: 'home', cameraSection: 'home' } : s)),
      finishTransit: () => set((s) => (s.transit === 'leaving'
        ? { transit: 'none', entered: false, doorOpen: false, entranceStage: 'idle', entranceHover: false }
        : { transit: 'none', doorOpen: false, entranceStage: 'idle', entranceHover: false })),
      setLocale: (locale) => set({ locale }),
      syncThemeWithClock: () => set((s) => (s.theme !== dayPartAt(new Date()) ? { theme: dayPartAt(new Date()) } : s)),
      toggleLamps: () => set((s) => ({ lamps: !s.lamps })),
      toggleBlind: () => set((s) => ({ blindOpen: !s.blindOpen })),
      toggleDoor: () => set((s) => ({ doorOpen: !s.doorOpen })),
    }),
    {
      name: 'cozy-desk-ui-v3',
      version: 1,
      
      partialize: (s) => ({
        locale: s.locale,
        
        ...(s.entered ? { _savedSection: s.section, _savedEntered: true } : {}),
      }),
      merge: (persistedState, currentState) => {
        const saved = persistedState as { locale?: unknown; _savedSection?: unknown; _savedEntered?: unknown } | null
        const locale = saved?.locale === 'ar' || saved?.locale === 'en' ? saved.locale : currentState.locale
        
        const wasInside = saved?._savedEntered === true
        const savedSection = (typeof saved?._savedSection === 'string' ? saved._savedSection : 'home') as SectionId
        return {
          ...currentState,
          locale,
          ...(wasInside ? {
            
            entered: true,
            transit: 'none' as Transit,
            section: savedSection,
            cameraSection: savedSection,
            doorOpen: false,
            entranceStage: 'idle' as const,
          } : {}),
        }
      },
    },
  ),
)
