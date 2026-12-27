import { useTheme } from "@core/theme/ThemeProvider";
import type { UnitProfile } from "@core/theme/types";
import type { BilingualText } from "@metra/engineering-core";
import type { ReactNode } from "react";

export type { UnitProfile };

export const UNIT_PROFILE_META: Readonly<
  Record<
    UnitProfile,
    {
      readonly id: UnitProfile;
      readonly shortLabel: BilingualText;
      readonly hint: BilingualText;
    }
  >
> = {
  "metric-bar": {
    id: "metric-bar",
    shortLabel: { fa: "متریک-بار", en: "Metric-Bar" },
    hint: { fa: "bar، °C، mm، m³/h (پیش‌فرض صنعتی)", en: "bar, °C, mm, m³/h (industrial default)" },
  },
  si: {
    id: "si",
    shortLabel: { fa: "SI خالص", en: "Pure SI" },
    hint: { fa: "Pa، K، m، m³/s", en: "Pa, K, m, m³/s" },
  },
  "us-imperial": {
    id: "us-imperial",
    shortLabel: { fa: "اینچی (US)", en: "US Imperial" },
    hint: { fa: "psi، °F، in، ft، gpm", en: "psi, °F, in, ft, gpm" },
  },
};

export function UnitProfileProvider({ children }: { readonly children: ReactNode }) {
  return <>{children}</>;
}

export function useUnitProfile() {
  const { prefs, setUnitProfile } = useTheme();
  return {
    unitProfile: prefs.unitProfile,
    setUnitProfile,
    meta: UNIT_PROFILE_META[prefs.unitProfile],
  };
}
