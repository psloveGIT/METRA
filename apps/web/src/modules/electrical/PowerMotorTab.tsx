import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  ReadoutDisplay,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { SaveToProjectButton } from "@core/workbench";
import {
  CAPACITOR_IEC_REF,
  calculateElectricalPower,
  calculatePfCorrection,
  type ElectricalSystemType,
  type MotorFlaRow,
  PF_CORRECTION_STANDARD_REF,
  POWER_STANDARD_REF,
  type PowerSolveFor,
} from "@metra/engineering-core/electrical";
import { MOTOR_REF, VALIDATED_MOTORS } from "@metra/standards-data/electrical";
import { useMemo } from "react";
import { ELECTRICAL_COPY } from "./copy";

export interface PowerFormState {
  readonly system: ElectricalSystemType;
  readonly solveFor: PowerSolveFor;
  readonly voltageV: string;
  readonly powerKw: string;
  readonly currentA: string;
  readonly powerFactor: string;
  readonly efficiencyPct: string;
  readonly pfActiveKw: string;
  readonly pfCurrent: string;
  readonly pfTarget: string;
}

export interface PowerMotorTabProps {
  readonly form: PowerFormState;
  readonly onChange: (patch: Partial<PowerFormState>) => void;
}

function buildMotorCompareItem(row: MotorFlaRow): ComparisonCandidate {
  return {
    id: `motor-${row.id}`,
    moduleId: "electrical",
    code: `${row.powerKw} kW`,
    title: {
      fa: `موتور ۳ فاز ${row.powerKw} kW (400 V / IE3)`,
      en: `3-Phase Motor ${row.powerKw} kW (400 V / IE3)`,
    },
    standardRef: MOTOR_REF,
    properties: [
      {
        key: "power",
        label: { fa: "توان نامی (kW)", en: "Rated Power (kW)" },
        value: row.powerKw,
        isCode: true,
      },
      {
        key: "frame",
        label: { fa: "فریم IEC", en: "IEC Frame" },
        value: row.frameSize,
        isCode: true,
      },
      {
        key: "eff",
        label: { fa: "راندمان η (%)", en: "Efficiency η (%)" },
        value: row.efficiencyPct,
        isCode: true,
      },
      {
        key: "pf",
        label: { fa: "ضریب قدرت (cosφ)", en: "Power Factor" },
        value: row.powerFactor,
        isCode: true,
      },
      {
        key: "flc",
        label: { fa: "جریان نامی 400 V (A)", en: "FLC @ 400 V (A)" },
        value: row.flc400VA,
        isCode: true,
      },
    ],
  };
}

