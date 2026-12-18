import { useTheme } from "@core/theme/ThemeProvider";
import { type BilingualText, type Locale, pickText } from "@metra/engineering-core";
import { useCallback } from "react";
import { TRANSLATIONS } from "./translations";

export function useI18n() {
  const { prefs, setLocale, toggleLocale } = useTheme();
  const locale: Locale = prefs.locale;

  const t = useCallback(
    (text: BilingualText): string => {
      return pickText(text, locale);
    },
    [locale],
  );

  return {
    locale,
    isRtl: locale === "fa",
    setLocale,
    toggleLocale,
    t,
    dict: TRANSLATIONS,
  };
}
