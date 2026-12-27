import { useI18n } from "@core/i18n/useI18n";
import type { ComparisonCandidate } from "@core/state/ComparisonProvider";
import {
  AppModal,
  EngineeringTable,
  type EngineeringTableColumn,
  renderScientificSymbol,
  StandardBadge,
  SurfaceCard,
  TechValue,
} from "@core/ui";
import type { ProfileFamily, StructuralProfile } from "@metra/engineering-core/mechanical";
import { PROFILES_REF, VALIDATED_PROFILES } from "@metra/standards-data/mechanical";
import { Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { ProfileSectionSvg } from "./ProfileSectionSvg";

export type ProfileFamilyFilter = "all" | ProfileFamily;

export interface StructuralProfilesTabProps {
  readonly initialProfileQuery?: string;
}

function buildProfileCompareItem(p: StructuralProfile): ComparisonCandidate {
  return {
    id: `prof-${p.id}`,
    moduleId: "mechanical",
    code: p.designation,
    title: {
      fa: `پروفیل سازه‌ای ${p.designation}`,
      en: `Structural Profile ${p.designation}`,
    },
    standardRef: PROFILES_REF,
    properties: [
      { key: "family", label: { fa: "خانواده", en: "Family" }, value: p.family, isCode: true },
      { key: "h", label: { fa: "ارتفاع h (mm)", en: "Height h (mm)" }, value: p.hMm, isCode: true },
      {
        key: "b",
        label: { fa: "عرض بال b (mm)", en: "Flange Width b (mm)" },
        value: p.bMm,
        isCode: true,
      },
      {
        key: "tw",
        label: { fa: "ضخامت جان t_w (mm)", en: "Web t_w (mm)" },
        value: p.twMm,
        isCode: true,
      },
      {
        key: "tf",
        label: { fa: "ضخامت بال t_f (mm)", en: "Flange t_f (mm)" },
        value: p.tfMm,
        isCode: true,
      },
      {
        key: "mass",
        label: { fa: "جرم واحد طول (kg/m)", en: "Mass (kg/m)" },
        value: p.massKgPerM,
        isCode: true,
      },
      {
        key: "area",
        label: { fa: "سطح مقطع A (cm²)", en: "Area A (cm²)" },
        value: p.areaCm2,
        isCode: true,
      },
      {
        key: "iy",
        label: { fa: "ممان اینرسی I_y (cm⁴)", en: "Inertia I_y (cm⁴)" },
        value: p.iyCm4,
        isCode: true,
      },
      {
        key: "wy",
        label: { fa: "مدول مقطع W_y (cm³)", en: "Modulus W_y (cm³)" },
        value: p.wyCm3,
        isCode: true,
      },
      {
        key: "iz",
        label: { fa: "ممان اینرسی I_z (cm⁴)", en: "Inertia I_z (cm⁴)" },
        value: p.izCm4,
        isCode: true,
      },
      {
        key: "wz",
        label: { fa: "مدول مقطع W_z (cm³)", en: "Modulus W_z (cm³)" },
        value: p.wzCm3,
        isCode: true,
      },
    ],
  };
}

export function StructuralProfilesTab({ initialProfileQuery }: StructuralProfilesTabProps) {
  const { isRtl } = useI18n();
  const [family, setFamily] = useState<ProfileFamilyFilter>("all");
  const [inspected, setInspected] = useState<StructuralProfile | null>(null);

  const filtered = useMemo(
    () =>
      family === "all" ? VALIDATED_PROFILES : VALIDATED_PROFILES.filter((p) => p.family === family),
    [family],
  );

  const columns = useMemo<readonly EngineeringTableColumn<StructuralProfile>[]>(
    () => [
      {
        id: "designation",
        header: isRtl ? "مقطع" : "Profile",
        nowrap: true,
        widthClass: "min-w-[96px]",
        sortValue: (r) => r.designation,
        render: (r) => <TechValue className="font-semibold text-accent">{r.designation}</TechValue>,
      },
      {
        id: "h",
        header: "h (mm)",
        nowrap: true,
        align: "end",
        widthClass: "w-[11%]",
        sortValue: (r) => r.hMm,
        render: (r) => <TechValue>{r.hMm}</TechValue>,
      },
      {
        id: "b",
        header: "b (mm)",
        nowrap: true,
        align: "end",
        widthClass: "w-[11%]",
        sortValue: (r) => r.bMm,
        render: (r) => <TechValue>{r.bMm}</TechValue>,
      },
      {
        id: "mass",
        header: "kg/m",
        nowrap: true,
        align: "end",
        widthClass: "w-[11%]",
        sortValue: (r) => r.massKgPerM,
        render: (r) => <TechValue className="font-semibold">{r.massKgPerM}</TechValue>,
      },
      {
        id: "area",
        header: "A (cm²)",
        nowrap: true,
        align: "end",
        widthClass: "w-[11%]",
        sortValue: (r) => r.areaCm2,
        render: (r) => <TechValue>{r.areaCm2}</TechValue>,
      },
      {
        id: "iy",
        header: "I_y (cm⁴)",
        nowrap: true,
        align: "end",
        widthClass: "w-[11%]",
        sortValue: (r) => r.iyCm4,
        render: (r) => <TechValue>{r.iyCm4}</TechValue>,
      },
      {
        id: "wy",
        header: "W_y (cm³)",
        nowrap: true,
        align: "end",
        widthClass: "w-[11%]",
        sortValue: (r) => r.wyCm3,
        render: (r) => <TechValue>{r.wyCm3}</TechValue>,
      },
      {
        id: "inspect",
        header: isRtl ? "شماتیک" : "Diagram",
        align: "center",
        nowrap: true,
        widthClass: "w-[96px]",
        render: (r) => (
          <button
            type="button"
            data-testid={`inspect-profile-${r.id}`}
            onClick={() => setInspected(r)}
            className="metra-control-border border-border bg-surface hover:border-accent hover:text-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium metra-transition"
          >
            <Eye className="h-3 w-3" />
            <span>{isRtl ? "جزئیات" : "View"}</span>
          </button>
        ),
      },
    ],
    [isRtl],
  );

  return (
    <div className="flex flex-col gap-4">
      <SurfaceCard
        code="EN 10365"
        title={
          isRtl
            ? "پروفیل‌های سازه‌ای فولادی اروپا (IPE, HEA, HEB, UNP)"
            : "European Structural Steel Profiles (IPE, HEA, HEB, UNP)"
        }
        subtitle={
          isRtl
            ? "مقایسه دو‌به‌دو در کشوی مقایسه و مشاهده شماتیک مقطع"
            : "Compare profiles side-by-side in Comparison Drawer and inspect cross-section SVG"
        }
        headerAction={<StandardBadge refData={PROFILES_REF} />}
      >
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          {(["all", "IPE", "HEA", "HEB", "UNP"] as const).map((fam) => {
            const active = fam === family;
            return (
              <button
                key={fam}
                type="button"
                data-testid={`profile-family-${fam}`}
                onClick={() => setFamily(fam)}
                className={`metra-control-border rounded-[var(--radius-control)] px-3 py-1 text-xs font-medium metra-transition ${
                  active
                    ? "bg-accent text-accent-fg border-accent"
                    : "bg-surface-recessed text-ink border-border hover:border-border-strong"
                }`}
              >
                {fam === "all" ? isRtl ? "همه" : "All" : <TechValue>{fam}</TechValue>}
              </button>
            );
          })}
        </div>

        <EngineeringTable
          rows={filtered}
          columns={columns}
          initialQuery={initialProfileQuery}
          searchPlaceholder={
            isRtl ? "جستجو (مثلاً IPE 200 یا HEB 240)..." : "Search (e.g. IPE 200, HEB 240)..."
          }
          searchTextForRow={(r) => `${r.designation} ${r.family} ${r.hMm} ${r.bMm}`}
          enableCompare
          getCompareItem={buildProfileCompareItem}
        />
      </SurfaceCard>

      <AppModal
        open={inspected !== null}
        onClose={() => setInspected(null)}
        title={inspected ? inspected.designation : ""}
        subtitle="EN 10365 / DIN 1025"
        subtitleIsLtr
        maxWidthClass="max-w-md"
      >
        {inspected ? (
          <div className="flex flex-col gap-3">
            <ProfileSectionSvg profile={inspected} />
            <div className="grid grid-cols-2 gap-2 text-xs">
              {(
                [
                  ["h", `${inspected.hMm} mm`],
                  ["b", `${inspected.bMm} mm`],
                  ["t_w", `${inspected.twMm} mm`],
                  ["t_f", `${inspected.tfMm} mm`],
                  ["Mass", `${inspected.massKgPerM} kg/m`],
                  ["A", `${inspected.areaCm2} cm²`],
                  ["I_y", `${inspected.iyCm4} cm⁴`],
                  ["W_y", `${inspected.wyCm3} cm³`],
                  ["i_y", `${inspected.iyRadiusCm} cm`],
                  ["I_z", `${inspected.izCm4} cm⁴`],
                  ["W_z", `${inspected.wzCm3} cm³`],
                ] as const
              ).map(([label, val]) => (
                <div
                  key={label}
                  className="metra-readout flex items-center justify-between px-2.5 py-1.5"
                >
                  <TechValue className="text-readout-muted">
                    {renderScientificSymbol(label)}
                  </TechValue>
                  <TechValue className="font-semibold text-readout-ink">{val}</TechValue>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <StandardBadge refData={PROFILES_REF} />
            </div>
          </div>
        ) : null}
      </AppModal>
    </div>
  );
}
