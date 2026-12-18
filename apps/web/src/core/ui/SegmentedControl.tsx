import type { ReactNode } from "react";

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly code?: string;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
  readonly allowNativeScript?: boolean;
}

export interface SegmentedControlProps<T extends string> {
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly ariaLabel: string;
  readonly size?: "sm" | "md";
  readonly fullWidth?: boolean;
  readonly className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  fullWidth = false,
  className = "",
}: SegmentedControlProps<T>) {
  const paddingClass = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-xs sm:text-sm";

  return (
    <fieldset
      aria-label={ariaLabel}
      className={`metra-control-border border-border bg-surface-recessed inline-flex min-w-0 max-w-full flex-wrap items-center gap-1 rounded-[var(--radius-control)] p-1 ${fullWidth ? "w-full" : ""} ${className}`.trim()}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            disabled={opt.disabled}
            onClick={() => onChange(opt.value)}
            className={`metra-transition min-w-0 max-w-full inline-flex items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-2px)] ${paddingClass} font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${fullWidth ? "flex-1" : ""} ${
              selected
                ? "bg-accent text-accent-fg shadow-xs"
                : "text-ink-muted hover:text-ink hover:bg-surface"
            }`.trim()}
          >
            {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
            <span
              className="truncate"
              data-allow-native-script={opt.allowNativeScript ? "true" : undefined}
            >
              {opt.label}
            </span>
            {opt.code ? (
              <bdi dir="ltr" className="font-mono text-[10px] opacity-80">
                {opt.code}
              </bdi>
            ) : null}
          </button>
        );
      })}
    </fieldset>
  );
}
