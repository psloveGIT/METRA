export interface BidiSegment {
  readonly text: string;
  readonly isLtr: boolean;
}

const GREEK = "αβγΔεηθλμµνρσΣφΩØ";
const SUBSUP = "₀-₉ₐₑₒₓₕₖₗₘₙₚₛₜ⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺";
const MATH_SYM = "√÷±−";
const ALNUM = `A-Za-z0-9${GREEK}${SUBSUP}`;
const SIGN = String.raw`(?<![\u0600-\u06FF])[-+−]?`;
const CMP = String.raw`(?:[<>≤≥≈≠~]\s*)?`;

const LATIN_PAREN = String.raw`√?\((?=[${ALNUM}°%+×/–—.,:_&↔·=<>≤≥≈≠~${MATH_SYM}\s-]*[${ALNUM}°%])[${ALNUM}°%+×/–—.,:_&↔·=<>≤≥≈≠~${MATH_SYM}\s-]+\)`;
const LATIN_WORD = `√?[${ALNUM}°%](?:[${ALNUM}°%+×÷±−._&↔·:/–—-]*[${ALNUM}°%+])?`;
const NUM_EXPR = String.raw`${SIGN}\d+(?:[.,]\d+)?(?:[–/-]\d+(?:[.,]\d+)?|×10[${SUBSUP}\d+-]+)*["″]?(?![A-Za-z0-9${GREEK}${SUBSUP}])`;
const LATIN_OP_JOIN = String.raw`(?:\s*[/&↔·=×÷±≤≥≈≠]\s*|\s+[+–−-]\s+)`;
const LATIN_RUN_START = [
  String.raw`${CMP}(?:${NUM_EXPR}(?:\s+|[-–]))?[A-Za-z°${GREEK}](?:[${ALNUM}°%+×/–—._&↔·:-]*[${ALNUM}°%+])?`,
  String.raw`[<>≤≥≈≠~]\s*${NUM_EXPR}(?:%(?:[A-Za-z${GREEK}]+)?|°(?:[CFKR])?|\s+[A-Za-z°${GREEK}](?:[${ALNUM}°%+×/–—._&↔·:-]*[${ALNUM}°%+])?)?`,
  String.raw`${SIGN}\d+(?:[.,]\d+)?(?:/\d+(?:[.,]\d+)?|×10[${SUBSUP}\d+-]+)`,
  `${NUM_EXPR}(?:${LATIN_OP_JOIN}(?:${NUM_EXPR}|${LATIN_WORD}))+`,
  `${NUM_EXPR}%(?:[A-Za-z${GREEK}]+)?`,
  `${NUM_EXPR}°(?:[CFKR])?`,
  String.raw`(?<![A-Za-z0-9\u0600-\u06FF])\d+[A-Za-z][A-Za-z0-9]*\b`,
  String.raw`(?<![A-Za-z0-9\u0600-\u06FF])[-−]\d+(?:[.,]\d+)?(?:\s+[A-Za-z°${GREEK}](?:[${ALNUM}°%+×/–—._&↔·:-]*[${ALNUM}°%+])?)?`,
].join("|");
const LATIN_CONTINUATION = String.raw`(?:${LATIN_OP_JOIN}|[.,:]\s+)(?:${NUM_EXPR}%(?:[A-Za-z${GREEK}]+)?|${NUM_EXPR}°(?:[CFKR])?|${NUM_EXPR}|${LATIN_WORD}|${LATIN_PAREN})|\s+(?:${NUM_EXPR}|${LATIN_WORD})|\s*${LATIN_PAREN}`;

const INLINE_LTR_TOKEN_RE = new RegExp(
  `(?:${LATIN_RUN_START})(?:${LATIN_CONTINUATION})*|${LATIN_PAREN}|\\b\\d+\\+`,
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
