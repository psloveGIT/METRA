import { useI18n } from "@core/i18n/useI18n";
import { hasPersianOrArabic, normalizeNumericInput } from "@metra/engineering-core";
import { useId } from "react";
import { renderBidiProse } from "./BidiText";
import { TechValue } from "./TechValue";

export interface UnitOption {
  readonly id: string;
  readonly symbol: string;
  readonly label?: string;
}

export interface UnitInputProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (rawValue: string, normalizedAscii: string) => void;
  readonly unit?: string;
  readonly units?: readonly UnitOption[];
  readonly selectedUnitId?: string;
  readonly onUnitChange?: (unitId: string) => void;
  readonly placeholder?: string;
  readonly hint?: string;
  readonly error?: string;
  readonly hasError?: boolean;
  readonly disabled?: boolean;
  readonly inputTestId?: string;
  readonly inputMode?: "decimal" | "text";
  readonly selectTestId?: string;
  readonly selectAriaLabel?: string;
  readonly className?: string;
}

export function UnitInput({
  label,
  value,
  onChange,
  unit,
  units,
  selectedUnitId,
  onUnitChange,
  placeholder = "0.0",
  hint,
  error,
  hasError = false,
  disabled = false,
  inputTestId,
  inputMode = "decimal",
  selectTestId,
  selectAriaLabel,
  className = "",
}: UnitInputProps) {
  const { isRtl } = useI18n();
  const inputId = useId();
  const unitSelectId = useId();
  const messageId = useId();

  const showErrorBorder = Boolean(error || hasError);
  const borderClass = showErrorBorder
    ? "border-status-danger"
    : "border-border focus-within:border-accent";
  const hasPersianDigits = hasPersianOrArabic(value);
  const hasPersianUnitOption = Boolean(units?.some((u) => hasPersianOrArabic(u.label ?? u.symbol)));

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <label htmlFor={inputId} className="text-xs leading-4 font-medium text-ink-muted">
        {renderBidiProse(label, isRtl)}
      </label>
      <div
        dir="ltr"
        className={`metra-transition metra-control-border ${borderClass} bg-surface-recessed flex h-[38px] items-stretch overflow-hidden rounded-[var(--radius-control)] ${disabled ? "opacity-60 cursor-not-allowed" : ""}`.trim()}
      >
        <input
          id={inputId}
          data-testid={inputTestId}
          type="text"
          inputMode={inputMode}
          dir="ltr"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={showErrorBorder ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          onChange={(e) => {
            const raw = e.target.value;
            onChange(raw, normalizeNumericInput(raw));
          }}
          className={`${hasPersianDigits ? "" : "font-mono"} tabular-nums min-w-0 flex-1 bg-transparent px-3 py-2 ${isRtl ? "text-right" : "text-left"} text-sm text-ink outline-none placeholder:text-ink-subtle disabled:cursor-not-allowed disabled:text-ink-subtle disabled:opacity-75`.trim()}
        />
        {units && units.length > 0 && onUnitChange ? (
          <select
            id={unitSelectId}
            data-testid={selectTestId}
            aria-label={selectAriaLabel ?? label}
            dir={isRtl && hasPersianUnitOption ? "rtl" : "ltr"}
            value={selectedUnitId}
            disabled={disabled}
            onChange={(e) => onUnitChange(e.target.value)}
            className={`${hasPersianUnitOption ? "" : "font-mono"} metra-border-s border-border bg-surface max-w-[10.5rem] sm:max-w-[11.5rem] truncate shrink-0 px-2.5 py-2 text-xs font-medium text-ink outline-none cursor-pointer`.trim()}
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label ? `\u2066${u.symbol}\u2069 — ${u.label}` : u.symbol}
              </option>
            ))}
          </select>
        ) : unit ? (
          <span className="metra-border-s border-border bg-surface px-2.5 py-2 text-xs font-medium text-ink-muted inline-flex items-center">
            <TechValue>{unit}</TechValue>
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={messageId} role="alert" className="text-xs text-status-danger">
          {renderBidiProse(error, isRtl)}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-[11px] text-ink-subtle">
          {renderBidiProse(hint, isRtl)}
        </p>
      ) : null}
    </div>
  );
}
