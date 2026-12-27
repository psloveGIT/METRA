import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import { SegmentedControl, StandardBadge, SurfaceCard } from "@core/ui";
import { defineStandardRef } from "@metra/engineering-core";
import type { RtdType, ThermocoupleType } from "@metra/engineering-core/instrumentation";
import { useEffect, useRef, useState } from "react";
import { INSTRUMENTATION_COPY, type InstrumentationTabId } from "./copy";
import { EnclosureAtexTab, type EnclosureFormState } from "./EnclosureAtexTab";
import { type RtdFormState, RtdTab } from "./RtdTab";
import { type SignalFormState, SignalLoopTab } from "./SignalLoopTab";
import { type TagsFormState, TagsSilTab } from "./TagsSilTab";
import { type ThermocoupleFormState, ThermocoupleTab } from "./ThermocoupleTab";

const VALID_TABS: readonly InstrumentationTabId[] = ["signal", "rtd", "tc", "enclosure", "tags"];
const VALID_RTD_TYPES: readonly RtdType[] = ["PT100", "PT500", "PT1000"];
const VALID_TC_TYPES: readonly ThermocoupleType[] = ["K", "J", "T", "E", "N", "S", "R", "B"];

const HEADER_STANDARDS = [
  defineStandardRef({
    standard: "IEC 60751",
    edition: "2022 (Ed. 3.0)",
    publisher: "IEC",
    clause: "PT100 / PT500 / PT1000",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NIST ITS-90",
    edition: "Monograph 175 (1993)",
    publisher: "NIST",
    clause: "Types K, J, T, E, N, S, R, B",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60529",
    edition: "2013",
    publisher: "IEC",
    clause: "IP Codes (IP00–IP69K)",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "IEC 60079 Series",
    edition: "2020 (Ed. 7.0)",
    publisher: "IEC",
    clause: "IECEx Hazardous-Area Markings",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "ISA-5.1",
    edition: "2022",
    publisher: "ISA",
    clause: "Instrumentation Symbols & Loop Tags",
    verifiedByTest: true,
  }),
  defineStandardRef({
    standard: "NAMUR NE 43",
    edition: "2003",
    publisher: "NAMUR",
    clause: "4–20 mA Failure Signal Diagnostics",
    verifiedByTest: true,
  }),
] as const;

function parseTabParam(raw: string | null): InstrumentationTabId {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as InstrumentationTabId;
  }
  return "signal";
}

