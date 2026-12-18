import { hasPersianOrArabic } from "@metra/engineering-core";
import { Children, isValidElement, type ReactNode } from "react";

export interface TechValueProps {
  readonly children: ReactNode;
  readonly mono?: boolean;
  readonly className?: string;
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return Children.toArray(node).map(extractText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

export function TechValue({ children, mono = true, className = "" }: TechValueProps) {
  const containsPersian = hasPersianOrArabic(extractText(children));
  const useMono = mono && !containsPersian;

  return (
    <bdi
      dir="ltr"
      className={`inline-block tabular-nums ${useMono ? "font-mono" : ""} ${className}`.trim()}
    >
      {children}
    </bdi>
  );
}
