import type { Locale, TranslationCategory, TranslationStrings } from './types'
import { en } from './en'
import { zhCN } from './zh-CN'

export type { Locale, TranslationCategory, TranslationStrings }

const translations: Record<Locale, TranslationStrings> = {
  'en': en,
  'zh-CN': zhCN,
}

/**
 * 翻译指定类别中的键值
 * @param category 翻译类别（如 'exposureMode', 'meteringMode' 等）
 * @param key 要翻译的键（如 'Auto exposure'）
 * @param locale 目标语言
 * @returns 翻译后的字符串，如果找不到则返回原始 key
 */
export function translate<C extends TranslationCategory>(
  category: C,
  key: string | undefined,
  locale: Locale = 'en',
): string | undefined {
  if (key === undefined)
    return undefined

  const localeStrings = translations[locale]
  if (!localeStrings)
    return key

  const categoryStrings = localeStrings[category] as Record<string, string> | undefined
  if (!categoryStrings)
    return key

  return categoryStrings[key] ?? key
}

/**
 * 获取所有支持的语言
 */
export function getSupportedLocales(): Locale[] {
  return Object.keys(translations) as Locale[]
}

/**
 * 检查是否支持指定语言
 */
export function isLocaleSupported(locale: string): locale is Locale {
  return locale in translations
}
