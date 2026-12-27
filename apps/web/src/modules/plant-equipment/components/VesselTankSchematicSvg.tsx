import { useI18n } from "@core/i18n/useI18n";
import { TechValue } from "@core/ui";

export type VesselTankSchematicProps =
  | {
      readonly mode: "asme-vessel";
      readonly componentType: "cylindrical-shell" | "ellipsoidal-head" | "hemispherical-head";
      readonly pressureMpa: string;
      readonly radiusMm: string;
      readonly requiredTMm?: string;
      readonly mawpMpa?: string;
    }
  | {
      readonly mode: "api-tank";
      readonly diameterM: string;
      readonly liquidHeightM: string;
      readonly governingTMm?: string;
      readonly basePressureKpa?: string;
    };

export function VesselTankSchematicSvg(props: VesselTankSchematicProps) {
  const { isRtl } = useI18n();
  const mono = "font-mono tabular-nums";

  if (props.mode === "asme-vessel") {
    const isEllip = props.componentType === "ellipsoidal-head";
    const isHemi = props.componentType === "hemispherical-head";
    return (
      <div
        className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
        data-testid="vessel-tank-schematic-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink">
            {isRtl
              ? "شماتیک مخزن تحت فشار (ASME VIII Div. 1)"
              : "ASME VIII Div. 1 Vessel Schematic"}
          </span>
          <TechValue className="text-[11px] font-semibold text-accent">
            {isEllip ? "UG-32(d) 2:1" : isHemi ? "UG-32(f) Hemi" : "UG-27 Shell"}
          </TechValue>
        </div>

        <svg
          viewBox="0 0 460 154"
          role="img"
          data-testid="vessel-tank-schematic-svg"
          aria-label={`ASME VIII ${props.componentType} schematic`}
          className="mx-auto block h-auto w-full max-w-lg"
        >
          <title>{`ASME VIII Div. 1 ${props.componentType} Schematic`}</title>
          <rect x="4" y="4" width="452" height="146" rx="8" className="metra-svg-frame" />

          {/* Vessel Body */}
          {isHemi ? (
            <path
              d="M 130 36 L 330 36 A 42 42 0 0 1 330 120 L 130 120 A 42 42 0 0 1 130 36 Z"
              className="metra-svg-band"
            />
          ) : isEllip ? (
            <path
              d="M 122 36 L 338 36 A 26 42 0 0 1 338 120 L 122 120 A 26 42 0 0 1 122 36 Z"
              className="metra-svg-band"
            />
          ) : (
            <rect x="108" y="36" width="244" height="84" rx="4" className="metra-svg-band" />
          )}

          {/* Internal pressure arrow */}
          <line
            x1="230"
            y1="78"
            x2="230"
            y2="36"
            stroke="var(--metra-accent)"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
          <text
            x="230"
            y="64"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
            fill="var(--metra-accent)"
            className={mono}
          >
            {`P = ${props.pressureMpa || "—"} MPa`}
          </text>
          <text
            x="230"
            y="84"
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--metra-ink)"
            className={mono}
          >
            {`R = ${props.radiusMm || "—"} mm`}
          </text>
          <text
            x="230"
            y="102"
            textAnchor="middle"
            fontSize="9.5"
            fill="var(--metra-accent-secondary)"
            fontWeight="700"
            className={mono}
          >
            t
            <tspan dy="2" fontSize="7">
              req
            </tspan>
            <tspan dy="-2">{` = ${props.requiredTMm ?? "—"} mm`}</tspan>
          </text>
          {props.mawpMpa ? (
            <text
              x="230"
              y="138"
              textAnchor="middle"
              fontSize="9.5"
              fill="var(--metra-ink-muted)"
              className={mono}
            >
              {`MAWP = ${props.mawpMpa} MPa`}
            </text>
          ) : null}
        </svg>
      </div>
    );
  }

  return (
    <div
      className="metra-border rounded-[var(--radius-control)] border-border bg-surface-recessed p-3 flex flex-col gap-2"
      data-testid="api-tank-schematic-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-ink">
          {isRtl
            ? "شماتیک فشار هیدرواستاتیک مخزن اتمسفریک (API 650)"
            : "API 650 Atmospheric Tank Hydrostatic Profile"}
        </span>
        <TechValue className="text-[11px] font-semibold text-accent">
          {`D = ${props.diameterM || "—"} m · H = ${props.liquidHeightM || "—"} m`}
        </TechValue>
      </div>

      <svg
        viewBox="0 0 460 156"
        role="img"
        data-testid="api-tank-schematic-svg"
        aria-label="API 650 atmospheric storage tank hydrostatic schematic"
        className="mx-auto block h-auto w-full max-w-lg"
      >
        <title>{`API 650 Tank: D=${props.diameterM} m, H=${props.liquidHeightM} m, tgov=${props.governingTMm ?? "—"} mm`}</title>
        <rect x="4" y="4" width="452" height="148" rx="8" className="metra-svg-frame" />

        {/* Tank Shell & Roof */}
        <path
          d="M 86 42 L 196 22 L 306 42 L 306 130 L 86 130 Z"
          fill="var(--metra-surface)"
          stroke="var(--metra-ink)"
          strokeWidth="var(--metra-border-width, 1.8)"
        />
        {/* Liquid Level */}
        <rect
          x="88"
          y="54"
          width="216"
          height="75"
          fill="var(--metra-accent-secondary)"
          fillOpacity="0.22"
        />
        <line
          x1="88"
          y1="54"
          x2="304"
          y2="54"
          stroke="var(--metra-accent-secondary)"
          strokeWidth="2"
          strokeDasharray="5 3"
        />

        {/* Hydrostatic Pressure Triangle */}
        <polygon
          points="324,54 324,130 404,130"
          fill="var(--metra-accent-soft)"
          stroke="var(--metra-accent)"
          strokeWidth="1.8"
        />
        <text
          x="368"
          y="144"
          textAnchor="middle"
          fontSize="8.8"
          fill="var(--metra-accent)"
          fontWeight="700"
          className={mono}
        >
          {props.basePressureKpa ? `${props.basePressureKpa} kPa` : "ρ·g·H"}
        </text>
        <text
          x="196"
          y="96"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="var(--metra-ink)"
          className={mono}
        >
          {`H = ${props.liquidHeightM || "—"} m`}
        </text>
        <text
          x="196"
          y="114"
          textAnchor="middle"
          fontSize="9.5"
          fill="var(--metra-accent)"
          fontWeight="700"
          className={mono}
        >
          Bottom t
          <tspan dy="2" fontSize="7">
            gov
          </tspan>
          <tspan dy="-2">{` = ${props.governingTMm ?? "—"} mm`}</tspan>
        </text>
        <text
          x="196"
          y="145"
          textAnchor="middle"
          fontSize="9"
          fill="var(--metra-ink-muted)"
          className={mono}
        >
          {`Diameter D = ${props.diameterM || "—"} m`}
        </text>
      </svg>
    </div>
  );
}
