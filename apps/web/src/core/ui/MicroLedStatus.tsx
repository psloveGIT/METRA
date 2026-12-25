import { useI18n } from "@core/i18n/useI18n";
import { renderBidiProse } from "./BidiText";

export type MicroLedTone = "nominal" | "warning" | "limit" | "idle";

export interface MicroLedStatusProps {
  readonly status?: MicroLedTone;
  readonly label?: string;
  readonly pulse?: boolean;
  readonly textClassName?: string;
  readonly className?: string;
}

const DOT_STYLES: Record<MicroLedTone, string> = {
  nominal: "bg-status-ok",
  warning: "bg-status-warn",
  limit: "bg-status-danger",
  idle: "bg-status-idle",
};

export function MicroLedStatus({
  status = "nominal",
  label,
  pulse = false,
  textClassName = "text-ink-muted",
  className = "",
}: MicroLedStatusProps) {
  const { isRtl } = useI18n();

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs ${textClassName} ${className}`.trim()}
    >
      <span className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center">
        {pulse && (
          <span
            aria-hidden="true"
            className={`absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full opacity-55 ${DOT_STYLES[status]}`}
          />
        )}
        <span
          aria-hidden="true"
          className={`relative inline-flex h-2 w-2 rounded-full ${DOT_STYLES[status]}`}
        />
      </span>
      {label ? <span>{renderBidiProse(label, isRtl)}</span> : null}
    </span>
  );
}
