import { useI18n } from "@core/i18n/useI18n";
import { AppModal, renderBidiProse, TechValue } from "@core/ui";
import type { QrMatrixResult } from "@core/workbench/shareQr";
import { type CalculationSheet, MAX_SHARE_ENCODED_LEN } from "@metra/engineering-core";
import { Check, Copy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export interface ShareSheetModalProps {
  readonly sheet: CalculationSheet | null;
  readonly onClose: () => void;
}

const QUIET_ZONE = 4;

export function ShareSheetModal({ sheet, onClose }: ShareSheetModalProps) {
  const { isRtl } = useI18n();
  const [shareUrl, setShareUrl] = useState("");
  const [matrix, setMatrix] = useState<QrMatrixResult | null>(null);
  const [qrOverflowError, setQrOverflowError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!sheet) {
      setShareUrl("");
      setMatrix(null);
      setQrOverflowError(null);
      setError(null);
      setCopied(false);
      return;
    }
    let active = true;
    setError(null);
    setQrOverflowError(null);
    setMatrix(null);
    setShareUrl("");
    void import("@core/workbench/shareQr")
      .then(({ buildSharedSheetUrl, generateQrMatrix }) => {
        if (!active) return;
        const url = buildSharedSheetUrl(sheet);
        const shareIdx = url.indexOf("?share=");
        const token = shareIdx >= 0 ? url.slice(shareIdx + 7) : "";
        if (!token || token.length > MAX_SHARE_ENCODED_LEN) {
          setError(
            isRtl
              ? "حجم این برگه بیش از حد مجاز لینک اشتراک‌گذاری است؛ از خروجی JSON استفاده کنید."
              : "This calculation exceeds the maximum offline share link size; please use JSON backup export.",
          );
          return;
        }
        setShareUrl(url);
        try {
          const qr = generateQrMatrix(url);
          setMatrix(qr);
        } catch {
          setQrOverflowError(
            isRtl
              ? "حجم این لینک از ظرفیت کد QR (نسخه V30-L) بیشتر است؛ می‌توانید از لینک آفلاین زیر کپی کنید یا خروجی JSON بگیرید."
              : "This link exceeds QR Code capacity (Version V30-L). You can still copy the offline share link below or export JSON.",
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setError(
          isRtl
            ? "بارگذاری ماژول تولید کد QR ناموفق بود."
            : "Failed to load offline QR code generator.",
        );
      });
    return () => {
      active = false;
    };
  }, [sheet, isRtl]);

  const pathD = useMemo(() => {
    if (!matrix) return "";
    const parts: string[] = [];
    for (let r = 0; r < matrix.size; r++) {
      for (let c = 0; c < matrix.size; c++) {
        if (matrix.modules[r]?.[c]) {
          parts.push(`M${c + QUIET_ZONE},${r + QUIET_ZONE}h1v1h-1z`);
        }
      }
    }
    return parts.join("");
  }, [matrix]);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted in sandboxed browsers
    }
  };

  return (
    <AppModal
      open={sheet !== null}
      onClose={onClose}
      title={isRtl ? "اشتراک‌گذاری آفلاین با کد QR" : "Offline QR Code & Link Share"}
      subtitle={sheet ? (isRtl ? sheet.toolTitle.fa : sheet.toolTitle.en) : undefined}
      maxWidthClass="max-w-md"
    >
      <div className="flex flex-col items-center gap-3">
        {error ? (
          <p role="alert" className="text-xs text-status-danger text-center">
            {renderBidiProse(error, isRtl)}
          </p>
        ) : shareUrl ? (
          <>
            {matrix ? (
              <>
                <div className="rounded-md bg-white p-3 border-2 border-slate-900 shadow-sm">
                  <svg
                    viewBox={`0 0 ${matrix.size + QUIET_ZONE * 2} ${matrix.size + QUIET_ZONE * 2}`}
                    role="img"
                    data-testid="wb-share-qr-svg"
                    aria-label={isRtl ? "کد QR آفلاین محاسبه" : "Offline calculation QR code"}
                    className="block h-56 w-56"
                  >
                    <title>
                      {isRtl ? "کد QR آفلاین (ISO/IEC 18004)" : "Offline QR Code (ISO/IEC 18004)"}
                    </title>
                    <rect
                      width={matrix.size + QUIET_ZONE * 2}
                      height={matrix.size + QUIET_ZONE * 2}
                      fill="#FFFFFF"
                    />
                    <path d={pathD} fill="#000000" />
                  </svg>
                </div>
                <p className="text-[11px] text-center text-ink-muted">
                  {renderBidiProse(
                    isRtl
                      ? `کاملاً آفلاین و بدون سرور (ISO/IEC 18004 · نسخه V${matrix.version}-L). هیچ کلید API یا تاریخچه چت در لینک قرار نمی‌گیرد.`
                      : `100% serverless offline QR (ISO/IEC 18004 · Version V${matrix.version}-L). Zero API keys or AI messages are included.`,
                    isRtl,
                  )}
                </p>
              </>
            ) : qrOverflowError ? (
              <p
                role="alert"
                data-testid="wb-share-qr-overflow"
                className="w-full rounded-[var(--radius-control)] metra-border border-status-warn/60 bg-surface-recessed px-3 py-2 text-xs text-status-warn text-center"
              >
                {renderBidiProse(qrOverflowError, isRtl)}
              </p>
            ) : null}
            <div className="w-full rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed p-2">
              <div className="max-h-16 overflow-y-auto break-all text-[10px] text-ink-muted">
                <TechValue>{shareUrl}</TechValue>
              </div>
            </div>
            <button
              type="button"
              data-testid="wb-share-copy-btn"
              onClick={() => {
                void handleCopy();
              }}
              className="metra-control-border border-accent bg-accent text-accent-fg inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {copied
                  ? isRtl
                    ? "کپی شد!"
                    : "Copied!"
                  : isRtl
                    ? "کپی لینک آفلاین"
                    : "Copy Offline Link"}
              </span>
            </button>
          </>
        ) : (
          <p className="text-xs text-ink-muted py-6">
            {isRtl ? "در حال تولید کد QR..." : "Generating offline QR code..."}
          </p>
        )}
      </div>
    </AppModal>
  );
}
