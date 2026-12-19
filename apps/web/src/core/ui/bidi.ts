export interface BidiSegment {
  readonly text: string;
  readonly isLtr: boolean;
}

const GREEK = "ΔµρΩνσ";
const SUBSUP = "₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻";
const ALNUM = `A-Za-z0-9${GREEK}${SUBSUP}`;
const SIGN = "[+-−]?";

const LATIN_PAREN = String.raw`\([${ALNUM}°%+×/–—.,:_&↔·=\s-]*[${ALNUM}°%][${ALNUM}°%+×/–—.,:_&↔·=\s-]*\)`;
const LATIN_WORD = `[${ALNUM}°%](?:[${ALNUM}°%+×/–—._&↔·:-]*[${ALNUM}°%+])?`;
const NUM_EXPR = String.raw`${SIGN}\d+(?:[.,]\d+)?(?:[–-]\d+(?:[.,]\d+)?|/\d+(?:[.,]\d+)?|×10[${SUBSUP}\d+-]+)?`;
const LATIN_RUN_START = String.raw`(?:${NUM_EXPR}\s+)?[A-Za-z°${GREEK}](?:[${ALNUM}°%+×/–—._&↔·:-]*[${ALNUM}°%+])?|${NUM_EXPR}%|(?<![A-Za-z0-9])[-−]\d+(?:[.,]\d+)?(?:\s+[A-Za-z°${GREEK}](?:[${ALNUM}°%+×/–—._&↔·:-]*[${ALNUM}°%+])?)?`;
const LATIN_OP_JOIN = String.raw`\s*[/&↔·=×]\s*`;

const INLINE_LTR_TOKEN_RE = new RegExp(
  `(?:${LATIN_RUN_START})(?:${LATIN_OP_JOIN}(?:${LATIN_WORD}|${LATIN_PAREN})|\\s+(?:${LATIN_WORD})|\\s*${LATIN_PAREN})*|${LATIN_PAREN}|\\b\\d+\\+`,
  "g",
);

export function splitBidiSegments(text: string): readonly BidiSegment[] {
  const segments: BidiSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_LTR_TOKEN_RE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push({ text: text.slice(lastIndex, start), isLtr: false });
    }
    segments.push({ text: token, isLtr: true });
    lastIndex = start + token.length;
  }

  if (lastIndex === 0) {
    return [{ text, isLtr: false }];
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), isLtr: false });
  }

  return segments;
}
