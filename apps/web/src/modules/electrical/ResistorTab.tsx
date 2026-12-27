import { useI18n } from "@core/i18n/useI18n";
import {
  ReadoutDisplay,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { toLatinDigits, toPersianDigits } from "@metra/engineering-core";
import {
  decodeColorResistor,
  decodeSmdResistor,
  encodeValueToColorBands,
  RESISTOR_STANDARD_REF,
  type ResistorBandColor,
  type ResistorColorId,
} from "@metra/engineering-core/electrical";
import {
  EIA96_REF,
  RESISTOR_REF,
  VALIDATED_EIA96,
  VALIDATED_RESISTOR_COLORS,
} from "@metra/standards-data/electrical";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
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

const MULTIPLIER_LABELS: Readonly<Record<string, string>> = {
  "0.01": "×0.01 Ω",
  "0.1": "×0.1 Ω",
  "1": "×1 Ω",
  "10": "×10 Ω",
  "100": "×100 Ω",
  "1000": "×1 kΩ",
  "10000": "×10 kΩ",
  "100000": "×100 kΩ",
  "1000000": "×1 MΩ",
  "10000000": "×10 MΩ",
  "100000000": "×100 MΩ",
  "1000000000": "×1 GΩ",
};

const EIA96_MULTIPLIER_CHIPS = [
  { letter: "Z", factor: "×0.001" },
  { letter: "Y / R", factor: "×0.01" },
  { letter: "X / S", factor: "×0.1" },
  { letter: "A", factor: "×1" },
  { letter: "B / H", factor: "×10" },
  { letter: "C", factor: "×100" },
  { letter: "D", factor: "×1 k" },
  { letter: "E", factor: "×10 k" },
  { letter: "F", factor: "×100 k" },
] as const;

function formatBandHint(c: ResistorBandColor, slot: "d1" | "d2" | "d3" | "mult" | "tol"): string {
  if (slot === "tol") {
    return c.tolerancePct ? `(±${c.tolerancePct}%)` : "";
  }
  if (slot === "mult") {
    return c.multiplier ? `(${MULTIPLIER_LABELS[c.multiplier] ?? `×${c.multiplier} Ω`})` : "";
  }
  return c.digit !== null ? `(${c.digit})` : "";
}

export function ResistorTab({ form, onChange }: ResistorTabProps) {
  const { t, isRtl } = useI18n();
  const errs = ELECTRICAL_COPY.errors;
  const is5 = form.bandCount === "5";
  const [eiaQuery, setEiaQuery] = useState("");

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

  const filteredEia = useMemo(() => {
    const q = toLatinDigits(eiaQuery).trim().toLowerCase();
    if (!q) return VALIDATED_EIA96;
    return VALIDATED_EIA96.filter((entry) => entry.code.includes(q) || entry.value.includes(q));
  }, [eiaQuery]);

  const activeEiaPrefix = useMemo(() => {
    const m = /^(\d{2})[ZYRXSABHCDEF]$/i.exec(toLatinDigits(form.smdInput).trim());
    return m?.[1] ?? null;
  }, [form.smdInput]);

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

        <div
          dir="ltr"
          data-testid="resistor-band-selects"
          className={`grid grid-cols-2 gap-3 ${is5 ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}
        >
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
                ? "تلرانس (±)"
                : "Tolerance (±)"
              : isMult
                ? isRtl
                  ? "ضریب (×)"
                  : "Multiplier (×)"
                : isRtl
                  ? `رقم ${toPersianDigits(String(idx + 1))} (${idx + 1})`
                  : `Digit ${idx + 1}`;
            return (
              <label
                key={`${form.bandCount}-${slot}`}
                dir={isRtl ? "rtl" : "ltr"}
                className="flex flex-col gap-1 text-xs"
              >
                <span className="font-medium text-ink-muted">{label}</span>
                <select
                  data-testid={`resistor-band-${slot}`}
                  value={bandId}
                  onChange={(e) => updateBand(idx, e.target.value as ResistorColorId)}
                  className="metra-control-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-ink"
                >
                  {opts.map((c) => {
                    const hint = formatBandHint(c, slot);
                    return (
                      <option key={c.id} value={c.id}>
                        {hint
                          ? isRtl
                            ? `${t(c.name)} \u2066${hint}\u2069`
                            : `${t(c.name)} ${hint}`
                          : t(c.name)}
                      </option>
                    );
                  })}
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
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            <StandardBadge refData={RESISTOR_REF} />
            <StandardBadge refData={EIA96_REF} />
          </div>
        }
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
            ? "جدول فشرده کدهای ۲ رقمی EIA-96 (سری E96 / 1%)"
            : "Compact 96-Entry EIA-96 Base Table (E96 / 1%)"
        }
        subtitle={
          isRtl
            ? "برای بارگذاری سریع در رمزگشای SMD، روی هر کد کلیک کنید (با ضریب پیش‌فرض C = ×100 Ω)."
            : "Click any code cell to load it into the SMD decoder (default multiplier C = ×100 Ω)."
        }
        headerAction={<StandardBadge refData={EIA96_REF} />}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle"
                aria-hidden="true"
              />
              <input
                type="search"
                data-testid="eia96-search-input"
                value={eiaQuery}
                onChange={(e) => setEiaQuery(e.target.value)}
                placeholder={
                  isRtl ? "جستجوی کد یا مقدار (مثلاً 68 یا 499)..." : "Filter code or value..."
                }
                className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed w-full rounded-[var(--radius-control)] py-1.5 ps-8 pe-3 text-xs text-ink outline-none placeholder:text-ink-subtle"
              />
            </div>
            <span className="tabular-nums text-xs text-ink-muted whitespace-nowrap">
              {isRtl
                ? `${toPersianDigits(String(filteredEia.length))} ردیف`
                : `${filteredEia.length} entries`}
            </span>
          </div>

          <div
            data-testid="eia96-multiplier-strip"
            className="rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2"
          >
            <div className="mb-1.5 text-[11px] font-medium text-ink-muted">
              {isRtl ? "راهنمای حروف ضریب EIA-96" : "EIA-96 Multiplier Letters"}
            </div>
            <div dir="ltr" className="flex flex-wrap gap-1.5">
              {EIA96_MULTIPLIER_CHIPS.map((m) => (
                <span
                  key={m.letter}
                  className="inline-flex items-center gap-1 rounded-[var(--radius-control)] metra-border border-border bg-surface px-2 py-0.5 text-[11px]"
                >
                  <TechValue className="font-semibold text-accent">{m.letter}</TechValue>
                  <TechValue className="text-ink-muted">{m.factor}</TechValue>
                </span>
              ))}
            </div>
          </div>

          <div
            dir="ltr"
            data-testid="eia96-compact-grid"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:grid-cols-6"
          >
            {filteredEia.map((entry) => {
              const active = activeEiaPrefix === entry.code;
              return (
                <button
                  key={entry.code}
                  type="button"
                  onClick={() => onChange({ smdInput: `${entry.code}C` })}
                  className={`metra-transition metra-control-border flex items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs cursor-pointer ${
                    active
                      ? "border-accent bg-accent-soft text-ink"
                      : "border-border bg-surface-recessed hover:border-border-strong text-ink"
                  }`.trim()}
                >
                  <TechValue className="font-semibold text-accent">{entry.code}</TechValue>
                  <TechValue className="text-ink-muted">{entry.value}</TechValue>
                </button>
              );
            })}
          </div>
          {filteredEia.length === 0 ? (
            <p className="py-4 text-center text-xs text-ink-muted">
              {isRtl ? "موردی مطابق جستجو یافت نشد." : "No matching EIA-96 entries found."}
            </p>
          ) : null}
        </div>
      </SurfaceCard>
    </div>
  );
}
