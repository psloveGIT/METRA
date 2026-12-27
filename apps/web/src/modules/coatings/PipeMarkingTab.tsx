import { useI18n } from "@core/i18n/useI18n";
import {
  EngineeringTable,
  type EngineeringTableColumn,
  renderBidiProse,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import type {
  AsmePipeLabelSizeEntry,
  AsmePipeMarkingEntry,
  DinPipeMarkingEntry,
} from "@metra/engineering-core/coatings";
import {
  ASME_PIPE_REF,
  DIN_PIPE_REF,
  VALIDATED_ASME_PIPE_MARKING,
  VALIDATED_ASME_PIPE_SIZES,
  VALIDATED_DIN_PIPE_MARKING,
} from "@metra/standards-data/coatings";
import { useMemo, useState } from "react";
import { PipeBandPreviewSvg } from "./PipeBandPreviewSvg";

export type PipeMarkingStandard = "asme" | "din";

export interface PipeMarkingTabProps {
  readonly standard: PipeMarkingStandard;
  readonly onChangeStandard: (std: PipeMarkingStandard) => void;
}

export function PipeMarkingTab({ standard, onChangeStandard }: PipeMarkingTabProps) {
  const { t, isRtl } = useI18n();
  const [selectedAsmeId, setSelectedAsmeId] = useState<string>("asme-fire");
  const [selectedDinId, setSelectedDinId] = useState<string>("din-2");

  const activeAsme = useMemo(
    () =>
      VALIDATED_ASME_PIPE_MARKING.find((x) => x.id === selectedAsmeId) ??
      VALIDATED_ASME_PIPE_MARKING[0],
    [selectedAsmeId],
  );
  const activeDin = useMemo(
    () =>
      VALIDATED_DIN_PIPE_MARKING.find((x) => x.id === selectedDinId) ??
      VALIDATED_DIN_PIPE_MARKING[0],
    [selectedDinId],
  );

  const asmeColumns: readonly EngineeringTableColumn<AsmePipeMarkingEntry>[] = useMemo(
    () => [
      {
        id: "band",
        header: isRtl ? "رنگ" : "Band",
        nowrap: true,
        render: (r) => (
          <button
            type="button"
            data-testid={`pipe-swatch-${r.id}`}
            onClick={() => setSelectedAsmeId(r.id)}
            className={`rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
              r.id === "asme-user-black" || r.id === "asme-user-white" ? "ring-1 ring-ink/45" : ""
            }`.trim()}
            style={{
              backgroundColor: r.bgHex,
              color: r.textHex,
              border: "var(--metra-border-width, 1px) solid var(--color-border-strong)",
            }}
          >
            {isRtl ? "پیش‌نمایش" : "Preview"}
          </button>
        ),
      },
      {
        id: "class",
        header: isRtl ? "گروه سیال" : "Fluid Class",
        render: (r) => (
          <span className="text-xs font-semibold text-ink">
            {renderBidiProse(t(r.fluidClass), isRtl)}
          </span>
        ),
      },
      {
        id: "color",
        header: isRtl ? "رنگ زمینه / متن" : "Color Scheme",
        render: (r) => (
          <span className="text-xs text-ink-muted">{renderBidiProse(t(r.colorName), isRtl)}</span>
        ),
      },
      {
        id: "examples",
        header: isRtl ? "مثال‌ها" : "Examples",
        render: (r) => (
          <span className="text-[11px] text-ink-muted">
            {renderBidiProse(t(r.examples), isRtl)}
          </span>
        ),
      },
    ],
    [isRtl, t],
  );

  const sizeColumns: readonly EngineeringTableColumn<AsmePipeLabelSizeEntry>[] = useMemo(
    () => [
      {
        id: "odMm",
        header: isRtl ? "قطر خارجی (mm)" : "Pipe OD (mm)",
        nowrap: true,
        render: (r) => <TechValue className="font-semibold text-accent">{r.odRangeMm}</TechValue>,
      },
      {
        id: "odIn",
        header: isRtl ? "قطر (in)" : "OD (in)",
        nowrap: true,
        render: (r) => <TechValue>{r.odRangeIn}</TechValue>,
      },
      {
        id: "field",
        header: isRtl ? "طول نوار رنگ" : "Color Field Length",
        nowrap: true,
        render: (r) => <TechValue>{r.colorFieldMm}</TechValue>,
      },
      {
        id: "letter",
        header: isRtl ? "ارتفاع حروف" : "Letter Height",
        nowrap: true,
        render: (r) => <TechValue>{r.letterHeightMm}</TechValue>,
      },
    ],
    [isRtl],
  );

  const dinColumns: readonly EngineeringTableColumn<DinPipeMarkingEntry>[] = useMemo(
    () => [
      {
        id: "band",
        header: isRtl ? "رنگ" : "Band",
        nowrap: true,
        render: (r) => (
          <button
            type="button"
            onClick={() => setSelectedDinId(r.id)}
            className={`inline-flex items-center overflow-hidden rounded-[var(--radius-control)] cursor-pointer ${
              r.id === "din-9" ? "ring-1 ring-ink/45" : ""
            }`.trim()}
            style={{ border: "var(--metra-border-width, 1px) solid var(--color-border-strong)" }}
          >
            <span
              className="px-2 py-1 text-[10px] font-semibold"
              style={{ backgroundColor: r.bgHex, color: r.textHex }}
            >
              {r.ralCode}
            </span>
            {r.accentHex ? (
              <span className="h-6 w-3" style={{ backgroundColor: r.accentHex }} />
            ) : null}
          </button>
        ),
      },
      {
        id: "group",
        header: isRtl ? "گروه" : "Group",
        nowrap: true,
        render: (r) => <TechValue>{r.groupCode}</TechValue>,
      },
      {
        id: "fluid",
        header: isRtl ? "نوع سیال" : "Fluid Group",
        render: (r) => (
          <span className="text-xs font-semibold text-ink">
            {renderBidiProse(t(r.fluidGroup), isRtl)}
          </span>
        ),
      },
      {
        id: "notes",
        header: isRtl ? "توضیحات" : "Notes",
        render: (r) => (
          <span className="text-[11px] text-ink-muted">{renderBidiProse(t(r.notes), isRtl)}</span>
        ),
      },
    ],
    [isRtl, t],
  );

  return (
    <div className="flex flex-col gap-5">
      <SegmentedControl
        ariaLabel={isRtl ? "استاندارد رنگ لوله" : "Pipe Marking Standard"}
        size="sm"
        fullWidth
        value={standard}
        onChange={onChangeStandard}
        options={[
          { value: "asme", label: "ASME A13.1-2020" },
          { value: "din", label: "DIN 2403:2018 (RAL)" },
        ]}
        dataTestId="pipe-marking-toggle"
      />

      <SurfaceCard
        code={standard === "asme" ? "A13.1" : "DIN 2403"}
        title={
          isRtl
            ? standard === "asme"
              ? "کد رنگ لوله‌کشی ASME A13.1-2020"
              : "کد رنگ لوله‌کشی DIN 2403:2018"
            : standard === "asme"
              ? "ASME A13.1-2020 Pipe Identification"
              : "DIN 2403:2018 Fluid Group Color Coding"
        }
        headerAction={
          <StandardBadge refData={standard === "asme" ? ASME_PIPE_REF : DIN_PIPE_REF} />
        }
      >
        {standard === "asme" && activeAsme ? (
          <div className="mb-4">
            <PipeBandPreviewSvg
              label={activeAsme.fluidClass.en.toUpperCase()}
              bgHex={activeAsme.bgHex}
              textHex={activeAsme.textHex}
              subtitle={activeAsme.colorName.en}
            />
          </div>
        ) : activeDin ? (
          <div className="mb-4">
            <PipeBandPreviewSvg
              label={activeDin.fluidGroup.en.toUpperCase()}
              bgHex={activeDin.bgHex}
              textHex={activeDin.textHex}
              accentHex={activeDin.accentHex}
              subtitle={
                activeDin.accentRalCode
                  ? `${activeDin.ralCode} + ${activeDin.accentRalCode}`
                  : activeDin.ralCode
              }
            />
          </div>
        ) : null}

        {standard === "asme" ? (
          <EngineeringTable
            rows={VALIDATED_ASME_PIPE_MARKING}
            columns={asmeColumns}
            searchTextForRow={(r) =>
              `${r.fluidClass.en} ${r.fluidClass.fa} ${r.examples.en} ${r.colorName.en}`
            }
          />
        ) : (
          <EngineeringTable
            rows={VALIDATED_DIN_PIPE_MARKING}
            columns={dinColumns}
            searchTextForRow={(r) =>
              `${r.groupCode} ${r.fluidGroup.en} ${r.fluidGroup.fa} ${r.ralCode} ${r.notes.en}`
            }
          />
        )}
      </SurfaceCard>

      {standard === "asme" ? (
        <SurfaceCard
          code="TABLE-3"
          title={
            isRtl
              ? "ابعاد برچسب و ارتفاع حروف بر اساس قطر خارجی لوله"
              : "ASME A13.1 Table 3 — Label Length & Letter Height"
          }
          subtitle={
            isRtl
              ? "برای لوله‌های با قطر خارجی کمتر از 19 mm (3/4 in) از تگ پلاک آویز استفاده شود."
              : "For pipes smaller than 19 mm (3/4 in) OD, use a permanently legible tag."
          }
          headerAction={<StandardBadge refData={ASME_PIPE_REF} />}
        >
          <EngineeringTable
            rows={VALIDATED_ASME_PIPE_SIZES}
            columns={sizeColumns}
            searchTextForRow={(r) => `${r.odRangeMm} ${r.odRangeIn} ${r.letterHeightMm}`}
          />
        </SurfaceCard>
      ) : null}
    </div>
  );
}
