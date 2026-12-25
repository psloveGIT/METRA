import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse } from "./BidiText";
import { MicroLedStatus, type MicroLedTone } from "./MicroLedStatus";
import { renderScientificSymbol } from "./symbolFormat";
import { TechValue } from "./TechValue";

export interface ReadoutDisplayProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly caption?: string;
  readonly status?: MicroLedTone;
  readonly size?: "sm" | "md" | "lg";
  readonly dataTestId?: string;
  readonly className?: string;
}

export function ReadoutDisplay({
  label,
  value,
  unit,
  caption,
  status,
  size = "md",
  dataTestId,
  className = "",
}: ReadoutDisplayProps) {
  const { isRtl } = useI18n();
  const valueSizeClass =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
        ? "text-base sm:text-lg"
        : "text-xl sm:text-2xl";

  return (
    <div
      data-testid={dataTestId}
      className={`metra-readout px-3.5 py-2.5 flex flex-col gap-1 ${className}`.trim()}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        {status ? <MicroLedStatus status={status} textClassName="text-readout-muted" /> : null}
        <span className="text-[11px] font-medium text-readout-muted truncate">
          {renderBidiProse(label, isRtl)}
        </span>
      </div>
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <TechValue
          className={`${valueSizeClass} min-w-0 overflow-x-auto overflow-y-hidden leading-tight py-0.5 whitespace-nowrap metra-scrollbar font-semibold tracking-tight text-readout-ink`}
        >
          {value}
        </TechValue>
        {unit ? (
          <TechValue className="text-xs font-medium text-readout-muted shrink-0 whitespace-nowrap">
            {renderScientificSymbol(unit)}
          </TechValue>
        ) : null}
      </div>
      {caption ? (
        <p className="text-[11px] leading-relaxed text-readout-subtle">
          {renderBidiProse(caption, isRtl)}
        </p>
      ) : null}
    </div>
  );
}
