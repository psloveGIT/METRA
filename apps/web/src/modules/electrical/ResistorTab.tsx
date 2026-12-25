import { useI18n } from "@core/i18n/useI18n";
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
import {
  decodeColorResistor,
  decodeSmdResistor,
  type Eia96Entry,
  encodeValueToColorBands,
  RESISTOR_STANDARD_REF,
  type ResistorColorId,
} from "@metra/engineering-core/electrical";
import {
  RESISTOR_REF,
  VALIDATED_EIA96,
  VALIDATED_RESISTOR_COLORS,
} from "@metra/standards-data/electrical";
import { useMemo } from "react";
import { ELECTRICAL_COPY } from "./copy";
import { ResistorGraphicSvg } from "./ResistorGraphicSvg";

export interface ResistorFormState {
  readonly bandCount: "4" | "5";
  readonly bands: readonly ResistorColorId[];
  readonly reverseInput: string;
  readonly smdInput: string;
}

export interface ResistorTabProps {
  readonly form: ResistorFormState;
  readonly onChange: (patch: Partial<ResistorFormState>) => void;
}

type IndexedEia = Eia96Entry & { readonly id: string };

export function ResistorTab({ form, onChange }: ResistorTabProps) {
  const { t, isRtl } = useI18n();
  const errs = ELECTRICAL_COPY.errors;
  const is5 = form.bandCount === "5";

  const activeBands = useMemo(() => {
    if (is5) {
      return form.bands.length === 5
        ? form.bands
        : (["yellow", "violet", "black", "brown", "brown"] as const);
    }
    return form.bands.length === 4 ? form.bands : (["yellow", "violet", "red", "gold"] as const);
  }, [form.bands, is5]);

  const decoded = useMemo(
    () => decodeColorResistor(activeBands, VALIDATED_RESISTOR_COLORS),
    [activeBands],
  );

  const smdDecoded = useMemo(() => {
    if (form.smdInput.trim() === "") return { idle: true as const };
    return { idle: false as const, res: decodeSmdResistor(form.smdInput, VALIDATED_EIA96) };
  }, [form.smdInput]);

  const firstDigitOptions = useMemo(
    () => VALIDATED_RESISTOR_COLORS.filter((c) => c.digit !== null && c.digit > 0),
    [],
  );
  const digitOptions = useMemo(() => VALIDATED_RESISTOR_COLORS.filter((c) => c.digit !== null), []);
  const multOptions = useMemo(
    () => VALIDATED_RESISTOR_COLORS.filter((c) => c.multiplier !== null),
    [],
  );
  const tolOptions = useMemo(
    () => VALIDATED_RESISTOR_COLORS.filter((c) => c.tolerancePct !== null),
    [],
  );

  const reverseStatus = useMemo(() => {
    if (form.reverseInput.trim() === "") return { idle: true as const };
    return {
      idle: false as const,
      res: encodeValueToColorBands(form.reverseInput, is5 ? 5 : 4, VALIDATED_RESISTOR_COLORS),
    };
  }, [form.reverseInput, is5]);

  const reverseError =
    !reverseStatus.idle && !reverseStatus.res.ok
      ? reverseStatus.res.error === "out-of-range"
        ? isRtl
          ? "مقدار مقاومت خارج از بازه کد رنگی است."
          : "Value is outside color-band encoding range."
        : t(errs.invalidNumber)
      : undefined;

  const updateBand = (index: number, colorId: ResistorColorId) => {
    const next = [...activeBands];
    next[index] = colorId;
    onChange({ bands: next });
  };

  const handleBandCountChange = (count: "4" | "5") => {
    if (count === form.bandCount) return;
    const nextBandCount: 4 | 5 = count === "5" ? 5 : 4;
    if (decoded.ok) {
      const reEncoded = encodeValueToColorBands(
        decoded.ohms.toString(),
        nextBandCount,
        VALIDATED_RESISTOR_COLORS,
      );
      if (reEncoded.ok) {
        onChange({ bandCount: count, bands: reEncoded.bands });
        return;
      }
    }
    onChange({
      bandCount: count,
      bands:
        count === "5"
          ? ["yellow", "violet", "black", "brown", "brown"]
          : ["yellow", "violet", "red", "gold"],
    });
  };

  const handleReverseEncode = (val: string) => {
    onChange({ reverseInput: val });
    if (val.trim() === "") return;
    const encoded = encodeValueToColorBands(val, is5 ? 5 : 4, VALIDATED_RESISTOR_COLORS);
    if (encoded.ok) {
      onChange({ reverseInput: val, bands: encoded.bands });
    }
  };

  const eiaRows: readonly IndexedEia[] = useMemo(
    () => VALIDATED_EIA96.map((e) => ({ ...e, id: `eia-${e.code}` })),
    [],
  );

  const eiaColumns: readonly EngineeringTableColumn<IndexedEia>[] = useMemo(
    () => [
      {
        id: "code",
        header: isRtl ? "کد ۲ رقمی" : "Code",
        nowrap: true,
        sortValue: (r) => r.code,
        render: (r) => <TechValue className="font-semibold text-accent">{r.code}</TechValue>,
      },
      {
        id: "value",
        header: isRtl ? "مقدار پایه (Ω)" : "Base Value (Ω)",
        align: "end",
        nowrap: true,
        sortValue: (r) => r.value,
        render: (r) => <TechValue>{r.value}</TechValue>,
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="IEC 60062"
        title={
          isRtl
            ? "رمزگشای کد رنگی مقاومت (۴ و ۵ نواره)"
            : "Resistor Color Code Decoder (4 / 5 Band)"
        }
        subtitle={
          isRtl
            ? "انتخاب رنگ نوارها یا وارد کردن مقدار مقاومت (مثال: 4.7k، 4R7، 100k) برای رنگ‌بندی معکوس"
            : "Pick band colors or enter a resistance value (e.g. 4.7k, 4R7, 100k) to reverse-encode bands"
        }
        headerAction={<StandardBadge refData={RESISTOR_STANDARD_REF} />}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SegmentedControl
            ariaLabel={isRtl ? "تعداد نوار" : "Band Count"}
            size="sm"
            value={form.bandCount}
            onChange={handleBandCountChange}
            options={[
              { value: "4", label: isRtl ? "۴ نواره (±5%)" : "4-Band (±5%)" },
              { value: "5", label: isRtl ? "۵ نواره (±1%)" : "5-Band (±1%)" },
            ]}
            dataTestId="resistor-band-count"
          />
          <div className="w-full sm:w-56">
            <UnitInput
              inputTestId="resistor-reverse-input"
              label={isRtl ? "کدگذاری معکوس (مثال: 4.7k)" : "Reverse Encode (e.g. 4.7k)"}
              value={form.reverseInput}
              onChange={handleReverseEncode}
              error={reverseError}
              placeholder="4.7k"
              inputMode="text"
            />
          </div>
        </div>

        <div className="my-4">
          <ResistorGraphicSvg
            bands={activeBands}
            colorTable={VALIDATED_RESISTOR_COLORS}
            formattedValue={decoded.ok ? decoded.formatted : "—"}
          />
        </div>

        <div className={`grid grid-cols-2 gap-3 ${is5 ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}>
          {(is5
            ? (["d1", "d2", "d3", "mult", "tol"] as const)
            : (["d1", "d2", "mult", "tol"] as const)
          ).map((slot, idx) => {
            const bandId = activeBands[idx] ?? "brown";
            const isMult = slot === "mult";
            const isTol = slot === "tol";
            const opts = isTol
              ? tolOptions
              : isMult
                ? multOptions
                : slot === "d1"
                  ? firstDigitOptions
                  : digitOptions;
            const label = isTol
              ? isRtl
                ? "تلرانس"
                : "Tolerance"
              : isMult
                ? isRtl
                  ? "ضریب"
                  : "Multiplier"
                : isRtl
                  ? `رقم ${idx + 1}`
                  : `Digit ${idx + 1}`;
            return (
              <label key={`${form.bandCount}-${slot}`} className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-ink-muted">{label}</span>
                <select
                  value={bandId}
                  onChange={(e) => updateBand(idx, e.target.value as ResistorColorId)}
                  className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
                >
                  {opts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {t(c.name)}
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ReadoutDisplay
            label={isRtl ? "مقدار مقاومت" : "Resistance"}
            value={decoded.ok ? decoded.formatted : "—"}
            status={decoded.ok ? "nominal" : "limit"}
            size="md"
            dataTestId="resistor-readout-value"
          />
          <ReadoutDisplay
            label={isRtl ? "تلرانس" : "Tolerance"}
            value={decoded.ok ? `±${decoded.tolerancePct.toString()}%` : "—"}
            status={decoded.ok ? "nominal" : "idle"}
            size="sm"
          />
          <ReadoutDisplay
            label={isRtl ? "بازه مجاز (Min–Max)" : "Tolerance Band"}
            value={decoded.ok ? `${decoded.minFormatted} – ${decoded.maxFormatted}` : "—"}
            status={decoded.ok ? "nominal" : "idle"}
            size="sm"
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="SMD / E96"
        title={
          isRtl
            ? "رمزگشای مقاومت‌های SMD (3/4 رقم، R-notation و EIA-96)"
            : "SMD Resistor Decoder (3/4-Digit, R-Notation & EIA-96)"
        }
        headerAction={<StandardBadge refData={RESISTOR_REF} />}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-end">
          <UnitInput
            inputTestId="smd-code-input"
            label={
              isRtl
                ? "کد SMD (مثال: 472، 4R7، 4701، 01C، 68X)"
                : "SMD Code (e.g. 472, 4R7, 4701, 01C, 68X)"
            }
            value={form.smdInput}
            onChange={(v) => onChange({ smdInput: v })}
            placeholder="01C"
            inputMode="text"
            error={!smdDecoded.idle && !smdDecoded.res.ok ? t(errs.invalidSmd) : undefined}
          />
          <ReadoutDisplay
            label={isRtl ? "مقدار SMD" : "Decoded SMD Value"}
            value={!smdDecoded.idle && smdDecoded.res.ok ? smdDecoded.res.formatted : "—"}
            caption={
              !smdDecoded.idle && smdDecoded.res.ok
                ? `${smdDecoded.res.scheme} · ${smdDecoded.res.toleranceLabel}`
                : undefined
            }
            status={!smdDecoded.idle && smdDecoded.res.ok ? "nominal" : "idle"}
            size="sm"
            dataTestId="smd-readout-value"
          />
        </div>
      </SurfaceCard>

      <SurfaceCard
        code="EIA-96"
        title={
          isRtl
            ? "جدول کامل کدهای ۲ رقمی EIA-96 (سری E96 / 1%)"
            : "Complete 96-Entry EIA-96 Base Table (E96 / 1%)"
        }
        headerAction={<StandardBadge refData={RESISTOR_REF} />}
      >
        <EngineeringTable
          rows={eiaRows}
          columns={eiaColumns}
          searchTextForRow={(r) => `${r.code} ${r.value}`}
          standardRef={RESISTOR_REF}
        />
      </SurfaceCard>
    </div>
  );
}
