import type { ConversionHistoryRecord } from "@core/db/metraDb";
import { useI18n } from "@core/i18n/useI18n";
import { useHashRoute } from "@core/router/useHashRoute";
import {
  ReadoutDisplay,
  renderBidiProse,
  renderScientificSymbol,
  SegmentedControl,
  StandardBadge,
  SurfaceCard,
  TechValue,
  UnitInput,
} from "@core/ui";
import { UNIT_PROFILE_META, useUnitProfile } from "@core/units/UnitProfileProvider";
import { SaveToProjectButton } from "@core/workbench";
import {
  type AnyStandardReference,
  normalizeNumericInput,
  toPersianDigits,
  tryDec,
} from "@metra/engineering-core";
import {
  type ConversionMode,
  type ConversionNotation,
  convertToAllUnits,
  convertUnit,
  formatConversionEquation,
  type SigFigsSetting,
} from "@metra/engineering-core/converters";
import { getQuantityById, UNIT_QUANTITIES } from "@metra/standards-data/unit-converter";
import { AlertTriangle, ArrowLeftRight, BookmarkPlus, Check, Copy } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { CONVERTER_COPY, copyTextToClipboard } from "./copy";
import { HistoryPanel } from "./HistoryPanel";
import { type MatrixDisplayRow, MultiUnitMatrix } from "./MultiUnitMatrix";
import { QuantitySelector } from "./QuantitySelector";
import {
  clearConversionHistory,
  deleteConversionHistoryItem,
  loadConversionHistory,
  loadPinnedUnits,
  makePinnedUnitKey,
  saveConversionHistory,
  togglePinnedUnit,
} from "./storage";

const DEFAULT_QUANTITY_ID = "pressure";
const DEFAULT_INPUT_VALUE = "1";
const SIG_FIG_VALUES: readonly SigFigsSetting[] = [2, 3, 4, 5, 6, 7, 8, "full"];

function resolveInitialQuantity() {
  return getQuantityById(DEFAULT_QUANTITY_ID) ?? UNIT_QUANTITIES[0];
}

function parseRouteParams(search: string) {
  if (!search) return null;
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const qId = params.get("q");
  if (!qId) return null;
  const qty = getQuantityById(qId);
  if (!qty) return null;

  const fromParam = params.get("from");
  const toParam = params.get("to");
  const valueParam = params.get("v");
  const modeParam = params.get("mode");

  const fromUnitId =
    fromParam && qty.units.some((u) => u.id === fromParam) ? fromParam : qty.defaultFromId;
  const toUnitId = toParam && qty.units.some((u) => u.id === toParam) ? toParam : qty.defaultToId;
  const rawValue = valueParam !== null && valueParam.trim().length > 0 ? valueParam : null;
  const mode: ConversionMode = qty.supportsDelta
    ? modeParam === "delta"
      ? "delta"
      : "absolute"
    : "linear";

  return { qty, fromUnitId, toUnitId, rawValue, mode };
}

