import { useCallback } from 'react'
import { localize, type LocalizedText } from '@/domain'
import { useUiStore } from '../state/uiStore'
import { STRINGS } from '../ui/strings'


export function useLocale() {
  const locale = useUiStore((s) => s.locale)
  const t = useCallback((text: LocalizedText) => localize(text, locale), [locale])
  return { locale, t, ui: STRINGS[locale], dir: locale === 'ar' ? ('rtl' as const) : ('ltr' as const) }
}
