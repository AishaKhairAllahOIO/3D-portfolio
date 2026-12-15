/** The places a visitor can "go" to. `home` is the whole room. */
export const SECTION_IDS = ['home', 'projects', 'skills', 'about', 'experience', 'contact', 'agenda', 'notes'] as const
export type SectionId = (typeof SECTION_IDS)[number]

/** Sections that have content (everything except `home`). */
export type ContentSectionId = Exclude<SectionId, 'home'>
export const CONTENT_SECTION_IDS: readonly ContentSectionId[] = SECTION_IDS.filter(
  (id): id is ContentSectionId => id !== 'home',
)
