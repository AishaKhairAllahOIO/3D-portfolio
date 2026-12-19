export const SECTION_IDS = ['home', 'about', 'skills', 'projects', 'experience', 'contact', 'memory', 'notes', 'quotes'] as const
export type SectionId = (typeof SECTION_IDS)[number]

export const NAV_SECTION_IDS = ['home', 'about', 'skills', 'projects', 'experience', 'contact', 'memory', 'notes'] as const satisfies readonly SectionId[]
export type NavSectionId = (typeof NAV_SECTION_IDS)[number]

export type ContentSectionId = Exclude<SectionId, 'home'>
export const CONTENT_SECTION_IDS: readonly ContentSectionId[] = SECTION_IDS.filter(
  (id): id is ContentSectionId => id !== 'home',
)
