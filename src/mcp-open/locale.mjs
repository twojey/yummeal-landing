const SUPPORTED_LOCALES = new Set(['fr', 'en', 'pl', 'zh']);

/**
 * Resolve the first browser preference supported by the recipe page.
 * @param {readonly string[]} languages
 * @param {string | null | undefined} primaryLanguage
 * @returns {'fr' | 'en' | 'pl' | 'zh'}
 */
export function resolveMcpLocale(languages, primaryLanguage) {
  for (const language of [...languages, primaryLanguage ?? '']) {
    const locale = language.trim().toLowerCase().split(/[-_]/)[0];
    if (SUPPORTED_LOCALES.has(locale)) return /** @type {'fr' | 'en' | 'pl' | 'zh'} */ (locale);
  }
  return 'en';
}
