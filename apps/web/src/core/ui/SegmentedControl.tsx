import { useI18n } from "@core/i18n/useI18n";
import type { ReactNode } from "react";
import { renderBidiProse } from "./BidiText";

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
  readonly gridClassName?: string;
  readonly dataTestId?: string;
  readonly className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  fullWidth = false,
  gridClassName,
  dataTestId,
  className = "",
}: SegmentedControlProps<T>) {
  const { isRtl } = useI18n();
  const paddingClass =
    gridClassName && size === "sm"
      ? "px-2 py-1.5 text-[11px] sm:px-2.5 sm:text-xs"
      : size === "sm"
        ? "px-2.5 py-1 text-xs"
        : "px-3 py-1.5 text-xs sm:text-sm";

  const buttonSizingClass = gridClassName
    ? "h-full w-full whitespace-normal text-center leading-tight"
    : fullWidth
      ? "flex-1"
      : "";

  return (
    <fieldset
      aria-label={ariaLabel}
      data-testid={dataTestId}
      className={`metra-control-border border-border bg-surface-recessed inline-flex min-w-0 max-w-full rounded-[var(--radius-control)] p-1 ${
        fullWidth || gridClassName ? "w-full" : ""
      } ${className}`.trim()}
    >
      <div
        className={
          gridClassName
            ? `grid w-full gap-1 ${gridClassName}`
            : "flex min-w-0 flex-1 flex-wrap items-center gap-1"
        }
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
              className={`metra-transition min-w-0 max-w-full inline-flex items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-2px)] ${paddingClass} font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${buttonSizingClass} ${
                selected
                  ? "bg-accent text-accent-fg shadow-xs"
                  : "text-ink-muted hover:text-ink hover:bg-surface"
              }`.trim()}
            >
              {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
              <span
                className={gridClassName ? "leading-tight text-center" : "truncate"}
                data-allow-native-script={opt.allowNativeScript ? "true" : undefined}
              >
                {opt.allowNativeScript ? opt.label : renderBidiProse(opt.label, isRtl)}
              </span>
              {opt.code ? (
                <bdi dir="ltr" className="font-mono text-[10px] opacity-80">
                  {opt.code}
                </bdi>
              ) : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
