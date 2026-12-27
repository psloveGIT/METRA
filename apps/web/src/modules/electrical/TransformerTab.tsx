import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import {
  evaluateTransformerParallel,
  type TransformerVectorGroup,
} from "@metra/engineering-core/electrical";
import { TRANSFORMER_REF, VALIDATED_VECTOR_GROUPS } from "@metra/standards-data/electrical";
import { useMemo } from "react";
import { TransformerVectorClockSvg } from "./TransformerVectorClockSvg";

export interface TransformerTabProps {
  readonly selectedCode: string;
  readonly compareCode: string;
  readonly onSelectCode: (code: string) => void;
  readonly onCompareCode: (code: string) => void;
}

type IndexedVg = TransformerVectorGroup & { readonly id: string };

function formatClockShift(clockNumber: number, phaseShiftDeg: number, isRtl: boolean): string {
  if (clockNumber === 0) {
    return isRtl ? "0h (0° هم‌فاز)" : "0h (0° in-phase)";
  }
  if (clockNumber === 11) {
    return isRtl
      ? `11h (${phaseShiftDeg}° تأخر / +30° تقدم)`
      : `11h (${phaseShiftDeg}° lag / +30° lead)`;
  }
  return isRtl
    ? `${clockNumber}h (${phaseShiftDeg}° تأخر)`
    : `${clockNumber}h (${phaseShiftDeg}° lag)`;
}

