import type { AiMessageRecord } from "@core/db/metraDb";
import { useI18n } from "@core/i18n/useI18n";
import { navigateToRoute, useHashRoute } from "@core/router/useHashRoute";
import {
  MicroLedStatus,
  renderBidiProse,
  SegmentedControl,
  SlideDrawer,
  TechValue,
} from "@core/ui";
import { ArrowUpRight, Mic, MicOff, Send, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AiMessageContent } from "./AiMessageContent";
import { AiSettingsPanel } from "./AiSettingsPanel";
import { type AiCopilotMode, METRA_AI_LOCKED_CONFIG, resolveCopilotRouteId } from "./config";
import { AI_COPY, getRouteQuickPrompts } from "./copy";
import {
  AiClientError,
  formatLocalizedAiError,
  type LocalizedAiError,
  runCopilotEngineeringQuery,
  transcribeAudioWithWhisper,
} from "./gapgptClient";
import { NameplateScannerTab } from "./NameplateScannerTab";
import {
  AI_SETTINGS_CHANGED_EVENT,
  type AiStoredSettings,
  appendAiMessages,
  clearAiMessages,
  loadAiMessages,
  MAX_AI_MESSAGES,
  readAiSettings,
  readStoredApiKey,
  writeAiSettings,
} from "./storage";
import {
  type ActiveVoiceRecorder,
  convertAudioBlobToWav16k,
  isMediaRecorderSupported,
  isWebSpeechSupported,
  MIN_VOICE_DURATION_SEC,
  type SpeechSessionHandle,
  startAudioRecorder,
  startBrowserSpeechRecognition,
} from "./voice";

export type AiDrawerTabId = "chat" | "nameplate" | "settings";

export interface AiCopilotDrawerProps {
  readonly open: boolean;
  readonly initialTab?: AiDrawerTabId;
  readonly onClose: () => void;
}

function makeMessageId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

function mergeAiMessages(
  prev: readonly AiMessageRecord[],
  incoming: readonly AiMessageRecord[],
): AiMessageRecord[] {
  const byId = new Map<string, AiMessageRecord>();
  for (const m of prev) byId.set(m.id, m);
  for (const m of incoming) byId.set(m.id, m);
  return Array.from(byId.values())
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-MAX_AI_MESSAGES);
}

