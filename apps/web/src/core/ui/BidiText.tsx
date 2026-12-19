import type { ReactNode } from "react";
import { splitBidiSegments } from "./bidi";

export function renderBidiProse(text: string, isRtl: boolean): ReactNode {
  if (!isRtl) {
    return text;
  }

  const segments = splitBidiSegments(text);
  if (segments.length === 1 && !segments[0]?.isLtr) {
    return text;
  }

  let offset = 0;
  return segments.map((segment) => {
    const key = `bidi-${offset}`;
    offset += segment.text.length;
    return segment.isLtr ? (
      <bdi key={key} dir="ltr">
        {segment.text}
      </bdi>
    ) : (
      segment.text
    );
  });
}
