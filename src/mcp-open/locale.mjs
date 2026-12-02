const SUPPORTED_LOCALES = new Set(['fr', 'en', 'pl', 'zh']);

/**
 * Resolve an explicit link locale first, then the first supported browser preference.
 * @param {readonly string[]} languages
 * @param {string | null | undefined} primaryLanguage
 * @param {string | null | undefined} requestedLocale
 * @returns {'fr' | 'en' | 'pl' | 'zh'}
 */
export function resolveMcpLocale(languages, primaryLanguage, requestedLocale) {
  const requested = (requestedLocale ?? '').trim().toLowerCase().split(/[-_]/)[0];
  if (SUPPORTED_LOCALES.has(requested)) return /** @type {'fr' | 'en' | 'pl' | 'zh'} */ (requested);
  for (const language of [...languages, primaryLanguage ?? '']) {
    const locale = language.trim().toLowerCase().split(/[-_]/)[0];
    if (SUPPORTED_LOCALES.has(locale)) return /** @type {'fr' | 'en' | 'pl' | 'zh'} */ (locale);
  }
  return 'en';
}
