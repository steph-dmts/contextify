interface LocalePreference {
  locale: string;
  q: number;
}

export function parseAcceptLanguage(
  header: string | undefined,
): LocalePreference[] {
  if (!header) return [];

  return header
    .split(",")
    .map((part) => {
      const trimmed = part.trim();
      const [locale, ...params] = trimmed.split(";");
      let q = 1.0;

      for (const param of params) {
        const match = param.trim().match(/^q=(\d+\.?\d*)$/);
        if (match) {
          q = parseFloat(match[1]);
        }
      }

      return { locale: locale.trim().toLowerCase(), q };
    })
    .filter((p) => p.locale && p.q > 0)
    .sort((a, b) => b.q - a.q);
}

export function findBestLocale(
  acceptLanguage: string | undefined,
  availableLocales: string[],
  defaultLocale = "en",
): string {
  const preferences = parseAcceptLanguage(acceptLanguage);

  for (const pref of preferences) {
    if (pref.locale === "*") {
      return availableLocales[0] || defaultLocale;
    }

    const exact = availableLocales.find((l) => l.toLowerCase() === pref.locale);
    if (exact) return exact;

    const prefix = availableLocales.find(
      (l) =>
        l.toLowerCase().startsWith(pref.locale + "-") ||
        pref.locale.startsWith(l.toLowerCase() + "-"),
    );
    if (prefix) return prefix;
  }

  if (availableLocales.includes(defaultLocale)) return defaultLocale;
  return availableLocales[0] || defaultLocale;
}
