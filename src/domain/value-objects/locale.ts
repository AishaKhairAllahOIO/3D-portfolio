export const LOCALES = ['ar', 'en'] as const
export type Locale = (typeof LOCALES)[number]

/** A piece of text available in every supported language. */
export type LocalizedText = Readonly<Record<Locale, string>>

export const localize = (text: LocalizedText, locale: Locale): string => text[locale]
