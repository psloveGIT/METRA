import { useTheme } from "@core/theme/ThemeProvider";
import { STYLE_META } from "@core/theme/types";
import { useEffect } from "react";

function buildFaviconDataUri(
  plateFill: string,
  ringStroke: string,
  caliperInk: string,
  accentColor: string,
): string {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">',
    `<rect width="64" height="64" rx="14" fill="${plateFill}"/>`,
    `<polygon points="32,6 50,14 58,32 50,50 32,58 14,50 6,32 14,14" fill="${plateFill}" stroke="${ringStroke}" stroke-width="2.5"/>`,
    `<path d="M19 43V22L32 35L45 22V43" stroke="${caliperInk}" stroke-width="4.5" stroke-linecap="square" stroke-linejoin="miter"/>`,
    `<rect x="24" y="45" width="16" height="3.4" rx="1.7" fill="${accentColor}"/>`,
    `<circle cx="32" cy="35" r="2.7" fill="${accentColor}"/>`,
    "</svg>",
  ].join("");
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function DynamicFavicon() {
  const { prefs } = useTheme();

  useEffect(() => {
    const link = document.getElementById("metra-favicon");
    if (!(link instanceof HTMLLinkElement)) {
      return;
    }

    const descriptor = STYLE_META[prefs.style];
    const palette = prefs.mode === "dark" ? descriptor.dark : descriptor.light;
    const isOutdoor = prefs.contrast === "outdoor";

    const plateFill = isOutdoor ? (prefs.mode === "dark" ? "#000000" : "#FFFFFF") : palette.bg;
    const ringStroke = isOutdoor
      ? prefs.mode === "dark"
        ? "#FFFFFF"
        : "#000000"
      : palette.accentSecondary;
    const caliperInk = isOutdoor ? (prefs.mode === "dark" ? "#FFFFFF" : "#000000") : palette.ink;
    const accentColor = isOutdoor
      ? prefs.mode === "dark"
        ? "#FFD400"
        : "#003399"
      : palette.accent;

    link.href = buildFaviconDataUri(plateFill, ringStroke, caliperInk, accentColor);
  }, [prefs.style, prefs.mode, prefs.contrast]);

  return null;
}