export default function ConverterModuleView() {
  const { t, locale, isRtl } = useI18n();
  const { unitProfile } = useUnitProfile();
  const { search, refreshTick } = useHashRoute();
  const targetSelectId = useId();
  const mobileQtySelectId = useId();

  const fallbackQuantity = resolveInitialQuantity();
  const [quantityId, setQuantityId] = useState<string>(fallbackQuantity?.id ?? DEFAULT_QUANTITY_ID);
  const [fromUnitId, setFromUnitId] = useState<string>(fallbackQuantity?.defaultFromId ?? "bar");
  const [toUnitId, setToUnitId] = useState<string>(fallbackQuantity?.defaultToId ?? "psi");
  const [inputValue, setInputValue] = useState<string>(DEFAULT_INPUT_VALUE);
  const [mode, setMode] = useState<ConversionMode>("linear");
  const [sigFigs, setSigFigs] = useState<SigFigsSetting>(6);
  const [notation, setNotation] = useState<ConversionNotation>("auto");

  const [history, setHistory] = useState<readonly ConversionHistoryRecord[]>([]);
  const [pinnedUnitKeys, setPinnedUnitKeys] = useState<ReadonlyMap<string, number>>(
    () => new Map(),
  );
  const [copiedResult, setCopiedResult] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const copyTimerRef = useRef<number | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    void loadConversionHistory().then((res) => {
      if (active && res.ok) setHistory(res.data);
    });
    void loadPinnedUnits().then((res) => {
      if (!active || !res.ok) return;
      const next = new Map<string, number>();
      for (const pin of res.data) {
        next.set(pin.key, pin.pinnedAt);
      }
      setPinnedUnitKeys(next);
    });
    return () => {
      active = false;
    };
  }, []);

  // Apply URL hash query params (e.g. from Ctrl+K quick converter) on mount and refreshTick
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshTick forces re-application when repeating the same Ctrl+K query
  useEffect(() => {
    const parsed = parseRouteParams(search);
    if (!parsed) return;
    setQuantityId(parsed.qty.id);
    setFromUnitId(parsed.fromUnitId);
    setToUnitId(parsed.toUnitId);
    setMode(parsed.mode);
    if (parsed.rawValue !== null) {
      setInputValue(parsed.rawValue);
    }
  }, [search, refreshTick]);

  const activeQuantity = useMemo(
    () => getQuantityById(quantityId) ?? resolveInitialQuantity(),
    [quantityId],
  );

  const handleSelectQuantity = useCallback((nextQtyId: string) => {
    const nextQty = getQuantityById(nextQtyId);
    if (!nextQty) return;
    setQuantityId(nextQty.id);
    setFromUnitId(nextQty.defaultFromId);
    setToUnitId(nextQty.defaultToId);
    setMode(nextQty.supportsDelta ? "absolute" : "linear");
  }, []);

  const handleSwapUnits = useCallback(() => {
    setFromUnitId(toUnitId);
    setToUnitId(fromUnitId);
  }, [fromUnitId, toUnitId]);

  const normalizedInput = useMemo(() => normalizeNumericInput(inputValue), [inputValue]);
  const isInputEmpty = inputValue.trim().length === 0;
  const isInputValid = useMemo(
    () => !isInputEmpty && normalizedInput.length > 0 && tryDec(normalizedInput) !== null,
    [isInputEmpty, normalizedInput],
  );
  const hasInputError = !isInputEmpty && !isInputValid;

  const activeMode: ConversionMode = activeQuantity?.supportsDelta
    ? mode === "delta"
      ? "delta"
      : "absolute"
    : "linear";

  const conversion = useMemo(() => {
    if (!activeQuantity || !isInputValid) return null;
    const safeFrom = activeQuantity.units.some((u) => u.id === fromUnitId)
      ? fromUnitId
      : activeQuantity.defaultFromId;
    const safeTo = activeQuantity.units.some((u) => u.id === toUnitId)
      ? toUnitId
      : activeQuantity.defaultToId;
    return convertUnit(normalizedInput, activeQuantity, safeFrom, safeTo, {
      mode: activeMode,
      sigFigs,
      notation,
    });
  }, [
    activeQuantity,
    activeMode,
    fromUnitId,
    isInputValid,
    normalizedInput,
    notation,
    sigFigs,
    toUnitId,
  ]);

  const baseUnit = useMemo(
    () => activeQuantity?.units.find((u) => u.id === activeQuantity.baseUnitId),
    [activeQuantity],
  );

  const fromUnit = useMemo(() => {
    if (!activeQuantity) return undefined;
    return (
      activeQuantity.units.find((u) => u.id === fromUnitId) ??
      activeQuantity.units.find((u) => u.id === activeQuantity.defaultFromId) ??
      activeQuantity.units[0]
    );
  }, [activeQuantity, fromUnitId]);

  const toUnit = useMemo(() => {
    if (!activeQuantity) return undefined;
    return (
      activeQuantity.units.find((u) => u.id === toUnitId) ??
      activeQuantity.units.find((u) => u.id === activeQuantity.defaultToId) ??
      activeQuantity.units[0]
    );
  }, [activeQuantity, toUnitId]);

  const equation = useMemo(() => {
    if (!activeQuantity || !fromUnit || !toUnit) return "";
    return formatConversionEquation(activeQuantity, fromUnit, toUnit, activeMode);
  }, [activeQuantity, activeMode, fromUnit, toUnit]);

  const matrixRows = useMemo<readonly MatrixDisplayRow[]>(() => {
    if (!activeQuantity || !fromUnit || !toUnit) return [];
    if (!isInputValid) {
      return activeQuantity.units.map((unit) => ({
        id: unit.id,
        unit,
        formatted: "—",
        numericSortValue: "0",
        isSource: unit.id === fromUnit.id,
        isTarget: unit.id === toUnit.id,
        isPinned: pinnedUnitKeys.has(makePinnedUnitKey(activeQuantity.id, unit.id)),
        pinnedAt: pinnedUnitKeys.get(makePinnedUnitKey(activeQuantity.id, unit.id)) ?? 0,
      }));
    }
    const evaluated = convertToAllUnits(normalizedInput, activeQuantity, fromUnit.id, {
      mode: activeMode,
      sigFigs,
      notation,
    });
    return evaluated.map((row) => ({
      id: row.unit.id,
      unit: row.unit,
      formatted: row.formatted,
      numericSortValue: row.value.toString(),
      isSource: row.isSource,
      isTarget: row.unit.id === toUnit.id,
      isPinned: pinnedUnitKeys.has(makePinnedUnitKey(activeQuantity.id, row.unit.id)),
      pinnedAt: pinnedUnitKeys.get(makePinnedUnitKey(activeQuantity.id, row.unit.id)) ?? 0,
    }));
  }, [
    activeMode,
    activeQuantity,
    fromUnit,
    isInputValid,
    normalizedInput,
    notation,
    pinnedUnitKeys,
    sigFigs,
    toUnit,
  ]);

  const activeStandards = useMemo<readonly AnyStandardReference[]>(() => {
    if (!activeQuantity) return [];
    const seen = new Set<string>();
    const out: AnyStandardReference[] = [];
    for (const ref of [activeQuantity.standardRef, fromUnit?.standardRef, toUnit?.standardRef]) {
      if (!ref) continue;
      const key = `${ref.standard}-${ref.edition}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(ref);
    }
    return out;
  }, [activeQuantity, fromUnit, toUnit]);

  const referenceConditions = useMemo(() => {
    const out: Array<{ readonly symbol: string; readonly text: string }> = [];
    if (fromUnit?.referenceCondition) {
      out.push({ symbol: fromUnit.symbol, text: t(fromUnit.referenceCondition) });
    }
    if (toUnit?.referenceCondition && toUnit.id !== fromUnit?.id) {
      out.push({ symbol: toUnit.symbol, text: t(toUnit.referenceCondition) });
    }
    return out;
  }, [fromUnit, toUnit, t]);

  const sourceUnitOptions = useMemo(
    () =>
      activeQuantity
        ? activeQuantity.units.map((u) => ({
            id: u.id,
            symbol: u.symbol,
            label: t(u.name),
          }))
        : [],
    [activeQuantity, t],
  );

  const sigFigOptions = useMemo(
    () =>
      SIG_FIG_VALUES.map((val) => ({
        value: String(val),
        label:
          val === "full"
            ? t(CONVERTER_COPY.sigFigsFull)
            : locale === "fa"
              ? toPersianDigits(String(val))
              : String(val),
      })),
    [locale, t],
  );

  const notationOptions = useMemo(
    () => [
      { value: "auto" as const, label: t(CONVERTER_COPY.notation.auto) },
      { value: "fixed" as const, label: t(CONVERTER_COPY.notation.fixed) },
      { value: "scientific" as const, label: t(CONVERTER_COPY.notation.scientific) },
    ],
    [t],
  );

  const tempModeOptions = useMemo(
    () => [
      { value: "absolute" as const, label: t(CONVERTER_COPY.tempModeAbsolute) },
      { value: "delta" as const, label: t(CONVERTER_COPY.tempModeDelta) },
    ],
    [t],
  );

  const handleCopyResult = useCallback(async () => {
    if (!conversion) return;
    const text = `${conversion.formatted} ${conversion.toUnit.symbol}`;
    const ok = await copyTextToClipboard(text);
    if (!ok) return;
    setCopiedResult(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedResult(false);
      copyTimerRef.current = null;
    }, 1500);
  }, [conversion]);

  const handleSaveHistory = useCallback(async () => {
    if (!activeQuantity || !conversion || !fromUnit || !toUnit) return;
    const res = await saveConversionHistory({
      quantityId: activeQuantity.id,
      inputValue: normalizedInput,
      fromUnitId: fromUnit.id,
      toUnitId: toUnit.id,
      outputValue: conversion.formatted,
      mode: activeMode,
      sigFigs,
      notation,
    });
    if (!res.ok) {
      return;
    }
    setHistory(res.data);
    setSavedNotice(true);
    if (saveTimerRef.current !== null) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      setSavedNotice(false);
      saveTimerRef.current = null;
    }, 1500);
  }, [
    activeMode,
    activeQuantity,
    conversion,
    fromUnit,
    normalizedInput,
    notation,
    sigFigs,
    toUnit,
  ]);

  const handleFormSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void handleSaveHistory();
    },
    [handleSaveHistory],
  );

  const handleTogglePin = useCallback(async (qtyId: string, unitId: string) => {
    const res = await togglePinnedUnit(qtyId, unitId);
    if (!res.ok) return;
    const key = makePinnedUnitKey(qtyId, unitId);
    setPinnedUnitKeys((prev) => {
      const next = new Map(prev);
      if (res.pinned) {
        next.set(key, Date.now());
      } else {
        next.delete(key);
      }
      return next;
    });
  }, []);

  const handleRestoreHistory = useCallback((record: ConversionHistoryRecord) => {
    const qty = getQuantityById(record.quantityId);
    if (!qty) return;
    setQuantityId(qty.id);
    setFromUnitId(
      qty.units.some((u) => u.id === record.fromUnitId) ? record.fromUnitId : qty.defaultFromId,
    );
    setToUnitId(
      qty.units.some((u) => u.id === record.toUnitId) ? record.toUnitId : qty.defaultToId,
    );
    setInputValue(record.inputValue);
    setMode(qty.supportsDelta ? (record.mode === "delta" ? "delta" : "absolute") : "linear");
    setSigFigs(
      record.sigFigs === "full" ||
        (typeof record.sigFigs === "number" && record.sigFigs >= 2 && record.sigFigs <= 8)
        ? (record.sigFigs as SigFigsSetting)
        : 6,
    );
    setNotation(record.notation);
  }, []);

  const handleDeleteHistory = useCallback(async (id: number) => {
    const res = await deleteConversionHistoryItem(id);
    if (res.ok) {
      setHistory(res.data);
    }
  }, []);

  const handleClearHistory = useCallback(async () => {
    const ok = await clearConversionHistory();
    if (ok) {
      setHistory([]);
    }
  }, []);

  if (!activeQuantity || !fromUnit || !toUnit) {
    return null;
  }

  const deltaPrefix = activeMode === "delta" ? "Δ" : "";
  const readoutUnitLabel = `${deltaPrefix}${toUnit.symbol}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Module Header */}
      <SurfaceCard
        code="MOD-01"
        title={t(CONVERTER_COPY.title)}
        subtitle={t(CONVERTER_COPY.subtitle)}
        calibrationTicks
        headerAction={
          <div className="flex flex-wrap items-center gap-1.5">
            {activeStandards.map((ref) => (
              <StandardBadge key={`${ref.standard}-${ref.edition}`} refData={ref} compact />
            ))}
          </div>
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-xs leading-relaxed text-ink-muted">
          <p>{renderBidiProse(t(CONVERTER_COPY.quickTip), isRtl)}</p>
          <button
            type="button"
            data-testid="unit-profile-quick-chip"
            onClick={() => {
              const target =
                unitProfile === "si"
                  ? { q: "pressure", from: "pa", to: "bar" }
                  : unitProfile === "us-imperial"
                    ? { q: "pressure", from: "psi", to: "bar" }
                    : { q: "pressure", from: "bar", to: "psi" };
              const qty = getQuantityById(target.q);
              if (!qty) return;
              setQuantityId(qty.id);
              setFromUnitId(
                qty.units.some((u) => u.id === target.from) ? target.from : qty.defaultFromId,
              );
              setToUnitId(qty.units.some((u) => u.id === target.to) ? target.to : qty.defaultToId);
              setMode(qty.supportsDelta ? "absolute" : "linear");
            }}
            className="metra-transition metra-control-border border-accent/60 bg-surface hover:border-accent text-ink inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-medium cursor-pointer"
          >
            <span>{renderBidiProse(t(UNIT_PROFILE_META[unitProfile].shortLabel), isRtl)}</span>
            <TechValue className="text-accent">
              {unitProfile === "si"
                ? "Pa → bar"
                : unitProfile === "us-imperial"
                  ? "psi → bar"
                  : "bar → psi"}
            </TechValue>
          </button>
        </div>
      </SurfaceCard>

      {/* Main Responsive Converter Layout */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Sidebar: Quantity Selector & Offline History */}
        <div className="order-2 flex flex-col gap-4 lg:order-1 lg:col-span-4 lg:sticky lg:top-20 lg:self-start">
          <QuantitySelector
            quantities={UNIT_QUANTITIES}
            selectedQuantityId={activeQuantity.id}
            onSelectQuantity={handleSelectQuantity}
          />
          <HistoryPanel
            items={history}
            onRestore={handleRestoreHistory}
            onDelete={(id) => {
              void handleDeleteHistory(id);
            }}
            onClearAll={() => {
              void handleClearHistory();
            }}
          />
        </div>

        {/* Main Column: Active Converter & Multi-Unit Matrix */}
        <div className="order-1 flex min-w-0 flex-col gap-4 lg:order-2 lg:col-span-8">
          <SurfaceCard
            title={t(activeQuantity.name)}
            code={baseUnit?.symbol ?? activeQuantity.baseUnitId}
            headerAction={
              activeQuantity.supportsDelta ? (
                <SegmentedControl
                  dataTestId="temp-mode-toggle"
                  options={tempModeOptions}
                  value={activeMode === "delta" ? "delta" : "absolute"}
                  onChange={(nextMode) => setMode(nextMode)}
                  ariaLabel={t(CONVERTER_COPY.tempModeLabel)}
                  size="sm"
                  className="w-full md:w-auto"
                />
              ) : undefined
            }
          >
            <div className="flex flex-col gap-4">
              {/* Mobile Quick Quantity Picker */}
              <div className="flex flex-col gap-1.5 lg:hidden">
                <label htmlFor={mobileQtySelectId} className="text-xs font-medium text-ink-muted">
                  {t(CONVERTER_COPY.quantityQuickLabel)}
                </label>
                <select
                  id={mobileQtySelectId}
                  value={activeQuantity.id}
                  onChange={(e) => handleSelectQuantity(e.target.value)}
                  className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed w-full rounded-[var(--radius-control)] px-3 py-2 text-sm text-ink outline-none cursor-pointer"
                >
                  {UNIT_QUANTITIES.map((q) => (
                    <option key={q.id} value={q.id}>
                      {t(q.name)}
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-start">
                  <div className="md:col-span-5">
                    <UnitInput
                      label={t(CONVERTER_COPY.inputLabel)}
                      value={inputValue}
                      onChange={(raw) => setInputValue(raw)}
                      units={sourceUnitOptions}
                      selectedUnitId={fromUnit.id}
                      onUnitChange={setFromUnitId}
                      inputTestId="converter-input"
                      selectTestId="from-unit-select"
                      selectAriaLabel={t(CONVERTER_COPY.fromUnitAria)}
                      error={hasInputError ? t(CONVERTER_COPY.invalidInputError) : undefined}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-2 md:items-center">
                    <span
                      aria-hidden="true"
                      className="hidden text-xs leading-4 select-none md:block"
                    >
                      &nbsp;
                    </span>
                    <button
                      type="button"
                      data-testid="swap-units-button"
                      onClick={handleSwapUnits}
                      aria-label={t(CONVERTER_COPY.swapUnits)}
                      title={t(CONVERTER_COPY.swapUnits)}
                      className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent hover:text-accent text-ink inline-flex h-[38px] w-full md:w-[44px] items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
                    >
                      <ArrowLeftRight
                        className="h-4 w-4 rotate-90 md:rotate-0"
                        aria-hidden="true"
                      />
                    </button>
                  </div>

                  <div className="flex flex-col gap-1.5 md:col-span-5">
                    <label
                      htmlFor={targetSelectId}
                      className="text-xs leading-4 font-medium text-ink-muted"
                    >
                      {t(CONVERTER_COPY.targetUnitLabel)}
                    </label>
                    <select
                      id={targetSelectId}
                      data-testid="to-unit-select"
                      value={toUnit.id}
                      onChange={(e) => setToUnitId(e.target.value)}
                      className="metra-transition metra-control-border border-border focus:border-accent bg-surface-recessed h-[38px] w-full rounded-[var(--radius-control)] px-3 py-2 text-sm text-ink outline-none cursor-pointer"
                    >
                      {activeQuantity.units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {`\u2066${u.symbol}\u2069 — ${t(u.name)}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Readout + Copy / Save Controls */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
                  <div data-testid="converter-readout" className="min-w-0 flex-1">
                    <ReadoutDisplay
                      label={t(CONVERTER_COPY.resultLabel)}
                      value={conversion ? conversion.formatted : "—"}
                      unit={readoutUnitLabel}
                      status={
                        hasInputError
                          ? "limit"
                          : isInputEmpty
                            ? "idle"
                            : conversion?.belowAbsoluteZero
                              ? "warning"
                              : "nominal"
                      }
                      size="lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:flex sm:w-28 sm:flex-col">
                    <button
                      type="button"
                      data-testid="copy-result-button"
                      disabled={!conversion}
                      onClick={() => {
                        void handleCopyResult();
                      }}
                      className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-accent text-ink inline-flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      {copiedResult ? (
                        <Check className="h-3.5 w-3.5 text-status-ok" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      )}
                      <span>
                        {copiedResult ? t(CONVERTER_COPY.copied) : t(CONVERTER_COPY.copyResult)}
                      </span>
                    </button>
                    <button
                      type="submit"
                      data-testid="save-history-button"
                      disabled={!conversion}
                      className="metra-transition metra-control-border border-accent bg-accent text-accent-fg inline-flex flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-xs font-medium cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                    >
                      {savedNotice ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {savedNotice
                          ? t(CONVERTER_COPY.savedFeedback)
                          : t(CONVERTER_COPY.saveToHistory)}
                      </span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Formula Transparency Strip */}
              <div className="flex flex-col gap-1.5 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="shrink-0 text-[11px] font-medium text-ink-muted">
                    {t(CONVERTER_COPY.formulaLabel)}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <bdi
                      dir="ltr"
                      className="block max-w-full font-mono tabular-nums overflow-x-auto overflow-y-hidden whitespace-nowrap py-0.5 text-xs font-medium text-ink metra-scrollbar"
                    >
                      {renderScientificSymbol(equation)}
                    </bdi>
                    <SaveToProjectButton
                      dataTestId="save-calc-converter"
                      disabled={!conversion || !activeQuantity}
                      buildPayload={() => {
                        if (!conversion || !activeQuantity) return null;
                        return {
                          moduleId: "converter",
                          toolTitle: {
                            fa: `تبدیل یکای ${activeQuantity.name.fa}`,
                            en: `Unit Conversion — ${activeQuantity.name.en}`,
                          },
                          route: `/converter?q=${activeQuantity.id}&from=${fromUnit.id}&to=${toUnit.id}&v=${encodeURIComponent(normalizedInput)}`,
                          standardRefs: [activeQuantity.standardRef],
                          inputs: [
                            {
                              label: { fa: "مقدار ورودی", en: "Input Value" },
                              value: normalizedInput,
                              unit: fromUnit.symbol,
                              isCode: true,
                            },
                            {
                              label: { fa: "حالت", en: "Mode" },
                              value:
                                activeMode === "linear"
                                  ? { fa: "خطی", en: "Linear" }
                                  : activeMode === "absolute"
                                    ? { fa: "آفین (مطلق)", en: "Affine (Absolute)" }
                                    : { fa: "تفاوت دما (ΔT)", en: "Delta (ΔT)" },
                              isCode: false,
                            },
                          ],
                          outputs: [
                            {
                              label: { fa: "نتیجه تبدیل", en: "Converted Result" },
                              value: conversion.formatted,
                              unit: readoutUnitLabel,
                              highlight: true,
                              isCode: true,
                            },
                            {
                              label: { fa: "معادله", en: "Equation" },
                              value: equation,
                              isCode: true,
                            },
                          ],
                          verdict: conversion.belowAbsoluteZero
                            ? {
                                status: "warning",
                                label: {
                                  fa: "زیر صفر مطلق (0 K)",
                                  en: "Below absolute zero (0 K)",
                                },
                              }
                            : undefined,
                        };
                      }}
                    />
                  </div>
                </div>
                {referenceConditions.map((note) => (
                  <p key={note.symbol} className="text-[11px] leading-relaxed text-ink-muted">
                    <TechValue className="font-semibold text-accent">
                      {renderScientificSymbol(note.symbol)}
                    </TechValue>
                    <span>: </span>
                    {renderBidiProse(note.text, isRtl)}
                  </p>
                ))}
              </div>

              {conversion?.belowAbsoluteZero ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-status-warn bg-surface-recessed px-3 py-2 text-xs text-status-warn"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{renderBidiProse(t(CONVERTER_COPY.belowAbsoluteZeroWarning), isRtl)}</span>
                </div>
              ) : null}

              {/* Precision & Notation Controls */}
              <div className="grid grid-cols-1 gap-3 metra-border-t border-border pt-3 sm:grid-cols-12">
                <div className="flex flex-col gap-1.5 sm:col-span-7">
                  <span className="text-[11px] font-medium text-ink-muted">
                    {t(CONVERTER_COPY.sigFigsLabel)}
                  </span>
                  <SegmentedControl
                    dataTestId="sigfigs-control"
                    options={sigFigOptions}
                    value={String(sigFigs)}
                    onChange={(next) => {
                      if (next === "full") {
                        setSigFigs("full");
                      } else {
                        const num = Number(next);
                        if (num >= 2 && num <= 8) {
                          setSigFigs(num as SigFigsSetting);
                        }
                      }
                    }}
                    ariaLabel={t(CONVERTER_COPY.sigFigsLabel)}
                    size="sm"
                    gridClassName="grid-cols-4 sm:grid-cols-8"
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-5">
                  <span className="text-[11px] font-medium text-ink-muted">
                    {t(CONVERTER_COPY.notationLabel)}
                  </span>
                  <SegmentedControl
                    dataTestId="notation-control"
                    options={notationOptions}
                    value={notation}
                    onChange={setNotation}
                    ariaLabel={t(CONVERTER_COPY.notationLabel)}
                    size="sm"
                    gridClassName="grid-cols-3"
                  />
                </div>
              </div>
            </div>
          </SurfaceCard>

          <MultiUnitMatrix
            quantity={activeQuantity}
            rows={matrixRows}
            pinnedUnitKeys={pinnedUnitKeys}
            onTogglePin={(qId, uId) => {
              void handleTogglePin(qId, uId);
            }}
            onSelectTargetUnit={setToUnitId}
          />
        </div>
      </div>
    </div>
  );
}
