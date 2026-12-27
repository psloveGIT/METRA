import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  renderBidiProse,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import type { IsaLetterSpec } from "@metra/engineering-core/instrumentation";
import {
  parseIsa51Tag,
  parseKksCode,
  resolveIsaSucceedingRole,
} from "@metra/engineering-core/instrumentation";
import {
  findIsaLetter,
  findKksEquipment,
  findKksSystem,
  ISA51_REF,
  KKS_REF,
  SIL_REF,
  VALIDATED_ISA51_LETTERS,
  VALIDATED_SIL_LEVELS,
} from "@metra/standards-data/instrumentation";
import { useMemo } from "react";
import { INSTRUMENTATION_COPY } from "./copy";

export interface TagsFormState {
  readonly isaInput: string;
  readonly kksInput: string;
}

export interface TagsSilTabProps {
  readonly form: TagsFormState;
  readonly onChange: (patch: Partial<TagsFormState>) => void;
}

type IndexedIsa = IsaLetterSpec & { readonly id: string };

function renderLocalizedRange(rangeText: string, isRtl: boolean) {
  if (!isRtl) {
    return <TechValue>{rangeText}</TechValue>;
  }
  const parts = rangeText.split(/\s+to\s+/);
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return <TechValue>{rangeText}</TechValue>;
  }
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <TechValue>{parts[0]}</TechValue>
      <span className="text-ink-muted">تا</span>
      <TechValue>{parts[1]}</TechValue>
    </span>
  );
}

