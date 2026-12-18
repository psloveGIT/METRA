import { Fragment, type ReactNode } from "react";

const INLINE_LTR_TOKEN_RE =
  /(\([A-Za-z0-9°+/–—.,&\s-]+\)|(?:\d+(?:[–-]\d+)?\s+)?[A-Za-z°][A-Za-z0-9°+/–—.&↔·-]*(?:\s+[A-Za-z0-9°+/–—.&↔·-]+)*(?:\s*\([A-Za-z0-9°+/–—.,&\s-]+\))?|\b\d+\+)/g;

export function renderBidiProse(text: string, isRtl: boolean): ReactNode {
  if (!isRtl) {
    return text;
  }

  const segments: ReactNode[] = [];
  let lastIndex = 0;
  let segmentCount = 0;

  for (const match of text.matchAll(INLINE_LTR_TOKEN_RE)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push(text.slice(lastIndex, start));
    }
    const trimmed = token.trim();
    const trailingSpace = token.slice(trimmed.length);
    const key = `bidi-${start}-${segmentCount++}`;
    segments.push(
      <Fragment key={key}>
        <bdi dir="ltr">{trimmed}</bdi>
        {trailingSpace}
      </Fragment>,
    );
    lastIndex = start + token.length;
  }

  if (lastIndex === 0) {
    return text;
  }

  if (lastIndex < text.length) {
    segments.push(text.slice(lastIndex));
  }

  return segments;
}
