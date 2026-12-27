import { useTheme } from "@core/theme/ThemeProvider";
import { STYLE_META } from "@core/theme/types";

export interface MetraLogoProps {
  readonly size?: number;
  readonly showWordmark?: boolean;
  readonly compact?: boolean;
}

export function MetraLogo({ size = 32, showWordmark = true, compact = false }: MetraLogoProps) {
  const { prefs } = useTheme();
  const descriptor = STYLE_META[prefs.style];
  const palette = prefs.mode === "dark" ? descriptor.dark : descriptor.light;

  const isOutdoor = prefs.contrast === "outdoor";
  const ringStroke = isOutdoor
    ? prefs.mode === "dark"
      ? "#FFFFFF"
      : "#000000"
    : palette.accentSecondary;
  const accentColor = isOutdoor ? (prefs.mode === "dark" ? "#FFD400" : "#003399") : palette.accent;
  const caliperInk = isOutdoor ? (prefs.mode === "dark" ? "#FFFFFF" : "#000000") : palette.ink;
  const plateFill = isOutdoor ? (prefs.mode === "dark" ? "#000000" : "#FFFFFF") : palette.surface;

  return (
    <span className="inline-flex items-center gap-1.5 sm:gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <polygon
          points="32,5 51,13 59,32 51,51 32,59 13,51 5,32 13,13"
          fill={plateFill}
          stroke={ringStroke}
          strokeWidth={isOutdoor ? 3 : 2.25}
        />
        <path
          d="M19 43V22L32 35L45 22V43"
          stroke={caliperInk}
          strokeWidth="4.25"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="24" y="45" width="16" height="3.2" rx="1.6" fill={accentColor} />
        <circle cx="32" cy="35" r="2.6" fill={accentColor} />
      </svg>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            dir="ltr"
            className="font-mono text-xs sm:text-sm font-bold tracking-[0.12em] sm:tracking-[0.18em] text-ink uppercase"
          >
            METRA
          </span>
          {!compact && (
            <span className="mt-0.5 text-[10px] font-medium text-ink-muted">
              <bdi dir="ltr" className="font-mono">
                {descriptor.code}
              </bdi>
            </span>
          )}
        </span>
      )}
    </span>
  );
}