export function TransformerTab({
  selectedCode,
  compareCode,
  onSelectCode,
  onCompareCode,
}: TransformerTabProps) {
  const { t, isRtl } = useI18n();

  const selected =
    VALIDATED_VECTOR_GROUPS.find((v) => v.code === selectedCode) ?? VALIDATED_VECTOR_GROUPS[0];
  const compared =
    VALIDATED_VECTOR_GROUPS.find((v) => v.code === compareCode) ?? VALIDATED_VECTOR_GROUPS[2];

  const parallelEval =
    selected && compared ? evaluateTransformerParallel(selected, compared) : null;

  const rows: readonly IndexedVg[] = useMemo(
    () => VALIDATED_VECTOR_GROUPS.map((v) => ({ ...v, id: `vg-${v.code}` })),
    [],
  );

  const columns: readonly EngineeringTableColumn<IndexedVg>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "کد برداری" : "Vector Group",
        nowrap: true,
        render: (r) => (
          <button
            type="button"
            onClick={() => onSelectCode(r.code)}
            className="font-semibold text-accent hover:underline cursor-pointer"
          >
            <TechValue>{r.code}</TechValue>
          </button>
        ),
      },
      {
        id: "clock",
        header: isRtl ? "ساعت" : "Clock",
        align: "center",
        nowrap: true,
        render: (r) =>
          isRtl ? (
            <span className="tabular-nums text-xs">
              {renderBidiProse(formatClockShift(r.clockNumber, r.phaseShiftDeg, true), true)}
            </span>
          ) : (
            <TechValue>{formatClockShift(r.clockNumber, r.phaseShiftDeg, false)}</TechValue>
          ),
      },
      {
        id: "group",
        header: isRtl ? "گروه پارالل" : "Parallel Grp",
        align: "center",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold">{r.parallelGroup}</TechValue>,
      },
      {
        id: "neutral",
        header: isRtl ? "نول" : "Neutral",
        align: "center",
        nowrap: true,
        render: (r) => (
          <span>{r.neutralAvailable ? (isRtl ? "دارد" : "Yes") : isRtl ? "ندارد" : "No"}</span>
        ),
      },
      {
        id: "app",
        header: isRtl ? "کاربرد صنعتی" : "Typical Application",
        render: (r) => (
          <span className="text-ink-muted">{renderBidiProse(t(r.application), isRtl)}</span>
        ),
      },
    ],
    [isRtl, onSelectCode, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="IEC 60076"
        title={
          isRtl
            ? "گروه‌بندی برداری ترانسفورماتور و نمودار ساعت فاز"
            : "Transformer Vector Groups & Phase Clock"
        }
        subtitle={
          isRtl
            ? "بررسی زاویه اختلاف فاز و سازگاری اتصال موازی (Parallel Operation)"
            : "Inspect angular phase displacement and parallel-operation group compatibility"
        }
        headerAction={<StandardBadge refData={TRANSFORMER_REF} />}
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-center">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-ink-muted">
                  {isRtl ? "ترانسفورماتور ۱" : "Transformer A"}
                </span>
                <select
                  value={selected?.code ?? "Dyn11"}
                  onChange={(e) => onSelectCode(e.target.value)}
                  data-testid="elec-vg-select-a"
                  className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink font-mono"
                >
                  {VALIDATED_VECTOR_GROUPS.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.code}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-ink-muted">
                  {isRtl ? "ترانسفورماتور ۲ (بررسی پارالل)" : "Transformer B (Parallel Check)"}
                </span>
                <select
                  value={compared?.code ?? "Yd11"}
                  onChange={(e) => onCompareCode(e.target.value)}
                  data-testid="elec-vg-select-b"
                  className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink font-mono"
                >
                  {VALIDATED_VECTOR_GROUPS.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.code}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {selected ? (
              <div className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <TechValue className="text-sm font-bold text-accent">{selected.code}</TechValue>
                  <TechValue className="text-[11px] text-ink-muted">
                    {`Group ${selected.parallelGroup}`}
                  </TechValue>
                </div>
                <p>
                  <strong>{isRtl ? "فشار قوی (HV):" : "HV Winding:"}</strong>{" "}
                  {renderBidiProse(t(selected.hvConnection), isRtl)}
                </p>
                <p>
                  <strong>{isRtl ? "فشار ضعیف (LV):" : "LV Winding:"}</strong>{" "}
                  {renderBidiProse(t(selected.lvConnection), isRtl)}
                </p>
                <p className="text-ink-muted">{renderBidiProse(t(selected.application), isRtl)}</p>
              </div>
            ) : null}

            {selected && compared && parallelEval ? (
              <div
                data-testid="elec-parallel-result"
                className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3"
              >
                <MicroLedStatus
                  status={parallelEval.tone}
                  textClassName="font-medium text-ink"
                  label={
                    parallelEval.verdict === "direct"
                      ? isRtl
                        ? `پارالل مستقیم مجاز (${selected.code} و ${compared.code} هم‌ساعت ${selected.clockNumber}h، اختلاف فاز 0° — مشروط به هم‌نسبت ولتاژ و U_k%).`
                        : `Direct parallel allowed (${selected.code} & ${compared.code} share Clock ${selected.clockNumber}h, 0° shift; match ratio & U_k%).`
                      : parallelEval.verdict === "conditional-cyclic"
                        ? isRtl
                          ? `هشدار — نیاز به تغییر چرخه‌ای فاز ثانویه (${selected.code} و ${compared.code} دارای اختلاف فاز ${parallelEval.angleDiffDeg}° هستند؛ اتصال مستقیم U-U/V-V/W-W باعث اتصال کوتاه می‌شود! جابه‌جایی چرخه‌ای ترمینال‌های LV الزامی است).`
                          : `Conditional — cyclic LV re-phasing required (${selected.code} & ${compared.code} differ by ${parallelEval.angleDiffDeg}°; DO NOT connect U-U/V-V/W-W directly — short-circuit hazard! Transpose LV terminals cyclically a→b→c).`
                        : parallelEval.verdict === "conditional-swap"
                          ? isRtl
                            ? `مشروط — نیاز به تعویض دو فاز در هر دو طرف (${selected.code} گروه ${selected.parallelGroup} و ${compared.code} گروه ${compared.parallelGroup}؛ فقط با جابه‌جایی زوج فاز در HV و LV قابل پارالل است).`
                            : `Conditional — dual-side phase-pair swap required (${selected.code} Group ${selected.parallelGroup} & ${compared.code} Group ${compared.parallelGroup}; swap two phase terminals on BOTH HV and LV sides).`
                          : isRtl
                            ? `ناسازگار برای پارالل (${selected.code} گروه ${selected.parallelGroup} و ${compared.code} گروه ${compared.parallelGroup} در خانواده‌های برداری متفاوت هستند).`
                            : `Incompatible for paralleling (${selected.code} Group ${selected.parallelGroup} & ${compared.code} Group ${compared.parallelGroup} belong to incompatible vector families).`
                  }
                />
              </div>
            ) : null}
          </div>

          {selected ? (
            <TransformerVectorClockSvg
              code={selected.code}
              clockNumber={selected.clockNumber}
              phaseShiftDeg={selected.phaseShiftDeg}
            />
          ) : null}
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="VG-CAT"
        title={
          isRtl ? "فهرست گروه‌های برداری استاندارد IEC 60076-1" : "IEC 60076-1 Vector Group Matrix"
        }
        headerAction={<StandardBadge refData={TRANSFORMER_REF} />}
      >
        <EngineeringTable
          rows={rows}
          columns={columns}
          searchTextForRow={(r) =>
            `${r.code} ${r.parallelGroup} ${r.application.en} ${r.application.fa}`
          }
        />
      </SurfaceCard>
    </div>
  );
}
