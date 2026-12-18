import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute } from "@core/router/useHashRoute";
import {
  type AnyStandardReference,
  type BilingualText,
  toPersianDigits,
} from "@metra/engineering-core";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { renderBidiProse } from "./BidiText";
import { MicroLedStatus } from "./MicroLedStatus";
import { StandardBadge } from "./StandardBadge";
import { SurfaceCard } from "./SurfaceCard";
import { TechValue } from "./TechValue";

export interface ModuleBlueprintViewProps {
  readonly code: string;
  readonly phase: number;
  readonly title: BilingualText;
  readonly subtitle: BilingualText;
  readonly capabilities: readonly BilingualText[];
  readonly standards: readonly AnyStandardReference[];
}

export function ModuleBlueprintView({
  code,
  phase,
  title,
  subtitle,
  capabilities,
  standards,
}: ModuleBlueprintViewProps) {
  const { t, dict, isRtl } = useI18n();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const localizedPhase = isRtl ? `فاز ${toPersianDigits(String(phase))}` : `Phase ${phase}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigateToRoute("/")}
          className="metra-transition metra-control-border border-border bg-surface hover:border-border-strong text-ink inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium cursor-pointer"
        >
          <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t(dict.nav.backToDashboard)}</span>
        </button>
        <MicroLedStatus
          status="idle"
          label={`${t(dict.blueprint.scheduledFor)} ${
            isRtl ? toPersianDigits(String(phase)) : String(phase)
          }`}
        />
      </div>

      <SurfaceCard
        code={code}
        title={t(title)}
        subtitle={t(subtitle)}
        calibrationTicks
        headerAction={
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-2.5 py-1 text-xs font-medium text-ink-muted">
            <Layers className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {isRtl ? (
              <span className="tabular-nums">{localizedPhase}</span>
            ) : (
              <TechValue>{`PHASE ${phase}`}</TechValue>
            )}
          </span>
        }
      >
        <p className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2.5 text-xs leading-relaxed text-ink-muted">
          {t(dict.blueprint.zeroCouplingNote)}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3.5">
            <h3 className="text-xs font-semibold text-ink">
              {t(dict.blueprint.plannedCapabilities)}
            </h3>
            <ul className="mt-2.5 flex flex-col gap-2 text-xs leading-relaxed text-ink-muted">
              {capabilities.map((cap) => (
                <li key={cap.en} className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{renderBidiProse(t(cap), isRtl)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3.5">
            <h3 className="text-xs font-semibold text-ink">
              {t(dict.blueprint.governingStandards)}
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {standards.map((refData) => (
                <StandardBadge key={`${refData.standard}-${refData.edition}`} refData={refData} />
              ))}
            </div>
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