export function PowerMotorTab({ form, onChange }: PowerMotorTabProps) {
  const { t, isRtl } = useI18n();
  const errs = ELECTRICAL_COPY.errors;

  const powerCalc = useMemo(() => {
    const primary = form.solveFor === "current" ? form.powerKw : form.currentA;
    if (form.voltageV.trim() === "" || primary.trim() === "") return { idle: true as const };
    const res = calculateElectricalPower({
      system: form.system,
      solveFor: form.solveFor,
      voltageV: form.voltageV,
      powerKw: form.powerKw,
      currentA: form.currentA,
      powerFactor: form.powerFactor,
      efficiencyPct: form.efficiencyPct,
    });
    return { idle: false as const, res };
  }, [form]);

  const pfCalc = useMemo(() => {
    if (
      form.pfActiveKw.trim() === "" ||
      form.pfCurrent.trim() === "" ||
      form.pfTarget.trim() === ""
    ) {
      return { idle: true as const };
    }
    const res = calculatePfCorrection({
      activePowerKw: form.pfActiveKw,
      currentPf: form.pfCurrent,
      targetPf: form.pfTarget,
    });
    return { idle: false as const, res };
  }, [form.pfActiveKw, form.pfCurrent, form.pfTarget]);

  const pwrError =
    !powerCalc.idle && !powerCalc.res.ok
      ? powerCalc.res.error === "invalid-pf"
        ? t(errs.invalidPf)
        : powerCalc.res.error === "invalid-efficiency"
          ? t(errs.invalidEff)
          : powerCalc.res.error === "must-be-positive"
            ? t(errs.mustBePositive)
            : t(errs.invalidNumber)
      : undefined;
  const pwrErrorField = !powerCalc.idle && !powerCalc.res.ok ? powerCalc.res.field : undefined;

  const pfError =
    !pfCalc.idle && !pfCalc.res.ok
      ? pfCalc.res.error === "target-must-exceed-current"
        ? t(errs.targetPf)
        : pfCalc.res.error === "invalid-pf"
          ? t(errs.invalidPf)
          : pfCalc.res.error === "must-be-positive"
            ? t(errs.mustBePositive)
            : t(errs.invalidNumber)
      : undefined;
  const pfErrorField = !pfCalc.idle && !pfCalc.res.ok ? pfCalc.res.field : undefined;

  const voltageLabel =
    form.system === "dc"
      ? isRtl
        ? "ولتاژ DC (V)"
        : "DC Voltage (V)"
      : form.system === "1ph"
        ? isRtl
          ? "ولتاژ تغذیه (V)"
          : "Supply Voltage (V)"
        : isRtl
          ? "ولتاژ خط (V)"
          : "Line Voltage (V)";

  const currentInputLabel =
    form.system === "dc"
      ? isRtl
        ? "جریان DC (A)"
        : "DC Current (A)"
      : form.system === "1ph"
        ? isRtl
          ? "جریان (A)"
          : "Supply Current (A)"
        : isRtl
          ? "جریان خط (A)"
          : "Line Current (A)";

  const currentReadoutLabel =
    form.system === "dc"
      ? isRtl
        ? "جریان DC (I)"
        : "DC Current (I)"
      : form.system === "1ph"
        ? isRtl
          ? "جریان تغذیه (I)"
          : "Supply Current (I)"
        : isRtl
          ? "جریان خط (I)"
          : "Line Current (I)";

  const motorColumns: readonly EngineeringTableColumn<MotorFlaRow>[] = useMemo(
    () => [
      {
        id: "power",
        header: isRtl ? "توان (kW)" : "Power (kW)",
        align: "start",
        widthClass: "w-1/5",
        nowrap: true,
        sortValue: (r) => r.powerKw,
        render: (r) => <TechValue className="font-semibold text-accent">{r.powerKw}</TechValue>,
      },
      {
        id: "frame",
        header: isRtl ? "فریم" : "Frame",
        align: "start",
        widthClass: "w-1/5",
        nowrap: true,
        render: (r) => <TechValue>{r.frameSize}</TechValue>,
      },
      {
        id: "eff",
        header: isRtl ? "راندمان η (%)" : "η (%)",
        align: "center",
        widthClass: "w-1/5",
        nowrap: true,
        sortValue: (r) => r.efficiencyPct,
        render: (r) => <TechValue>{r.efficiencyPct}</TechValue>,
      },
      {
        id: "pf",
        header: "cosφ",
        align: "center",
        widthClass: "w-1/5",
        nowrap: true,
        sortValue: (r) => r.powerFactor,
        render: (r) => <TechValue>{r.powerFactor}</TechValue>,
      },
      {
        id: "flc",
        header: isRtl ? "جریان 400 V (A)" : "FLC 400 V (A)",
        align: "center",
        widthClass: "w-1/5",
        nowrap: true,
        sortValue: (r) => r.flc400VA,
        render: (r) => <TechValue className="font-semibold">{r.flc400VA}</TechValue>,
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="P-Q-S"
        title={isRtl ? "محاسبه توان و جریان ۳ فاز / تک‌فاز / DC" : "AC / DC Power & Current Solver"}
        subtitle={
          isRtl
            ? "محاسبه دقیق مثلث توان (kW, kVA, kVAR) و جریان نامی موتور با راندمان و ضریب قدرت"
            : "Exact power triangle (kW, kVA, kVAR) and motor FLC with efficiency and power factor"
        }
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={POWER_STANDARD_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-power"
              disabled={powerCalc.idle || !powerCalc.res.ok}
              buildPayload={() => {
                if (powerCalc.idle || !powerCalc.res.ok) return null;
                return {
                  moduleId: "electrical",
                  toolTitle: {
                    fa: "محاسبه توان و جریان AC/DC",
                    en: "AC/DC Power & Current Calculation",
                  },
                  route: `/electrical?tab=power`,
                  standardRefs: [POWER_STANDARD_REF],
                  inputs: [
                    {
                      label: { fa: "سیستم", en: "System" },
                      value: form.system.toUpperCase(),
                      isCode: true,
                    },
                    {
                      label: { fa: "ولتاژ", en: "Voltage" },
                      value: form.voltageV,
                      unit: "V",
                      isCode: true,
                    },
                    ...(form.solveFor === "power"
                      ? [
                          {
                            label: { fa: "جریان", en: "Current" },
                            value: form.currentA,
                            unit: "A",
                            isCode: true,
                          },
                          {
                            label: { fa: "راندمان (η)", en: "Efficiency (η)" },
                            value: form.efficiencyPct,
                            unit: "%",
                            isCode: true,
                          },
                        ]
                      : [
                          {
                            label: { fa: "ضریب قدرت", en: "Power Factor" },
                            value: form.system === "dc" ? "1" : form.powerFactor,
                            isCode: true,
                          },
                        ]),
                  ],
                  outputs:
                    form.solveFor === "power"
                      ? [
                          {
                            label: {
                              fa: "توان شفت خروجی (P_shaft)",
                              en: "Shaft Output Power (P_shaft)",
                            },
                            value: powerCalc.res.shaftPowerFormatted,
                            unit: "kW",
                            highlight: true,
                            isCode: true,
                          },
                          {
                            label: { fa: "توان اکتیو ورودی (P_in)", en: "Electrical Input (P_in)" },
                            value: powerCalc.res.activePowerFormatted,
                            unit: "kW",
                            isCode: true,
                          },
                          {
                            label: { fa: "توان ظاهری (S)", en: "Apparent Power (S)" },
                            value: powerCalc.res.apparentPowerFormatted,
                            unit: "kVA",
                            isCode: true,
                          },
                        ]
                      : [
                          {
                            label: { fa: currentReadoutLabel, en: currentReadoutLabel },
                            value: powerCalc.res.currentFormatted,
                            unit: "A",
                            highlight: true,
                            isCode: true,
                          },
                          {
                            label: { fa: "توان اکتیو ورودی (P_in)", en: "Input Active (P_in)" },
                            value: powerCalc.res.activePowerFormatted,
                            unit: "kW",
                            isCode: true,
                          },
                          {
                            label: { fa: "توان ظاهری (S)", en: "Apparent Power (S)" },
                            value: powerCalc.res.apparentPowerFormatted,
                            unit: "kVA",
                            isCode: true,
                          },
                        ],
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">
              {isRtl ? "نوع شبکه" : "System Type"}
            </span>
            <SegmentedControl
              ariaLabel={isRtl ? "نوع شبکه" : "System Type"}
              size="sm"
              fullWidth
              value={form.system}
              onChange={(v) => onChange({ system: v })}
              options={[
                { value: "3ph", label: isRtl ? "۳ فاز (AC)" : "3-Phase AC" },
                { value: "1ph", label: isRtl ? "تک‌فاز (AC)" : "1-Phase AC" },
                { value: "dc", label: "DC" },
              ]}
              dataTestId="elec-power-system"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-ink-muted">
              {isRtl ? "مجهول" : "Solve For"}
            </span>
            <SegmentedControl
              ariaLabel={isRtl ? "مجهول" : "Solve For"}
              size="sm"
              fullWidth
              value={form.solveFor}
              onChange={(v) => onChange({ solveFor: v })}
              options={[
                { value: "current", label: isRtl ? "محاسبه جریان (A)" : "Current (A)" },
                { value: "power", label: isRtl ? "محاسبه توان (kW)" : "Power (kW)" },
              ]}
              dataTestId="elec-power-solve"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <UnitInput
            inputTestId="elec-voltage-input"
            label={voltageLabel}
            unit="V"
            value={form.voltageV}
            onChange={(v) => onChange({ voltageV: v })}
            error={pwrErrorField === "voltage" ? pwrError : undefined}
            placeholder="400"
          />
          {form.solveFor === "current" ? (
            <UnitInput
              inputTestId="elec-kw-input"
              label={isRtl ? "توان شفت (kW)" : "Shaft Power (kW)"}
              unit="kW"
              value={form.powerKw}
              onChange={(v) => onChange({ powerKw: v })}
              error={pwrErrorField === "power" ? pwrError : undefined}
              placeholder="30"
            />
          ) : (
            <UnitInput
              inputTestId="elec-current-input"
              label={currentInputLabel}
              unit="A"
              value={form.currentA}
              onChange={(v) => onChange({ currentA: v })}
              error={pwrErrorField === "current" ? pwrError : undefined}
              placeholder="55"
            />
          )}
          <UnitInput
            inputTestId="elec-pf-input"
            label={isRtl ? "ضریب قدرت (cosφ)" : "Power Factor (cosφ)"}
            value={form.system === "dc" ? "1" : form.powerFactor}
            onChange={(v) => onChange({ powerFactor: v })}
            error={pwrErrorField === "pf" ? pwrError : undefined}
            hint={form.system === "dc" ? (isRtl ? "ثابت = ۱ در DC" : "Fixed = 1 in DC") : undefined}
            placeholder="0.85"
            disabled={form.system === "dc"}
          />
          <UnitInput
            inputTestId="elec-eff-input"
            label={isRtl ? "راندمان η (%)" : "Efficiency η (%)"}
            unit="%"
            value={form.efficiencyPct}
            onChange={(v) => onChange({ efficiencyPct: v })}
            error={pwrErrorField === "efficiency" ? pwrError : undefined}
            placeholder="93"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {form.solveFor === "power" ? (
            <ReadoutDisplay
              label={isRtl ? "توان شفت خروجی (P_shaft)" : "Shaft Output Power (P_shaft)"}
              value={!powerCalc.idle && powerCalc.res.ok ? powerCalc.res.shaftPowerFormatted : "—"}
              unit="kW"
              status={!powerCalc.idle && powerCalc.res.ok ? "nominal" : "idle"}
              className={!powerCalc.idle && powerCalc.res.ok ? "border-accent" : ""}
              size="sm"
              dataTestId="elec-readout-pshaft"
            />
          ) : (
            <ReadoutDisplay
              label={currentReadoutLabel}
              value={!powerCalc.idle && powerCalc.res.ok ? powerCalc.res.currentFormatted : "—"}
              unit="A"
              status={!powerCalc.idle && powerCalc.res.ok ? "nominal" : "idle"}
              className={!powerCalc.idle && powerCalc.res.ok ? "border-accent" : ""}
              size="sm"
              dataTestId="elec-readout-current"
            />
          )}
          <ReadoutDisplay
            label={
              form.solveFor === "power"
                ? isRtl
                  ? "توان اکتیو ورودی (P_in)"
                  : "Electrical Input (P_in)"
                : isRtl
                  ? "توان اکتیو ورودی (P_in)"
                  : "Input Active (P_in)"
            }
            value={!powerCalc.idle && powerCalc.res.ok ? powerCalc.res.activePowerFormatted : "—"}
            unit="kW"
            status="idle"
            size="sm"
            dataTestId="elec-readout-pin"
          />
          <ReadoutDisplay
            label={isRtl ? "توان ظاهری (S)" : "Apparent Power (S)"}
            value={!powerCalc.idle && powerCalc.res.ok ? powerCalc.res.apparentPowerFormatted : "—"}
            unit="kVA"
            status="idle"
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "توان راکتیو (Q)" : "Reactive Power (Q)"}
            value={!powerCalc.idle && powerCalc.res.ok ? powerCalc.res.reactivePowerFormatted : "—"}
            unit="kVAR"
            status="idle"
            size="sm"
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="kVAR"
        title={
          isRtl ? "اصلاح ضریب قدرت و سایزینگ بانک خازنی" : "Power Factor Correction (kVAR Bank)"
        }
        subtitle="Q_c = P × (tanφ_1 − tanφ_2)"
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <StandardBadge refData={PF_CORRECTION_STANDARD_REF} />
            <StandardBadge refData={CAPACITOR_IEC_REF} />
            <SaveToProjectButton
              dataTestId="save-calc-pf-correction"
              disabled={pfCalc.idle || !pfCalc.res.ok}
              buildPayload={() => {
                if (pfCalc.idle || !pfCalc.res.ok) return null;
                const r = pfCalc.res;
                return {
                  moduleId: "electrical",
                  toolTitle: {
                    fa: "اصلاح ضریب قدرت و بانک خازنی",
                    en: "Power Factor Correction (kVAR Bank)",
                  },
                  route: "/electrical?tab=power",
                  standardRefs: [PF_CORRECTION_STANDARD_REF, CAPACITOR_IEC_REF],
                  inputs: [
                    {
                      label: { fa: "توان اکتیو", en: "Active Load" },
                      value: form.pfActiveKw,
                      unit: "kW",
                      isCode: true,
                    },
                    {
                      label: { fa: "ضریب قدرت فعلی (cosφ_1)", en: "Current PF (cosφ_1)" },
                      value: form.pfCurrent,
                      isCode: true,
                    },
                    {
                      label: { fa: "ضریب قدرت هدف (cosφ_2)", en: "Target PF (cosφ_2)" },
                      value: form.pfTarget,
                      isCode: true,
                    },
                  ],
                  outputs: [
                    {
                      label: { fa: "ظرفیت خازن مورد نیاز (Q_c)", en: "Required Capacitor (Q_c)" },
                      value: r.qcKvarFormatted,
                      unit: "kVAR",
                      highlight: true,
                      isCode: true,
                    },
                    {
                      label: { fa: "توان ظاهری قبل", en: "Apparent Before" },
                      value: r.sBeforeFormatted,
                      unit: "kVA",
                      isCode: true,
                    },
                    {
                      label: { fa: "توان ظاهری بعد", en: "Apparent After" },
                      value: r.sAfterFormatted,
                      unit: "kVA",
                      isCode: true,
                    },
                    {
                      label: { fa: "کاهش جریان (%)", en: "Current Reduction" },
                      value: `${r.currentReductionPctFormatted}%`,
                      isCode: true,
                    },
                  ],
                };
              }}
            />
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <UnitInput
            inputTestId="elec-pf-kw"
            label={isRtl ? "توان اکتیو (kW)" : "Active Load (kW)"}
            unit="kW"
            value={form.pfActiveKw}
            onChange={(v) => onChange({ pfActiveKw: v })}
            error={pfErrorField === "power" ? pfError : undefined}
            placeholder="100"
          />
          <UnitInput
            inputTestId="elec-pf-1"
            label={isRtl ? "ضریب قدرت فعلی (cosφ_1)" : "Current PF (cosφ_1)"}
            value={form.pfCurrent}
            onChange={(v) => onChange({ pfCurrent: v })}
            error={pfErrorField === "currentPf" ? pfError : undefined}
            placeholder="0.75"
          />
          <UnitInput
            inputTestId="elec-pf-2"
            label={isRtl ? "ضریب قدرت هدف (cosφ_2)" : "Target PF (cosφ_2)"}
            value={form.pfTarget}
            onChange={(v) => onChange({ pfTarget: v })}
            error={pfErrorField === "targetPf" ? pfError : undefined}
            placeholder="0.95"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <ReadoutDisplay
            label={isRtl ? "ظرفیت خازن مورد نیاز (Q_c)" : "Required Capacitor (Q_c)"}
            value={!pfCalc.idle && pfCalc.res.ok ? pfCalc.res.qcKvarFormatted : "—"}
            unit="kVAR"
            status={!pfCalc.idle && pfCalc.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="elec-readout-kvar"
          />
          <ReadoutDisplay
            label={isRtl ? "توان ظاهری قبل" : "Apparent Before"}
            value={!pfCalc.idle && pfCalc.res.ok ? pfCalc.res.sBeforeFormatted : "—"}
            unit="kVA"
            status={!pfCalc.idle && pfCalc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "توان ظاهری بعد" : "Apparent After"}
            value={!pfCalc.idle && pfCalc.res.ok ? pfCalc.res.sAfterFormatted : "—"}
            unit="kVA"
            status={!pfCalc.idle && pfCalc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "کاهش جریان (%)" : "Current Reduction"}
            value={
              !pfCalc.idle && pfCalc.res.ok ? `${pfCalc.res.currentReductionPctFormatted}%` : "—"
            }
            status={!pfCalc.idle && pfCalc.res.ok ? "nominal" : "idle"}
            size="sm"
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="IE3-400V"
        title={
          isRtl
            ? "جدول مرجع جریان نامی موتورهای ۴ پل 400 V / 50 Hz"
            : "4-Pole 400 V / 50 Hz IE3 Motor FLC Reference"
        }
        headerAction={<StandardBadge refData={MOTOR_REF} />}
      >
        <EngineeringTable
          rows={VALIDATED_MOTORS}
          columns={motorColumns}
          enableCompare
          getCompareItem={buildMotorCompareItem}
          searchTextForRow={(r) => `${r.powerKw} ${r.frameSize} ${r.flc400VA}`}
        />
      </SurfaceCard>
    </div>
  );
}
