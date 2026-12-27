import { useI18n } from "@core/i18n/useI18n";
import { MicroLedStatus, renderBidiProse, TechValue } from "@core/ui";
import { hasPersianOrArabic } from "@metra/engineering-core";
import { ArrowRight, Eye, EyeOff, Radio, ShieldBan, Trash2, X } from "lucide-react";
import { useState } from "react";
import {
  BANNED_MODELS,
  getRouteTimeoutMs,
  isBannedModel,
  LOCKED_ROUTE_ORDER,
  METRA_AI_LOCKED_CONFIG,
  METRA_HEALTH_CHECK_TOKEN,
  normalizeBaseUrl,
} from "./config";
import { AI_COPY } from "./copy";
import {
  type AiHealthCheckResult,
  formatLocalizedAiError,
  type LocalizedAiError,
  runAiHealthCheck,
} from "./gapgptClient";
import { type AiStoredSettings, clearStoredApiKey, writeStoredApiKey } from "./storage";

export interface AiSettingsPanelProps {
  readonly settings: AiStoredSettings;
  readonly apiKey: string;
  readonly online: boolean;
  readonly onUpdateSettings: (patch: Partial<AiStoredSettings>) => void;
  readonly onApiKeyChange: (nextKey: string) => void;
}

export function AiSettingsPanel({
  settings,
  apiKey,
  online,
  onUpdateSettings,
  onApiKeyChange,
}: AiSettingsPanelProps) {
  const { t, locale, isRtl } = useI18n();
  const [showKey, setShowKey] = useState(false);
  const [pinging, setPinging] = useState(false);
  const [pingResult, setPingResult] = useState<AiHealthCheckResult | null>(null);
  const [pingError, setPingError] = useState<LocalizedAiError | null>(null);
  const [modelCheckInput, setModelCheckInput] = useState("");

  const primaryUrlValid = normalizeBaseUrl(settings.baseUrl) !== null;
  const fallbackUrlValid =
    !settings.iranFallbackBaseUrl.trim() || normalizeBaseUrl(settings.iranFallbackBaseUrl) !== null;
  const modelCheckBanned = modelCheckInput.trim().length > 0 && isBannedModel(modelCheckInput);

  const handleKeyInput = (val: string) => {
    onApiKeyChange(val);
    writeStoredApiKey(val, settings.rememberKeyOnDevice);
  };

  const handleToggleRemember = () => {
    const nextRemember = !settings.rememberKeyOnDevice;
    onUpdateSettings({ rememberKeyOnDevice: nextRemember });
    writeStoredApiKey(apiKey, nextRemember);
  };

  const handleClearKey = () => {
    onApiKeyChange("");
    clearStoredApiKey();
    setPingResult(null);
    setPingError(null);
  };

  const handlePing = async () => {
    setPinging(true);
    setPingError(null);
    setPingResult(null);
    try {
      const res = await runAiHealthCheck({ settings, apiKey });
      setPingResult(res);
    } catch (err) {
      setPingError(formatLocalizedAiError(err, locale, "ping"));
    } finally {
      setPinging(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Endpoints & Failover */}
      <section className="metra-border border-border bg-surface rounded-[var(--radius-card)] p-3.5 flex flex-col gap-3">
        <h3 className="text-xs font-semibold text-ink">{t(AI_COPY.settings.endpointTitle)}</h3>

        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          <span>{renderBidiProse(t(AI_COPY.settings.primaryUrl), isRtl)}</span>
          <input
            type="url"
            dir="ltr"
            data-testid="ai-base-url-input"
            value={settings.baseUrl}
            onChange={(e) => onUpdateSettings({ baseUrl: e.target.value })}
            placeholder={METRA_AI_LOCKED_CONFIG.baseUrl}
            className={`metra-control-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none font-mono ${
              primaryUrlValid ? "border-border focus:border-accent" : "border-status-danger"
            }`.trim()}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs text-ink-muted">
          <span>{t(AI_COPY.settings.fallbackUrl)}</span>
          <input
            type="url"
            dir="ltr"
            data-testid="ai-fallback-url-input"
            value={settings.iranFallbackBaseUrl}
            onChange={(e) => onUpdateSettings({ iranFallbackBaseUrl: e.target.value })}
            placeholder={METRA_AI_LOCKED_CONFIG.iranFallbackBaseUrl}
            className={`metra-control-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none font-mono ${
              fallbackUrlValid ? "border-border focus:border-accent" : "border-status-danger"
            }`.trim()}
          />
        </label>

        <label className="flex items-start gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            data-testid="ai-enable-fallback-toggle"
            checked={settings.enableIranFallback}
            onChange={(e) => onUpdateSettings({ enableIranFallback: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--metra-accent)] cursor-pointer"
          />
          <span className="leading-relaxed">
            {renderBidiProse(t(AI_COPY.settings.enableFallback), isRtl)}
          </span>
        </label>

        <label className="flex items-start gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            data-testid="ai-iran-resilience-toggle"
            checked={settings.iranResilienceMode}
            onChange={(e) => onUpdateSettings({ iranResilienceMode: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--metra-accent)] cursor-pointer"
          />
          <span className="leading-relaxed">
            {renderBidiProse(t(AI_COPY.settings.iranResilience), isRtl)}
          </span>
        </label>
      </section>

      {/* BYOK API Key Storage */}
      <section className="metra-border border-border bg-surface rounded-[var(--radius-card)] p-3.5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-ink">
            {renderBidiProse(t(AI_COPY.settings.apiKeyLabel), isRtl)}
          </h3>
          {apiKey.trim().length > 0 ? (
            <button
              type="button"
              data-testid="ai-clear-key-btn"
              onClick={handleClearKey}
              className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-status-danger text-status-danger inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1 text-[11px] font-medium cursor-pointer"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>{renderBidiProse(t(AI_COPY.settings.clearKey), isRtl)}</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-stretch gap-1.5" dir="ltr">
          <input
            type={showKey ? "text" : "password"}
            dir="ltr"
            autoComplete="off"
            spellCheck={false}
            data-testid="ai-api-key-input"
            value={apiKey}
            onChange={(e) => handleKeyInput(e.target.value)}
            placeholder="sk-..."
            className={`metra-control-border border-border focus:border-accent bg-surface-recessed min-w-0 flex-1 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-ink outline-none ${
              hasPersianOrArabic(apiKey) ? "" : "font-mono"
            }`.trim()}
          />
          <button
            type="button"
            onClick={() => setShowKey((prev) => !prev)}
            aria-label={
              showKey ? (isRtl ? "مخفی کردن کلید" : "Hide key") : isRtl ? "نمایش کلید" : "Show key"
            }
            className="metra-transition metra-control-border border-border bg-surface-recessed hover:border-border-strong text-ink-muted hover:text-ink inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] cursor-pointer"
          >
            {showKey ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        <label className="flex items-start gap-2 text-xs text-ink cursor-pointer">
          <input
            type="checkbox"
            data-testid="ai-remember-key-toggle"
            checked={settings.rememberKeyOnDevice}
            onChange={handleToggleRemember}
            className="mt-0.5 h-4 w-4 accent-[var(--metra-accent)] cursor-pointer"
          />
          <span>{renderBidiProse(t(AI_COPY.settings.rememberKey), isRtl)}</span>
        </label>

        <p className="text-[11px] leading-relaxed text-ink-muted">
          {renderBidiProse(t(AI_COPY.settings.apiKeyHint), isRtl)}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            data-testid="ai-ping-btn"
            disabled={!online || !apiKey.trim() || !primaryUrlValid || pinging}
            onClick={() => {
              void handlePing();
            }}
            className="metra-transition metra-control-border border-accent bg-accent text-accent-fg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {pinging
                ? t(AI_COPY.settings.pinging)
                : renderBidiProse(t(AI_COPY.settings.pingBtn), isRtl)}
            </span>
          </button>
        </div>

        {pingResult ? (
          <div
            data-testid="ai-ping-result"
            className="metra-border border-border bg-surface-recessed rounded-[var(--radius-control)] p-2.5 flex flex-col gap-1.5 text-xs"
          >
            <MicroLedStatus
              status={pingResult.ok ? "nominal" : "warning"}
              label={
                pingResult.ok
                  ? isRtl
                    ? `اتصال موفق (${METRA_HEALTH_CHECK_TOKEN})`
                    : `Connected (${METRA_HEALTH_CHECK_TOKEN})`
                  : isRtl
                    ? "پاسخ دریافت شد اما توکن تأیید مطابقت نداشت"
                    : "Responded without exact expected token"
              }
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted">
              <TechValue>{pingResult.model}</TechValue>
              <TechValue>{`${pingResult.latencyMs} ms`}</TechValue>
              <TechValue>{pingResult.baseUrl}</TechValue>
              {pingResult.usedEndpointFallback || pingResult.usedModelFallback ? (
                <span className="rounded metra-border border-status-warn px-1.5 py-0.5 text-[10px] text-status-warn">
                  {t(AI_COPY.chat.fallbackBadge)}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {pingError ? (
          <div
            role="alert"
            data-testid="ai-ping-error"
            className="metra-border border-status-danger bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-2 text-xs text-status-danger flex items-start justify-between gap-2"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span>{renderBidiProse(pingError.message, isRtl)}</span>
              {pingError.techDetail ? (
                <TechValue className="rounded metra-border border-status-danger/40 bg-surface px-1.5 py-0.5 text-[10px]">
                  {pingError.techDetail}
                </TechValue>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => setPingError(null)}
              aria-label={isRtl ? "بستن خطا" : "Dismiss error"}
              className="shrink-0 rounded p-0.5 hover:bg-surface text-status-danger cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </section>

      {/* Locked Route Map — Responsive Spacious Cards (QA-118) */}
      <section className="metra-border border-border bg-surface rounded-[var(--radius-card)] p-3.5 flex flex-col gap-2.5">
        <h3 className="text-xs font-semibold text-ink">
          {renderBidiProse(t(AI_COPY.settings.lockedRoutesTitle), isRtl)}
        </h3>
        <div data-testid="ai-locked-routes-table" className="flex flex-col gap-2">
          {LOCKED_ROUTE_ORDER.map((id) => {
            const r = METRA_AI_LOCKED_CONFIG.routes[id];
            const timeoutSec = Math.round(getRouteTimeoutMs(id) / 1000);
            return (
              <div
                key={id}
                className="metra-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-3 py-2.5 flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <TechValue className="text-[11px] font-semibold text-accent">{r.id}</TechValue>
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                      {renderBidiProse(isRtl ? r.purposeFa : r.purposeEn, isRtl)}
                    </p>
                  </div>
                  <TechValue className="shrink-0 rounded metra-border border-border bg-surface px-1.5 py-0.5 text-[10px] text-ink-subtle">
                    {`${timeoutSec} s`}
                  </TechValue>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <TechValue className="rounded metra-border border-accent/40 bg-surface px-2 py-0.5 text-[10px] font-medium text-ink">
                    {r.primary}
                  </TechValue>
                  {r.fallback ? (
                    <>
                      <ArrowRight
                        className={`h-3 w-3 text-ink-subtle shrink-0 ${isRtl ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                      <TechValue className="rounded metra-border border-border bg-surface px-2 py-0.5 text-[10px] text-ink-muted">
                        {r.fallback}
                      </TechValue>
                    </>
                  ) : null}
                  <TechValue className="ms-auto rounded metra-border border-border bg-surface px-1.5 py-0.5 text-[10px] text-ink-subtle">
                    {r.maxTokens > 0 ? `max ${r.maxTokens}` : "STT"}
                  </TechValue>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Banned Model Policy */}
      <section
        data-testid="ai-banned-models-card"
        className="metra-border border-status-warn/60 bg-surface rounded-[var(--radius-card)] p-3.5 flex flex-col gap-2.5"
      >
        <div className="flex items-center gap-1.5">
          <ShieldBan className="h-4 w-4 shrink-0 text-status-warn" aria-hidden="true" />
          <h3 className="text-xs font-semibold text-ink">
            {renderBidiProse(t(AI_COPY.settings.bannedTitle), isRtl)}
          </h3>
        </div>
        <p className="text-[11px] leading-relaxed text-ink-muted">
          {renderBidiProse(t(AI_COPY.settings.bannedExplanation), isRtl)}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {BANNED_MODELS.map((modelId) => (
            <TechValue
              key={modelId}
              className="rounded-[var(--radius-control)] metra-border border-status-danger/50 bg-surface-recessed px-2 py-0.5 text-[10px] font-medium text-status-danger"
            >
              {modelId}
            </TechValue>
          ))}
        </div>
        <label className="flex flex-col gap-1 text-[11px] text-ink-muted pt-1">
          <span>
            {isRtl ? "بررسی سریع شناسه مدل در برابر لیست مسدود:" : "Quick model-ID policy check:"}
          </span>
          <input
            type="text"
            dir="ltr"
            data-testid="ai-model-check-input"
            value={modelCheckInput}
            onChange={(e) => setModelCheckInput(e.target.value)}
            placeholder="e.g. gpt-5-nano"
            className={`metra-control-border bg-surface-recessed rounded-[var(--radius-control)] px-2.5 py-1 text-xs text-ink outline-none ${
              hasPersianOrArabic(modelCheckInput) ? "" : "font-mono"
            } ${modelCheckBanned ? "border-status-danger" : "border-border focus:border-accent"}`.trim()}
          />
        </label>
        {modelCheckBanned ? (
          <p role="alert" className="text-[11px] font-medium text-status-danger">
            {isRtl
              ? "این مدل در فهرست مدل‌های ممنوعه METRA قرار دارد و در زمان اجرا مسدود می‌شود."
              : "Blocked: this model is in METRA's BANNED_MODELS guard list and will be rejected."}
          </p>
        ) : null}
      </section>
    </div>
  );
}
