import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  MicroLedStatus,
  ReadoutDisplay,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  CABLING_STANDARD_REF,
  type CableSizeEntry,
  type ConductorMaterial,
  calculateCableSizing,
  type InstallationMethod,
  type InsulationType,
  type IsiriCableCrossRef,
  type NecAmpacityRow,
} from "@metra/engineering-core/electrical";
import {
  CABLE_REF,
  ISIRI_CABLE_REF,
  NEC_CABLE_REF,
  VALIDATED_AIR_TEMP,
  VALIDATED_CONDUIT_FILL,
  VALIDATED_GROUND_TEMP,
  VALIDATED_GROUPING,
  VALIDATED_IEC_CABLES,
  VALIDATED_ISIRI_CABLES,
  VALIDATED_NEC_AMPACITY,
} from "@metra/standards-data/electrical";
import { useMemo } from "react";
import { ELECTRICAL_COPY } from "./copy";

export type CableSubTab = "sizer" | "isiri" | "nec";

export interface CableFormState {
  readonly subTab: CableSubTab;
  readonly system: "3ph" | "1ph" | "dc";
  readonly material: ConductorMaterial;
  readonly insulation: InsulationType;
  readonly method: InstallationMethod;
  readonly currentA: string;
  readonly lengthM: string;
  readonly voltageV: string;
  readonly powerFactor: string;
  readonly ambientC: string;
  readonly circuitsCount: string;
  readonly maxDropPct: string;
}

export interface CableSizingTabProps {
  readonly form: CableFormState;
  readonly onChange: (patch: Partial<CableFormState>) => void;
  readonly initialQuery?: string;
  readonly initialNecQuery?: string;
}

type IndexedCable = CableSizeEntry & { readonly id: string };
type IndexedNec = NecAmpacityRow & { readonly id: string };

function buildCableCompareItem(row: IndexedCable): ComparisonCandidate {
  return {
    id: `cable-${row.sizeMm2}`,
    moduleId: "electrical",
    code: `${row.sizeMm2} mm²`,
    title: {
      fa: `کابل قدرت ${row.sizeMm2} mm² (IEC 60364-5-52)`,
      en: `Power Cable ${row.sizeMm2} mm² (IEC 60364-5-52)`,
    },
    standardRef: CABLE_REF,
    properties: [
      {
        key: "cuR20",
        label: { fa: "مقاومت مس R₂₀ (Ω/km)", en: "Cu R₂₀ (Ω/km)" },
        value: row.cuR20OhmKm,
        isCode: true,
      },
      {
        key: "alR20",
        label: { fa: "مقاومت آلومینیوم R₂₀ (Ω/km)", en: "Al R₂₀ (Ω/km)" },
        value: row.alR20OhmKm ?? "—",
        isCode: true,
      },
      {
        key: "pvcC",
        label: { fa: "مس PVC سه‌فاز روش C (A)", en: "Cu PVC 3ph Method C (A)" },
        value: row.cuPvc3.C,
        isCode: true,
      },
      {
        key: "xlpeC",
        label: { fa: "مس XLPE سه‌فاز روش C (A)", en: "Cu XLPE 3ph Method C (A)" },
        value: row.cuXlpe3.C,
        isCode: true,
      },
      {
        key: "xlpeD1",
        label: { fa: "مس XLPE سه‌فاز دفنی D1 (A)", en: "Cu XLPE 3ph Method D1 (A)" },
        value: row.cuXlpe3.D1,
        isCode: true,
      },
      {
        key: "xlpeE",
        label: { fa: "مس XLPE سه‌فاز سینی E (A)", en: "Cu XLPE 3ph Method E (A)" },
        value: row.cuXlpe3.E,
        isCode: true,
      },
    ],
  };
}

