import { MicroLedStatus, type MicroLedTone } from "./MicroLedStatus";
import { TechValue } from "./TechValue";

export interface ReadoutDisplayProps {
  readonly label: string;
  readonly value: string;
  readonly unit?: string;
  readonly caption?: string;
  readonly status?: MicroLedTone;
  readonly size?: "sm" | "md" | "lg";
  readonly className?: string;
}

export function ReadoutDisplay({
  label,
  value,
  unit,
  caption,
  status,
  size = "md",
  className = "",
}: ReadoutDisplayProps) {
  const valueSizeClass =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
        ? "text-base sm:text-lg"
        : "text-xl sm:text-2xl";

  return (
    <div className={`metra-readout px-3.5 py-2.5 flex flex-col gap-1 ${className}`.trim()}>
      <div className="flex items-center gap-1.5 min-w-0">
        {status ? <MicroLedStatus status={status} textClassName="text-readout-muted" /> : null}
        <span className="text-[11px] font-medium text-readout-muted truncate">{label}</span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <TechValue className={`${valueSizeClass} font-semibold tracking-tight text-readout-ink`}>
          {value}
        </TechValue>
        {unit ? (
          <TechValue className="text-xs font-medium text-readout-muted shrink-0">{unit}</TechValue>
        ) : null}
      </div>
      {caption ? (
        <p className="text-[11px] leading-relaxed text-readout-subtle">{caption}</p>
      ) : null}
    </div>
  );
}