export function AiCopilotDrawer({ open, initialTab = "chat", onClose }: AiCopilotDrawerProps) {
  const { t, locale, isRtl } = useI18n();
  const { route } = useHashRoute();

  const [activeTab, setActiveTab] = useState<AiDrawerTabId>(initialTab);
  const [settings, setSettings] = useState<AiStoredSettings>(() => readAiSettings());
  const [apiKey, setApiKey] = useState<string>(() => readStoredApiKey());
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );

  const [messages, setMessages] = useState<AiMessageRecord[]>([]);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<LocalizedAiError | null>(null);

  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const recorderRef = useRef<ActiveVoiceRecorder | null>(null);
  const speechRef = useRef<SpeechSessionHandle | null>(null);
  const isOpenRef = useRef(open);
  const isMountedRef = useRef(true);
  const activeTabRef = useRef<AiDrawerTabId>(activeTab);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const stopActiveVoice = useCallback(() => {
    recorderRef.current?.cancel();
    recorderRef.current = null;
    speechRef.current?.stop();
    speechRef.current = null;
    setRecording(false);
  }, []);

  useEffect(() => {
    isOpenRef.current = open;
  }, [open]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    let active = true;
    void loadAiMessages().then((rows) => {
      if (active) setMessages(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    const onSettingsChanged = () => {
      setSettings(readAiSettings());
      setApiKey(readStoredApiKey());
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener(AI_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener(AI_SETTINGS_CHANGED_EVENT, onSettingsChanged);
    };
  }, []);

  useEffect(() => {
    if (!open || activeTab !== "chat") {
      stopActiveVoice();
    }
    setChatError(null);
  }, [open, activeTab, stopActiveVoice]);

  useEffect(() => {
    return () => {
      recorderRef.current?.cancel();
      recorderRef.current = null;
      speechRef.current?.stop();
      speechRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (messages.length > 0 && activeTab === "chat" && open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [messages.length, activeTab, open]);

  const handleUpdateSettings = (patch: Partial<AiStoredSettings>) => {
    setSettings(writeAiSettings(patch));
  };

  const quickPrompts = useMemo(() => getRouteQuickPrompts(route), [route]);
  const activeRouteId = resolveCopilotRouteId(settings.copilotMode, settings.iranResilienceMode);
  const activeModel = METRA_AI_LOCKED_CONFIG.routes[activeRouteId].primary;

  const statusTone = !online ? "warning" : apiKey.trim() ? "nominal" : "idle";
  const statusLabel = !online
    ? t(AI_COPY.status.offline)
    : apiKey.trim()
      ? `${t(AI_COPY.status.ready)} · ${activeModel}`
      : t(AI_COPY.status.noKey);

  const handleSend = async (overridePrompt?: string) => {
    const text = (overridePrompt ?? draft).trim();
    if (!text || sending || !online || !apiKey.trim()) return;
    setChatError(null);
    setSending(true);
    if (!overridePrompt) setDraft("");

    const userMsg: AiMessageRecord = {
      id: makeMessageId("usr"),
      role: "user",
      content: text,
      createdAt: Date.now(),
    };
    setMessages((prev) => mergeAiMessages(prev, [userMsg]));

    try {
      const historyForApi = messages.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const res = await runCopilotEngineeringQuery({
        prompt: text,
        history: historyForApi,
        currentRoute: route,
        locale,
        mode: settings.copilotMode,
        settings,
        apiKey,
      });

      const assistantMsg: AiMessageRecord = {
        id: makeMessageId("ast"),
        role: "assistant",
        content: res.text,
        model: res.model,
        routeId: res.routeId,
        latencyMs: res.latencyMs,
        usedFallback: res.usedEndpointFallback || res.usedModelFallback,
        suggestedRoute: res.suggestion?.route,
        suggestedLabelFa: res.suggestion?.labelFa,
        suggestedLabelEn: res.suggestion?.labelEn,
        createdAt: Date.now(),
      };
      const saved = await appendAiMessages([userMsg, assistantMsg]);
      if (saved.ok) {
        setMessages(saved.data);
        setStorageWarning(null);
      } else {
        setMessages((prev) => mergeAiMessages(prev, [userMsg, assistantMsg]));
        setStorageWarning(saved.error ?? "IndexedDB unavailable");
      }
      setChatError(null);
    } catch (err) {
      // Do not persist failed orphaned user turn so retries stay strictly alternating (QA-119)
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      if (!overridePrompt) setDraft(text);
      setChatError(formatLocalizedAiError(err, locale, "chat"));
    } finally {
      setSending(false);
    }
  };

  const handleClearChat = async () => {
    await clearAiMessages();
    setMessages([]);
    setChatError(null);
    setStorageWarning(null);
  };

  const handleToggleVoice = async () => {
    setVoiceNote(null);
    setChatError(null);

    if (recording) {
      if (speechRef.current) {
        speechRef.current.stop();
        speechRef.current = null;
        setRecording(false);
        return;
      }
      if (recorderRef.current) {
        const rec = recorderRef.current;
        recorderRef.current = null;
        setRecording(false);
        setTranscribing(true);
        try {
          const { blob } = await rec.stopAndGetBlob();
          let wav: { readonly blob: Blob; readonly durationSec: number };
          try {
            wav = await convertAudioBlobToWav16k(blob);
          } catch {
            setChatError({
              message: isRtl
                ? "فایل صوتی قابل پردازش نبود؛ لطفاً دوباره ضبط کنید."
                : "Recorded audio could not be decoded; please record again.",
            });
            return;
          }
          if (wav.durationSec < MIN_VOICE_DURATION_SEC || wav.blob.size <= 44) {
            setChatError({
              message: isRtl
                ? "ضبط صوتی خیلی کوتاه بود؛ لطفاً کمی طولانی‌تر صحبت کنید."
                : "Recording was too short; please speak a bit longer.",
            });
            return;
          }
          const res = await transcribeAudioWithWhisper({
            audioBlob: wav.blob,
            filename: "dictation.wav",
            language: locale,
            settings,
            apiKey,
          });
          setDraft((prev) => (prev ? `${prev} ${res.text}` : res.text));
          setVoiceNote(`${res.model} · ${res.latencyMs} ms`);
        } catch (err) {
          if (err instanceof AiClientError) {
            setChatError(formatLocalizedAiError(err, locale, "stt"));
          } else {
            setChatError({
              message: isRtl
                ? "فایل صوتی قابل پردازش نبود؛ لطفاً دوباره ضبط کنید."
                : "Recorded audio could not be decoded; please record again.",
            });
          }
        } finally {
          setTranscribing(false);
        }
      }
      return;
    }

    // Prefer Whisper when online with API key & MediaRecorder available; otherwise Web Speech API
    if (online && apiKey.trim() && isMediaRecorderSupported()) {
      try {
        const rec = await startAudioRecorder();
        if (!isOpenRef.current || !isMountedRef.current || activeTabRef.current !== "chat") {
          rec.cancel();
          return;
        }
        recorderRef.current = rec;
        setRecording(true);
        return;
      } catch (err) {
        if (isMountedRef.current) {
          setChatError(formatLocalizedAiError(err, locale, "stt"));
        }
        return;
      }
    }

    if (isWebSpeechSupported()) {
      const baseText = draft;
      const handle = startBrowserSpeechRecognition(locale, {
        onTranscript: (transcript) => {
          setDraft(baseText ? `${baseText} ${transcript}` : transcript);
        },
        onError: (code) => {
          setChatError({
            message: isRtl
              ? "خطا در تشخیص گفتار محلی مرورگر. مجوز میکروفون را بررسی کنید."
              : "Local browser speech recognition error. Check microphone permissions.",
            techDetail: code,
          });
          setRecording(false);
          speechRef.current = null;
        },
        onEnd: () => {
          setRecording(false);
          speechRef.current = null;
        },
      });
      if (handle) {
        speechRef.current = handle;
        setRecording(true);
        setVoiceNote("Web Speech API");
        return;
      }
    }

    setChatError({ message: t(AI_COPY.chat.voiceUnsupported) });
  };

  return (
    <SlideDrawer
      open={open}
      onClose={onClose}
      title={t(AI_COPY.drawerTitle)}
      subtitle={t(AI_COPY.drawerSubtitle)}
      side="end"
      size="lg"
    >
      <div className="flex flex-col gap-3.5">
        <div
          data-testid="ai-status-badge"
          className="metra-border border-border bg-surface-recessed rounded-[var(--radius-control)] px-3 py-2 flex flex-wrap items-center justify-between gap-2"
        >
          <MicroLedStatus
            status={statusTone}
            pulse={online && Boolean(apiKey.trim())}
            label={statusLabel}
          />
          <TechValue className="text-[10px] text-ink-subtle">GapGPT v1</TechValue>
        </div>

        <p className="text-[11px] leading-relaxed text-ink-muted">
          {renderBidiProse(t(AI_COPY.deterministicNotice), isRtl)}
        </p>

        <SegmentedControl<AiDrawerTabId>
          ariaLabel={t(AI_COPY.drawerTitle)}
          dataTestId="ai-drawer-tabs"
          size="sm"
          gridClassName="grid-cols-3"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: "chat", label: t(AI_COPY.tabs.chat) },
            { value: "nameplate", label: t(AI_COPY.tabs.nameplate) },
            { value: "settings", label: t(AI_COPY.tabs.settings) },
          ]}
        />

        {activeTab === "chat" ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SegmentedControl<AiCopilotMode>
                ariaLabel={isRtl ? "حالت مدل" : "Model route mode"}
                dataTestId="ai-mode-switcher"
                size="sm"
                gridClassName="grid-cols-3"
                value={settings.copilotMode}
                onChange={(mode) => handleUpdateSettings({ copilotMode: mode })}
                options={[
                  { value: "fast", label: t(AI_COPY.modes.fast) },
                  { value: "iran", label: t(AI_COPY.modes.iran) },
                  { value: "deep", label: t(AI_COPY.modes.deep) },
                ]}
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  disabled={!online || !apiKey.trim() || sending}
                  onClick={() => {
                    void handleSend(t(chip.prompt));
                  }}
                  className="metra-transition metra-control-border border-border bg-surface hover:border-accent text-ink disabled:opacity-45 disabled:cursor-not-allowed rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] cursor-pointer"
                >
                  {renderBidiProse(t(chip.label), isRtl)}
                </button>
              ))}
            </div>

            <div
              data-testid="ai-chat-messages"
              className="metra-border border-border bg-surface-recessed rounded-[var(--radius-card)] p-3 max-h-[42vh] min-h-[180px] overflow-y-auto metra-scrollbar flex flex-col gap-2.5"
            >
              {messages.length === 0 ? (
                <div className="m-auto text-center py-6 px-3 flex flex-col items-center gap-1.5">
                  <p className="text-xs font-semibold text-ink">{t(AI_COPY.chat.emptyTitle)}</p>
                  <p className="text-[11px] text-ink-muted max-w-sm">
                    {renderBidiProse(t(AI_COPY.chat.emptyHint), isRtl)}
                  </p>
                  {!apiKey.trim() && online ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab("settings")}
                      className="mt-2 metra-control-border border-accent bg-accent text-accent-fg rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      {renderBidiProse(t(AI_COPY.chat.openSettingsBtn), isRtl)}
                    </button>
                  ) : null}
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-1.5 rounded-[var(--radius-control)] metra-border p-2.5 text-xs ${
                      msg.role === "user"
                        ? "border-accent/50 bg-accent-soft self-end max-w-[90%]"
                        : "border-border bg-surface self-start max-w-[95%]"
                    }`.trim()}
                  >
                    {msg.role === "assistant" ? (
                      <AiMessageContent content={msg.content} isRtl={isRtl} />
                    ) : (
                      <div className="whitespace-pre-wrap leading-relaxed text-ink">
                        {renderBidiProse(msg.content, isRtl)}
                      </div>
                    )}
                    {msg.suggestedRoute ? (
                      <button
                        type="button"
                        data-testid="ai-suggested-calc-link"
                        onClick={() => {
                          if (msg.suggestedRoute) {
                            navigateToRoute(msg.suggestedRoute);
                            onClose();
                          }
                        }}
                        className="metra-transition metra-control-border border-accent bg-accent-soft hover:bg-accent hover:text-accent-fg text-ink inline-flex items-center gap-1.5 self-start rounded-[var(--radius-control)] px-2.5 py-1 text-[11px] font-medium cursor-pointer"
                      >
                        <span>
                          {renderBidiProse(
                            isRtl
                              ? (msg.suggestedLabelFa ?? "باز کردن محاسبه‌گر")
                              : (msg.suggestedLabelEn ?? "Open Calculator"),
                            isRtl,
                          )}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                    {msg.role === "assistant" && msg.model ? (
                      <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px] text-ink-subtle">
                        <TechValue>{msg.model}</TechValue>
                        {typeof msg.latencyMs === "number" ? (
                          <TechValue>{`${msg.latencyMs} ms`}</TechValue>
                        ) : null}
                        {msg.usedFallback ? (
                          <span className="rounded metra-border border-status-warn px-1 text-status-warn">
                            {t(AI_COPY.chat.fallbackBadge)}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
              <div ref={scrollEndRef} />
            </div>

            {storageWarning ? (
              <div
                data-testid="ai-storage-warning"
                className="metra-border border-status-warn/70 bg-surface-recessed rounded-[var(--radius-control)] px-3 py-1.5 text-[11px] text-status-warn"
              >
                {renderBidiProse(
                  isRtl
                    ? `ذخیره‌سازی IndexedDB در دسترس نیست (${storageWarning})؛ گفتگو فقط در حافظه موقت حفظ می‌شود.`
                    : `IndexedDB unavailable (${storageWarning}); chat history is kept in memory only.`,
                  isRtl,
                )}
              </div>
            ) : null}

            {chatError ? (
              <div
                role="alert"
                data-testid="ai-chat-error"
                className="metra-border border-status-danger bg-surface-recessed rounded-[var(--radius-control)] px-3 py-2 text-xs text-status-danger flex items-start justify-between gap-2"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span>{renderBidiProse(chatError.message, isRtl)}</span>
                  {chatError.techDetail ? (
                    <TechValue className="rounded metra-border border-status-danger/40 bg-surface px-1.5 py-0.5 text-[10px]">
                      {chatError.techDetail}
                    </TechValue>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setChatError(null)}
                  aria-label={isRtl ? "بستن خطا" : "Dismiss error"}
                  className="shrink-0 rounded p-0.5 hover:bg-surface text-status-danger cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            <div className="flex flex-col gap-2">
              <textarea
                rows={3}
                data-testid="ai-chat-input"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={t(AI_COPY.chat.placeholder)}
                className="metra-control-border border-border focus:border-accent bg-surface rounded-[var(--radius-control)] px-3 py-2 text-xs text-ink outline-none resize-y"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="ai-voice-btn"
                    disabled={transcribing}
                    onClick={() => {
                      void handleToggleVoice();
                    }}
                    className={`metra-transition metra-control-border inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-45 ${
                      recording
                        ? "border-status-danger bg-surface-recessed text-status-danger"
                        : "border-border bg-surface text-ink hover:border-accent"
                    }`.trim()}
                  >
                    {recording ? (
                      <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Mic className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    )}
                    <span>
                      {transcribing
                        ? t(AI_COPY.chat.voiceTranscribing)
                        : recording
                          ? t(AI_COPY.chat.voiceStop)
                          : t(AI_COPY.chat.voiceStart)}
                    </span>
                  </button>
                  {voiceNote ? (
                    <TechValue className="text-[10px] text-ink-subtle">{voiceNote}</TechValue>
                  ) : null}
                  {messages.length > 0 ? (
                    <button
                      type="button"
                      data-testid="ai-clear-chat-btn"
                      onClick={() => {
                        void handleClearChat();
                      }}
                      className="metra-transition metra-control-border border-border bg-surface hover:border-status-danger text-ink-muted hover:text-status-danger inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2 py-1.5 text-[11px] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>{t(AI_COPY.chat.clear)}</span>
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  data-testid="ai-send-btn"
                  disabled={!online || !apiKey.trim() || !draft.trim() || sending}
                  onClick={() => {
                    void handleSend();
                  }}
                  className="metra-transition metra-control-border border-accent bg-accent text-accent-fg disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(AI_COPY.chat.send)}</span>
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "nameplate" ? (
          <NameplateScannerTab
            settings={settings}
            apiKey={apiKey}
            online={online}
            onUpdateSettings={handleUpdateSettings}
            onCloseDrawer={onClose}
            onOpenSettings={() => setActiveTab("settings")}
          />
        ) : null}

        {activeTab === "settings" ? (
          <AiSettingsPanel
            settings={settings}
            apiKey={apiKey}
            online={online}
            onUpdateSettings={handleUpdateSettings}
            onApiKeyChange={setApiKey}
          />
        ) : null}
      </div>
    </SlideDrawer>
  );
}

export default AiCopilotDrawer;
