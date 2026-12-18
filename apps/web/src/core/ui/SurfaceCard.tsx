import { useI18n } from "@core/i18n/useI18n";
import type { ReactNode } from "react";
import { renderBidiProse } from "./BidiText";
import { TechValue } from "./TechValue";

export interface SurfaceCardProps {
  readonly title?: string;
  readonly subtitle?: string;
  readonly code?: string;
  readonly headerAction?: ReactNode;
  readonly variant?: "default" | "elevated" | "flat" | "interactive";
  readonly calibrationTicks?: boolean;
  readonly glass?: boolean;
  readonly onClick?: () => void;
  readonly className?: string;
  readonly children: ReactNode;
}

export function SurfaceCard({
  title,
  subtitle,
  code,
  headerAction,
  variant = "default",
  calibrationTicks = false,
  glass = true,
  onClick,
  className = "",
  children,
}: SurfaceCardProps) {
  const { isRtl } = useI18n();
  const baseSurface =
    variant === "elevated"
      ? "metra-surface-elevated"
      : variant === "flat"
        ? "bg-surface-recessed metra-border border-border rounded-[var(--radius-card)]"
        : "metra-surface";

  const glassClass = glass && variant !== "flat" ? "metra-glass-layer" : "";
  const ticksClass = calibrationTicks ? "metra-ticks" : "";
  const cadFrameClass = variant !== "flat" ? "metra-cad-frame" : "";
  const interactiveClass =
    variant === "interactive" || onClick
      ? "metra-transition hover:border-border-strong text-start w-full"
      : "";

  const hasHeader = Boolean(title || subtitle || code || headerAction);

  return (
    <section
      className={`relative ${baseSurface} ${glassClass} ${cadFrameClass} ${interactiveClass} ${className}`.trim()}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={title ?? code ?? "Select"}
          className="absolute inset-0 z-0 cursor-pointer rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        />
      ) : null}
      <div
        className={`flex h-full flex-col p-4 ${ticksClass} ${
          onClick ? "relative z-10 pointer-events-none" : ""
        }`.trim()}
      >
        {hasHeader && (
          <header className="mb-3 flex flex-wrap items-start justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {code ? (
                  <span className="inline-flex items-center rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-1.5 py-0.5 text-[11px] font-medium text-accent">
                    <TechValue>{code}</TechValue>
                  </span>
                ) : null}
                {title ? (
                  <h3 className="text-sm font-semibold text-ink sm:text-base">
                    {renderBidiProse(title, isRtl)}
                  </h3>
                ) : null}
              </div>
              {subtitle ? (
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {renderBidiProse(subtitle, isRtl)}
                </p>
              ) : null}
            </div>
            {headerAction ? (
              <div className={`min-w-0 max-w-full ${onClick ? "pointer-events-auto" : ""}`.trim()}>
                {headerAction}
              </div>
            ) : null}
          </header>
        )}
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </section>
  );
}