export function TagsSilTab({ form, onChange }: TagsSilTabProps) {
  const { t, isRtl } = useI18n();
  const copy = INSTRUMENTATION_COPY.tags;

  const isaParsed = useMemo(
    () => (form.isaInput.trim() === "" ? null : parseIsa51Tag(form.isaInput)),
    [form.isaInput],
  );
  const kksParsed = useMemo(
    () => (form.kksInput.trim() === "" ? null : parseKksCode(form.kksInput)),
    [form.kksInput],
  );

  const isaRows: readonly IndexedIsa[] = useMemo(
    () => VALIDATED_ISA51_LETTERS.map((l) => ({ ...l, id: `isa-${l.letter}` })),
    [],
  );

  const isaColumns: readonly EngineeringTableColumn<IndexedIsa>[] = useMemo(
    () => [
      {
        id: "letter",
        header: isRtl ? "حرف" : "Letter",
        nowrap: true,
        widthClass: "w-[10%]",
        sortValue: (r) => r.letter,
        render: (r) => <TechValue className="font-bold text-accent">{r.letter}</TechValue>,
      },
      {
        id: "first",
        header: isRtl ? "حرف اول (متغیر)" : "1st Letter (Variable)",
        widthClass: "w-[30%]",
        render: (r) => <span>{renderBidiProse(t(r.firstMeaning), isRtl)}</span>,
      },
      {
        id: "readout",
        header: isRtl ? "تابع نمایش/پاسیو" : "Readout / Passive",
        widthClass: "w-[30%]",
        render: (r) => (
          <span className="text-ink-muted">
            {r.readoutFunction ? renderBidiProse(t(r.readoutFunction), isRtl) : "—"}
          </span>
        ),
      },
      {
        id: "output",
        header: isRtl ? "تابع خروجی/اکتیو" : "Output / Active",
        widthClass: "w-[30%]",
        render: (r) => (
          <span className="text-ink-muted">
            {r.outputFunction ? renderBidiProse(t(r.outputFunction), isRtl) : "—"}
          </span>
        ),
      },
    ],
    [isRtl, t],
  );

  const kksSys = kksParsed ? findKksSystem(kksParsed.systemKey) : undefined;
  const kksEq = kksParsed ? findKksEquipment(kksParsed.equipmentKey) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard
          code="ISA-5.1"
          title={t(copy.isaTitle)}
          headerAction={<StandardBadge refData={ISA51_REF} />}
        >
          <UnitInput
            inputTestId="inst-isa-input"
            label={t(copy.isaInput)}
            value={form.isaInput}
            onChange={(v) => onChange({ isaInput: v })}
            placeholder="PT-101A"
            inputMode="text"
            error={
              form.isaInput.trim() !== "" && !isaParsed
                ? isRtl
                  ? "فرمت تگ ISA-5.1 نامعتبر است (مثال: PT-101A یا FIC-204)."
                  : "Invalid ISA-5.1 tag format (e.g. PT-101A, FIC-204)."
                : undefined
            }
          />
          {isaParsed ? (
            <div
              data-testid="inst-isa-result"
              className="mt-3 flex flex-col gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <TechValue className="font-bold text-accent">{isaParsed.raw}</TechValue>
                <MicroLedStatus
                  status="nominal"
                  label={`Loop ${isaParsed.loopNumber}${isaParsed.suffix ?? ""}`}
                />
              </div>
              <p>
                <TechValue className="font-semibold text-ink">{isaParsed.firstLetter}</TechValue> —{" "}
                {findIsaLetter(isaParsed.firstLetter)
                  ? t(findIsaLetter(isaParsed.firstLetter)?.firstMeaning ?? { en: "—", fa: "—" })
                  : "—"}
              </p>
              {isaParsed.modifierLetter ? (
                <p className="text-ink-muted">
                  <TechValue className="font-semibold text-ink">
                    {isaParsed.modifierLetter}
                  </TechValue>{" "}
                  —{" "}
                  {t(
                    findIsaLetter(isaParsed.modifierLetter)?.firstModifier ?? {
                      en: "Modifier",
                      fa: "اصلاح‌گر",
                    },
                  )}
                </p>
              ) : null}
              {isaParsed.succeedingLetters
                .reduce<{ key: string; ch: string }[]>((acc, ch) => {
                  const count = acc.filter((item) => item.ch === ch).length;
                  acc.push({ key: `${ch}-${count}`, ch });
                  return acc;
                }, [])
                .map(({ key, ch }, idx) => {
                  const spec = findIsaLetter(ch);
                  const role = resolveIsaSucceedingRole(ch, idx, isaParsed.succeedingLetters);
                  const desc =
                    role === "modifier"
                      ? (spec?.succeedingModifier ?? spec?.outputFunction ?? spec?.readoutFunction)
                      : role === "readout"
                        ? (spec?.readoutFunction ??
                          spec?.outputFunction ??
                          spec?.succeedingModifier)
                        : (spec?.outputFunction ??
                          spec?.readoutFunction ??
                          spec?.succeedingModifier);
                  return (
                    <p key={key} className="text-ink-muted">
                      <TechValue className="font-semibold text-ink">{ch}</TechValue> —{" "}
                      {desc ? t(desc) : isRtl ? "تابع فرعی" : "Succeeding function"}
                    </p>
                  );
                })}
            </div>
          ) : null}
        </SurfaceCard>

        <SurfaceCard
          code="KKS"
          title={t(copy.kksTitle)}
          headerAction={<StandardBadge refData={KKS_REF} />}
        >
          <UnitInput
            inputTestId="inst-kks-input"
            label={t(copy.kksInput)}
            value={form.kksInput}
            onChange={(v) => onChange({ kksInput: v })}
            placeholder="10LBA10AA001"
            inputMode="text"
            error={
              form.kksInput.trim() !== "" && !kksParsed
                ? isRtl
                  ? "فرمت کد KKS نامعتبر است (مثال: 10LBA10AA001)."
                  : "Invalid KKS code format (e.g. 10LBA10AA001)."
                : undefined
            }
          />
          {kksParsed ? (
            <div
              data-testid="inst-kks-result"
              className="mt-3 flex flex-col gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <TechValue className="font-bold text-accent">{kksParsed.raw}</TechValue>
                <MicroLedStatus status="nominal" label="VGB-B 105" />
              </div>
              <p>
                <strong className="text-ink">{isRtl ? "واحد:" : "Unit:"}</strong>{" "}
                <TechValue>{kksParsed.unitPrefix || "—"}</TechValue>
              </p>
              <p>
                <strong className="text-ink">{isRtl ? "سیستم:" : "System:"}</strong>{" "}
                <TechValue>{`${kksParsed.systemKey}${kksParsed.systemNum}`}</TechValue> —{" "}
                {kksSys ? t(kksSys.title) : isRtl ? "خارج از فهرست" : "Custom system key"}
              </p>
              <p>
                <strong className="text-ink">{isRtl ? "تجهیز:" : "Equipment:"}</strong>{" "}
                <TechValue>{`${kksParsed.equipmentKey}${kksParsed.equipmentNum}`}</TechValue> —{" "}
                {kksEq ? t(kksEq.title) : isRtl ? "خارج از فهرست" : "Custom equipment key"}
              </p>
            </div>
          ) : null}
        </SurfaceCard>
      </div>

      <SurfaceCard
        code="IEC 61508"
        title={t(copy.silTitle)}
        headerAction={<StandardBadge refData={SIL_REF} />}
      >
        <div className="overflow-x-auto metra-scrollbar rounded-[var(--radius-control)] metra-border border-border">
          <table className="w-full min-w-[560px] table-fixed text-xs">
            <thead className="bg-surface-recessed text-ink-muted metra-border-b border-border">
              <tr>
                <th className="w-[10%] px-3 py-2 text-start font-medium">SIL</th>
                <th className="w-[18%] px-3 py-2 text-start font-medium">
                  {renderBidiProse(isRtl ? "میانگین PFD_avg" : "PFD_avg (Low Demand)", isRtl)}
                </th>
                <th className="w-[16%] px-3 py-2 text-start font-medium">RRF</th>
                <th className="w-[20%] px-3 py-2 text-start font-medium">
                  {renderBidiProse(isRtl ? "نرخ PFH (1/h)" : "PFH (High Demand, 1/h)", isRtl)}
                </th>
                <th className="w-[36%] px-3 py-2 text-start font-medium">
                  {isRtl ? "معماری متداول" : "Typical Architecture"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {VALIDATED_SIL_LEVELS.map((row) => (
                <tr key={row.sil} className="hover:bg-surface-elevated">
                  <td className="px-3 py-2">
                    <TechValue className="font-bold text-accent">{row.sil}</TechValue>
                  </td>
                  <td className="px-3 py-2">{renderLocalizedRange(row.pfdAvgRange, isRtl)}</td>
                  <td className="px-3 py-2">{renderLocalizedRange(row.rrfRange, isRtl)}</td>
                  <td className="px-3 py-2">{renderLocalizedRange(row.pfhRange, isRtl)}</td>
                  <td className="px-3 py-2 text-ink-muted">
                    {renderBidiProse(t(row.architectureNote), isRtl)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="ISA-TBL"
        title={t(copy.isaTableTitle)}
        headerAction={<StandardBadge refData={ISA51_REF} />}
      >
        <EngineeringTable
          rows={isaRows}
          columns={isaColumns}
          searchTextForRow={(r) =>
            `${r.letter} ${r.firstMeaning.en} ${r.firstMeaning.fa} ${r.readoutFunction?.en ?? ""} ${r.outputFunction?.en ?? ""}`
          }
        />
      </SurfaceCard>
    </div>
  );
}