export function CableSizingTab({
  form,
  onChange,
  initialQuery,
  initialNecQuery,
}: CableSizingTabProps) {
  const { t, isRtl } = useI18n();
  const errs = ELECTRICAL_COPY.errors;

  const sizing = useMemo(() => {
    if (form.currentA.trim() === "" || form.lengthM.trim() === "" || form.voltageV.trim() === "") {
      return { idle: true as const };
    }
    const res = calculateCableSizing(
      {
        system: form.system,
        material: form.material,
        insulation: form.insulation,
        method: form.method,
        currentA: form.currentA,
        lengthM: form.lengthM,
        voltageV: form.voltageV,
        powerFactor: form.powerFactor,
        ambientC: form.ambientC,
        circuitsCount: form.circuitsCount,
        maxDropPct: form.maxDropPct,
      },
      VALIDATED_IEC_CABLES,
      VALIDATED_AIR_TEMP,
      VALIDATED_GROUND_TEMP,
      VALIDATED_GROUPING,
    );
    return { idle: false as const, res };
  }, [form]);

  const errorCode = !sizing.idle && !sizing.res.ok ? sizing.res.error : undefined;
  const errorField = !sizing.idle && !sizing.res.ok ? sizing.res.field : undefined;
  const errorMsg =
    errorCode === "ambient-out-of-range"
      ? t(errs.ambientOor)
      : errorCode === "circuits-out-of-range"
        ? t(errs.circuitsOor)
        : errorCode === "invalid-pf"
          ? t(errs.invalidPf)
          : errorCode === "must-be-positive"
            ? t(errs.mustBePositive)
            : errorCode === "invalid-number"
              ? t(errs.invalidNumber)
              : undefined;

  const handleMethodChange = (nextMethod: InstallationMethod) => {
    if (nextMethod === "D1" && form.ambientC.trim() === "30") {
      onChange({ method: nextMethod, ambientC: "20" });
    } else if (nextMethod !== "D1" && form.method === "D1" && form.ambientC.trim() === "20") {
      onChange({ method: nextMethod, ambientC: "30" });
    } else {
      onChange({ method: nextMethod });
    }
  };

  const cableRows: readonly IndexedCable[] = useMemo(
    () => VALIDATED_IEC_CABLES.map((c) => ({ ...c, id: `iec-${c.sizeMm2}` })),
    [],
  );

  const cableColumns: readonly EngineeringTableColumn<IndexedCable>[] = useMemo(
    () => [
      {
        id: "size",
        header: isRtl ? "مقطع (mm²)" : "Size (mm²)",
        align: "end",
        nowrap: true,
        sortValue: (r) => r.sizeMm2,
        render: (r) => (
          <TechValue className="font-semibold text-accent">
            {`${r.sizeMm2}${r.singleCoreOnlyNote ? "*" : ""}`}
          </TechValue>
        ),
      },
      {
        id: "r20",
        header: isRtl ? "Cu R₂₀ (Ω/km)" : "Cu R₂₀ (Ω/km)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.cuR20OhmKm}</TechValue>,
      },
      {
        id: "pvcC",
        header: "PVC C (A)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.cuPvc3.C}</TechValue>,
      },
      {
        id: "xlpeC",
        header: "XLPE C (A)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold">{r.cuXlpe3.C}</TechValue>,
      },
      {
        id: "xlpeD1",
        header: "XLPE D1 (A)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.cuXlpe3.D1}</TechValue>,
      },
      {
        id: "xlpeE",
        header: "XLPE E (A)",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.cuXlpe3.E}</TechValue>,
      },
    ],
    [isRtl],
  );

  const isiriColumns: readonly EngineeringTableColumn<IsiriCableCrossRef>[] = useMemo(
    () => [
      {
        id: "din",
        header: isRtl ? "کد متداول" : "Code",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold text-accent">{r.dinCode}</TechValue>,
      },
      {
        id: "isiri",
        header: "ISIRI",
        nowrap: true,
        render: (r) => <TechValue>{r.isiriStd}</TechValue>,
      },
      {
        id: "iec",
        header: "IEC",
        nowrap: true,
        render: (r) => <TechValue>{r.iecStd}</TechValue>,
      },
      {
        id: "voltage",
        header: isRtl ? "ولتاژ" : "Voltage",
        nowrap: true,
        render: (r) => <TechValue>{r.voltageRating}</TechValue>,
      },
      {
        id: "construction",
        header: isRtl ? "ساختار" : "Construction",
        render: (r) => <span>{renderBidiProse(t(r.construction), isRtl)}</span>,
      },
    ],
    [isRtl, t],
  );

  const necRows: readonly IndexedNec[] = useMemo(
    () => VALIDATED_NEC_AMPACITY.map((r) => ({ ...r, id: `nec-${r.sizeAwg}` })),
    [],
  );

  const necColumns: readonly EngineeringTableColumn<IndexedNec>[] = useMemo(
    () => [
      {
        id: "awg",
        header: "AWG / kcmil",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold text-accent">{r.sizeAwg}</TechValue>,
      },
      {
        id: "mm2",
        header: "mm²",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.areaMm2}</TechValue>,
      },
      {
        id: "cu60",
        header: "Cu 60 °C",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.cu60A}</TechValue>,
      },
      {
        id: "cu75",
        header: "Cu 75 °C",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold">{r.cu75A}</TechValue>,
      },
      {
        id: "cu90",
        header: "Cu 90 °C",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.cu90A}</TechValue>,
      },
      {
        id: "al75",
        header: "Al 75 °C",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.al75A ?? "—"}</TechValue>,
      },
      {
        id: "al90",
        header: "Al 90 °C",
        align: "end",
        nowrap: true,
        render: (r) => <TechValue>{r.al90A ?? "—"}</TechValue>,
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-5">
      <SegmentedControl
        ariaLabel={isRtl ? "زیربخش کابل" : "Cable Sub-View"}
        size="sm"
        fullWidth
        value={form.subTab}
        onChange={(v) => onChange({ subTab: v })}
        options={[
          { value: "sizer", label: isRtl ? "سایزینگ و افت ولتاژ (IEC)" : "IEC Sizer & Drop" },
          { value: "isiri", label: isRtl ? "کدهای ISIRI / IEC" : "ISIRI / IEC Codes" },
          { value: "nec", label: "NEC 310.16 / AWG" },
        ]}
        dataTestId="elec-cable-subtabs"
      />

      {form.subTab === "sizer" ? (
        <>
          <SurfaceCard
            code="IEC 60364"
            title={isRtl ? "سایزینگ کابل و محاسبه افت ولتاژ" : "Cable Sizing & Voltage Drop"}
            subtitle={
              isRtl
                ? "ضرایب تصحیح دمای محیط (k_1) و هم‌گروهی (k_2) + تصحیح دمایی مقاومت هادی"
                : "Ambient (k_1) & grouping (k_2) derating with operating-temperature conductor resistance"
            }
            headerAction={
              <div className="flex flex-wrap items-center gap-2">
                <StandardBadge refData={CABLING_STANDARD_REF} />
                <SaveToProjectButton
                  dataTestId="save-calc-cable"
                  disabled={sizing.idle || !sizing.res.ok}
                  buildPayload={() => {
                    if (sizing.idle || !sizing.res.ok) return null;
                    return {
                      moduleId: "electrical",
                      toolTitle: {
                        fa: "سایزینگ کابل (IEC 60364-5-52)",
                        en: "Cable Sizing (IEC 60364-5-52)",
                      },
                      route: "/electrical?tab=cables&sub=sizer",
                      standardRefs: [CABLING_STANDARD_REF],
                      inputs: [
                        {
                          label: { fa: "جریان بار", en: "Load Current" },
                          value: form.currentA,
                          unit: "A",
                          isCode: true,
                        },
                        {
                          label: { fa: "طول مسیر", en: "Length" },
                          value: form.lengthM,
                          unit: "m",
                          isCode: true,
                        },
                        {
                          label: { fa: "هادی / عایق / روش", en: "Material / Insul / Method" },
                          value: `${form.material.toUpperCase()} / ${form.insulation} / ${form.method}`,
                          isCode: true,
                        },
                      ],
                      outputs: [
                        {
                          label: { fa: "مقطع پیشنهادی", en: "Recommended Size" },
                          value: sizing.res.recommended?.sizeMm2 ?? "Parallel",
                          unit: sizing.res.recommended ? "mm²" : undefined,
                          highlight: true,
                          isCode: true,
                        },
                        {
                          label: { fa: "جریان مجاز (I_z)", en: "Derated I_z" },
                          value: sizing.res.recommended?.izFormatted ?? "—",
                          unit: sizing.res.recommended ? "A" : undefined,
                          isCode: true,
                        },
                        {
                          label: { fa: "افت ولتاژ (ΔV%)", en: "Voltage Drop (ΔV%)" },
                          value: sizing.res.recommended?.dropPctFormatted ?? "—",
                          unit: sizing.res.recommended ? "%" : undefined,
                          isCode: true,
                        },
                      ],
                    };
                  }}
                />
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <SegmentedControl
                ariaLabel={isRtl ? "سیستم" : "System"}
                size="sm"
                fullWidth
                value={form.system}
                onChange={(v) => onChange({ system: v })}
                options={[
                  { value: "3ph", label: "3ph" },
                  { value: "1ph", label: "1ph" },
                  { value: "dc", label: "DC" },
                ]}
              />
              <SegmentedControl
                ariaLabel={isRtl ? "جنس هادی" : "Conductor"}
                size="sm"
                fullWidth
                value={form.material}
                onChange={(v) => onChange({ material: v })}
                options={[
                  { value: "cu", label: isRtl ? "مس (Cu)" : "Copper" },
                  { value: "al", label: isRtl ? "آلومینیوم (Al)" : "Aluminum" },
                ]}
              />
              <SegmentedControl
                ariaLabel={isRtl ? "عایق" : "Insulation"}
                size="sm"
                fullWidth
                value={form.insulation}
                onChange={(v) => onChange({ insulation: v })}
                options={[
                  { value: "PVC", label: "PVC 70 °C" },
                  { value: "XLPE", label: "XLPE 90 °C" },
                ]}
              />
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-ink-muted">
                  {isRtl ? "روش نصب (IEC)" : "Install Method"}
                </span>
                <select
                  value={form.method}
                  onChange={(e) => handleMethodChange(e.target.value as InstallationMethod)}
                  className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
                >
                  <option value="B1">B1 (Conduit / Single-core)</option>
                  <option value="B2">B2 (Conduit / Multicore)</option>
                  <option value="C">C (Clipped Direct / Wall)</option>
                  <option value="D1">D1 (Buried in Duct/Ground)</option>
                  <option value="E">E (Perforated Tray / Free Air)</option>
                </select>
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <UnitInput
                inputTestId="cbl-amps-input"
                label={isRtl ? "جریان (A)" : "Current (A)"}
                unit="A"
                value={form.currentA}
                onChange={(v) => onChange({ currentA: v })}
                error={errorField === "loadCurrentA" ? errorMsg : undefined}
                placeholder="55"
              />
              <UnitInput
                inputTestId="cbl-length-input"
                label={isRtl ? "طول (m)" : "Length (m)"}
                unit="m"
                value={form.lengthM}
                onChange={(v) => onChange({ lengthM: v })}
                error={errorField === "lengthM" ? errorMsg : undefined}
                placeholder="80"
              />
              <UnitInput
                inputTestId="cbl-voltage-input"
                label={isRtl ? "ولتاژ (V)" : "Voltage (V)"}
                unit="V"
                value={form.voltageV}
                onChange={(v) => onChange({ voltageV: v })}
                error={errorField === "voltageV" ? errorMsg : undefined}
                placeholder="400"
              />
              <UnitInput
                inputTestId="cbl-ambient-input"
                label={
                  form.method === "D1"
                    ? isRtl
                      ? "دمای خاک (مرجع 20 °C)"
                      : "Soil Temp (ref 20 °C)"
                    : isRtl
                      ? "دمای محیط (مرجع 30 °C)"
                      : "Air Temp (ref 30 °C)"
                }
                unit="°C"
                value={form.ambientC}
                onChange={(v) => onChange({ ambientC: v })}
                error={errorField === "ambientC" ? errorMsg : undefined}
                placeholder={form.method === "D1" ? "20" : "30"}
              />
              <UnitInput
                inputTestId="cbl-circuits-input"
                label={isRtl ? "مدار هم‌گروه" : "Circuits"}
                value={form.circuitsCount}
                onChange={(v) => onChange({ circuitsCount: v })}
                error={errorField === "circuitsCount" ? errorMsg : undefined}
                placeholder="1"
              />
              <UnitInput
                inputTestId="cbl-maxdrop-input"
                label={isRtl ? "حداکثر ΔV%" : "Max ΔV%"}
                unit="%"
                value={form.maxDropPct}
                onChange={(v) => onChange({ maxDropPct: v })}
                error={errorField === "maxDropPct" ? errorMsg : undefined}
                placeholder="3"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <ReadoutDisplay
                label={isRtl ? "مقطع پیشنهادی" : "Recommended Size"}
                value={
                  !sizing.idle && sizing.res.ok
                    ? (sizing.res.recommended?.sizeMm2 ?? (isRtl ? "موازی!" : "Parallel"))
                    : "—"
                }
                unit={!sizing.idle && sizing.res.ok && sizing.res.recommended ? "mm²" : undefined}
                status={
                  !sizing.idle && sizing.res.ok
                    ? sizing.res.recommended
                      ? "nominal"
                      : "warning"
                    : "idle"
                }
                size="sm"
                dataTestId="cbl-recommended-size"
              />
              <ReadoutDisplay
                label={isRtl ? "جریان مجاز تصحیح‌شده (I_z)" : "Derated Ampacity (I_z)"}
                value={
                  !sizing.idle && sizing.res.ok && sizing.res.recommended
                    ? sizing.res.recommended.izFormatted
                    : "—"
                }
                unit="A"
                status={
                  !sizing.idle && sizing.res.ok && sizing.res.recommended ? "nominal" : "idle"
                }
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "افت ولتاژ (ΔV%)" : "Voltage Drop (ΔV%)"}
                value={
                  !sizing.idle && sizing.res.ok && sizing.res.recommended
                    ? `${sizing.res.recommended.dropPctFormatted}%`
                    : "—"
                }
                status={
                  !sizing.idle && sizing.res.ok && sizing.res.recommended ? "nominal" : "idle"
                }
                size="sm"
              />
              <ReadoutDisplay
                label={isRtl ? "ضرایب k_1 / k_2" : "Factors k_1 / k_2"}
                value={
                  !sizing.idle && sizing.res.ok
                    ? `${sizing.res.k1Formatted} × ${sizing.res.k2Formatted}`
                    : "—"
                }
                status={!sizing.idle && sizing.res.ok ? "nominal" : "idle"}
                size="sm"
              />
            </div>

            {form.material === "al" ? (
              <p className="mt-3 text-[11px] leading-relaxed text-ink-subtle">
                {renderBidiProse(
                  isRtl
                    ? "جریان مجاز هادی آلومینیوم مستقیماً از جداول رسمی IEC 60364-5-52 (سایزهای 10 تا 400 mm²؛ مقاطع 1.5 تا 6 mm² در استاندارد آلومینیوم حذف شده‌اند) خوانده می‌شود."
                    : "Aluminum ampacities are looked up directly from official IEC 60364-5-52 Tables B.52.2–B.52.5 (10–400 mm²; 1.5–6 mm² omitted per standard).",
                  isRtl,
                )}
              </p>
            ) : null}

            {form.method === "D1" ? (
              <p className="mt-2 text-[11px] leading-relaxed text-ink-subtle">
                {renderBidiProse(
                  isRtl
                    ? "در روش دفنی D1، ضریب تصحیح هم‌گروهی از جدول کابل‌های مدفون IEC 60364-5-52 Table B.52.18 (مثلاً 0.75 برای 2 مدار مماس) و دمای مرجع خاک 20 °C اعمال می‌شود."
                    : "Method D1 uses buried touching-cable grouping factors from IEC 60364-5-52 Table B.52.18 (e.g. 0.75 for 2 circuits) and a 20 °C soil reference.",
                  isRtl,
                )}
              </p>
            ) : null}

            {!sizing.idle && sizing.res.ok && sizing.res.parallelRunsRequired ? (
              <div className="mt-3">
                <MicroLedStatus
                  status="warning"
                  label={
                    isRtl
                      ? "هیچ کابل تک‌رشته تا 400 mm² پاسخگو نیست؛ از کابل‌های موازی استفاده کنید."
                      : "Exceeds single-run 400 mm² capacity or ΔV limit; use parallel cable runs."
                  }
                />
              </div>
            ) : null}
          </SurfaceCard>

          <SurfaceCard
            code="IEC-CAT"
            title={
              isRtl ? "جدول جریان مجاز و مقایسه کابل‌های IEC" : "IEC 60364-5-52 Ampacity Catalog"
            }
            subtitle={
              isRtl
                ? "* مقادیر 400 mm² بر اساس کابل تک‌رشته است."
                : "* 400 mm² entries represent single-core indicative ratings."
            }
            headerAction={<StandardBadge refData={CABLE_REF} />}
          >
            <EngineeringTable
              rows={cableRows}
              columns={cableColumns}
              enableCompare
              initialQuery={initialQuery}
              getCompareItem={buildCableCompareItem}
              searchTextForRow={(r) => `${r.sizeMm2} ${r.cuR20OhmKm} ${r.cuXlpe3.C}`}
              standardRef={CABLE_REF}
            />
          </SurfaceCard>
        </>
      ) : null}

      {form.subTab === "isiri" ? (
        <SurfaceCard
          code="ISIRI"
          title={
            isRtl ? "معادل‌سازی کابل‌های ISIRI / DIN / IEC" : "ISIRI 607 / 3569 ↔ IEC Cross-Reference"
          }
          headerAction={<StandardBadge refData={ISIRI_CABLE_REF} />}
        >
          <EngineeringTable
            rows={VALIDATED_ISIRI_CABLES}
            columns={isiriColumns}
            searchTextForRow={(r) =>
              `${r.dinCode} ${r.isiriStd} ${r.iecStd} ${r.construction.en} ${r.application.fa}`
            }
            standardRef={ISIRI_CABLE_REF}
          />
        </SurfaceCard>
      ) : null}

      {form.subTab === "nec" ? (
        <div className="flex flex-col gap-5">
          <SurfaceCard
            code="NEC 310.16"
            title={
              isRtl
                ? "جریان مجاز کابل‌های AWG / kcmil (NFPA 70)"
                : "NEC Table 310.16 Allowable Ampacities"
            }
            headerAction={<StandardBadge refData={NEC_CABLE_REF} />}
          >
            <EngineeringTable
              rows={necRows}
              columns={necColumns}
              initialQuery={initialNecQuery}
              searchTextForRow={(r) => `${r.sizeAwg} ${r.areaMm2} ${r.cu75A}`}
              standardRef={NEC_CABLE_REF}
            />
          </SurfaceCard>

          <SurfaceCard
            code="CH9-T1"
            title={
              isRtl
                ? "حد مجاز اشغال لوله / کاندوئیت (NEC Ch. 9 Table 1)"
                : "NEC Conduit Fill Limits"
            }
            headerAction={<StandardBadge refData={NEC_CABLE_REF} />}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {VALIDATED_CONDUIT_FILL.map((rule) => (
                <div
                  key={rule.maxFillPct}
                  className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{t(rule.conductors)}</span>
                    <TechValue className="text-base font-bold text-accent">{`${rule.maxFillPct}%`}</TechValue>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">
                    {renderBidiProse(t(rule.note), isRtl)}
                  </p>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </div>
      ) : null}
    </div>
  );
}