export default function InstrumentationView() {
  const { t } = useI18n();
  const { search, refreshTick } = useHashRoute();

  const initialParams = new URLSearchParams(search);
  const [activeTab, setActiveTab] = useState<InstrumentationTabId>(() =>
    parseTabParam(initialParams.get("tab")),
  );

  const [signalForm, setSignalForm] = useState<SignalFormState>(() => ({
    signalType: "4-20mA",
    mode: "linear",
    direction: "sig2pv",
    lrv: "0",
    urv: "100",
    signalValue: initialParams.get("sig") ?? "12",
    processValue: "50",
    supplyV: "24",
    minTxV: "12",
    cableOhm: "25",
    loadOhm: "250",
  }));

  const [rtdForm, setRtdForm] = useState<RtdFormState>(() => {
    const rawType = initialParams.get("type")?.toUpperCase() ?? "PT100";
    const type: RtdType = (VALID_RTD_TYPES as readonly string[]).includes(rawType)
      ? (rawType as RtdType)
      : "PT100";
    const mode = initialParams.get("mode") === "r2t" ? "r2t" : "t2r";
    return {
      type,
      mode,
      inputValue: initialParams.get("val") ?? "100",
    };
  });

  const [tcForm, setTcForm] = useState<ThermocoupleFormState>(() => {
    const rawType = initialParams.get("type")?.toUpperCase() ?? "K";
    const type: ThermocoupleType = (VALID_TC_TYPES as readonly string[]).includes(rawType)
      ? (rawType as ThermocoupleType)
      : "K";
    const mode = initialParams.get("mode") === "mv2t" ? "mv2t" : "t2mv";
    return {
      type,
      mode,
      inputValue: initialParams.get("val") ?? "400",
      cjcC: "25",
    };
  });

  const [enclosureForm, setEnclosureForm] = useState<EnclosureFormState>(() => ({
    ipInput: initialParams.get("ip") ?? "IP67",
    ikInput: initialParams.get("ik") ?? "IK08",
    atexInput: initialParams.get("atex") ?? "II 2G Ex db IIC T4 Gb",
  }));

  const [tagsForm, setTagsForm] = useState<TagsFormState>(() => ({
    isaInput: initialParams.get("isa") ?? "PT-101A",
    kksInput: initialParams.get("kks") ?? "10LBA10AA001",
  }));

  const lastAppliedSigRef = useRef<string>(`${search}|${refreshTick}`);

  useEffect(() => {
    const handoffSig = `${search}|${refreshTick}`;
    if (lastAppliedSigRef.current === handoffSig) return;
    lastAppliedSigRef.current = handoffSig;

    const params = new URLSearchParams(search);
    const tab = params.get("tab");
    if (tab && (VALID_TABS as readonly string[]).includes(tab)) {
      setActiveTab(tab as InstrumentationTabId);
    }
    const sig = params.get("sig");
    if (sig) setSignalForm((prev) => ({ ...prev, signalValue: sig, direction: "sig2pv" }));
    const rawType = params.get("type")?.toUpperCase();
    if (tab === "rtd" && rawType && (VALID_RTD_TYPES as readonly string[]).includes(rawType)) {
      const val = params.get("val");
      const mode = params.get("mode") === "r2t" ? "r2t" : "t2r";
      setRtdForm((prev) => ({
        ...prev,
        type: rawType as RtdType,
        mode,
        inputValue: val ?? prev.inputValue,
      }));
    }
    if (tab === "tc" && rawType && (VALID_TC_TYPES as readonly string[]).includes(rawType)) {
      const val = params.get("val");
      const mode = params.get("mode") === "mv2t" ? "mv2t" : "t2mv";
      setTcForm((prev) => ({
        ...prev,
        type: rawType as ThermocoupleType,
        mode,
        inputValue: val ?? prev.inputValue,
      }));
    }
    const ip = params.get("ip");
    if (ip) setEnclosureForm((prev) => ({ ...prev, ipInput: ip }));
    const ik = params.get("ik");
    if (ik) setEnclosureForm((prev) => ({ ...prev, ikInput: ik }));
    const atex = params.get("atex");
    if (atex) setEnclosureForm((prev) => ({ ...prev, atexInput: atex }));
    const isa = params.get("isa");
    if (isa) setTagsForm((prev) => ({ ...prev, isaInput: isa }));
    const kks = params.get("kks");
    if (kks) setTagsForm((prev) => ({ ...prev, kksInput: kks }));
  }, [search, refreshTick]);

  return (
    <div className="flex flex-col gap-5">
      <SurfaceCard
        code="MOD-04"
        title={t(INSTRUMENTATION_COPY.header.title)}
        subtitle={t(INSTRUMENTATION_COPY.header.subtitle)}
        calibrationTicks
      >
        <div className="flex flex-wrap items-center gap-2" data-testid="inst-standards-strip">
          {HEADER_STANDARDS.map((ref) => (
            <StandardBadge key={ref.standard} refData={ref} />
          ))}
        </div>
      </SurfaceCard>

      <SegmentedControl
        ariaLabel={t(INSTRUMENTATION_COPY.header.title)}
        size="sm"
        gridClassName="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        value={activeTab}
        onChange={setActiveTab}
        options={VALID_TABS.map((tabId) => ({
          value: tabId,
          label: t(INSTRUMENTATION_COPY.tabs[tabId]),
        }))}
        dataTestId="inst-tabs"
      />

      {activeTab === "signal" ? (
        <SignalLoopTab
          form={signalForm}
          onChange={(patch) => setSignalForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "rtd" ? (
        <RtdTab
          form={rtdForm}
          onChange={(patch) => setRtdForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "tc" ? (
        <ThermocoupleTab
          form={tcForm}
          onChange={(patch) => setTcForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "enclosure" ? (
        <EnclosureAtexTab
          form={enclosureForm}
          onChange={(patch) => setEnclosureForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
      {activeTab === "tags" ? (
        <TagsSilTab
          form={tagsForm}
          onChange={(patch) => setTagsForm((prev) => ({ ...prev, ...patch }))}
        />
      ) : null}
    </div>
  );
}
