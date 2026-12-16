/** The places a visitor can "go" to. `home` is the whole room. */
export const SECTION_IDS = ['home', 'projects', 'skills', 'about', 'experience', 'contact', 'agenda', 'notes'] as const
export type SectionId = (typeof SECTION_IDS)[number]

/** Sections shown in navigation; the agenda stays reachable through its calendar in the room. */
export const NAV_SECTION_IDS = ['home', 'projects', 'skills', 'about', 'experience', 'contact', 'notes'] as const satisfies readonly SectionId[]
export type NavSectionId = (typeof NAV_SECTION_IDS)[number]

/** Sections that have content (everything except `home`). */
export type ContentSectionId = Exclude<SectionId, 'home'>
export const CONTENT_SECTION_IDS: readonly ContentSectionId[] = SECTION_IDS.filter(
  (id): id is ContentSectionId => id !== 'home',
)
