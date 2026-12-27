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
  const len = value.length;
  const valueSizeClass =
    size === "lg"
      ? len > 30
        ? "text-sm sm:text-base"
        : len > 22
          ? "text-base sm:text-lg"
          : len > 14
            ? "text-lg sm:text-2xl"
            : "text-2xl sm:text-3xl"
      : size === "sm"
        ? len > 22
          ? "text-xs sm:text-sm"
          : "text-base sm:text-lg"
        : len > 24
          ? "text-sm sm:text-base"
          : len > 16
            ? "text-base sm:text-lg"
            : "text-xl sm:text-2xl";

  return (
    <div
      data-testid={dataTestId}
      className={`metra-readout px-3.5 py-2.5 flex flex-col justify-start gap-1 ${className}`.trim()}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        {status ? <MicroLedStatus status={status} textClassName="text-readout-muted" /> : null}
        <span className="text-[11px] font-medium text-readout-muted truncate">
          {renderBidiProse(label, isRtl)}
        </span>
      </div>
      <div className="flex min-w-0 items-baseline justify-start">
        <div dir="ltr" className="inline-flex max-w-full min-w-0 items-baseline gap-1.5">
          <TechValue
            className={`${valueSizeClass} block min-w-0 flex-1 overflow-x-auto overflow-y-hidden leading-tight pt-0.5 pb-1 whitespace-nowrap metra-scrollbar font-semibold tracking-tight text-readout-ink`}
          >
            {value}
          </TechValue>
          {unit ? (
            <TechValue className="text-xs font-medium text-readout-muted shrink-0 whitespace-nowrap">
              {renderScientificSymbol(unit)}
            </TechValue>
          ) : null}
        </div>
      </div>
      {caption ? (
        <p className="mt-auto pt-0.5 text-[11px] leading-relaxed text-readout-subtle">
          {renderBidiProse(caption, isRtl)}
        </p>
      ) : null}
    </div>
  );
}
