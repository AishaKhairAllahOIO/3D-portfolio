export const LOCALES = ['ar', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export type LocalizedText = Readonly<Record<Locale, string>>

export const localize = (text: LocalizedText, locale: Locale): string => text[locale]
