import { useI18n } from "@core/i18n/useI18n";
import { AppModal, renderBidiProse, TechValue } from "@core/ui";
import { CheckCircle2, Download, PlusSquare, Share, Smartphone } from "lucide-react";

export interface PwaInstallModalProps {
  readonly open: boolean;
  readonly isIos: boolean;
  readonly onClose: () => void;
}

export default function PwaInstallModal({ open, isIos, onClose }: PwaInstallModalProps) {
  const { isRtl } = useI18n();

  const iosCard = (
    <section
      className={`rounded-[var(--radius-card)] metra-border p-3.5 ${
        isIos ? "border-accent bg-accent-soft/40" : "border-border bg-surface-recessed"
      }`}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <h3 className="text-xs font-semibold text-ink">
            {renderBidiProse(
              isRtl ? "نصب در آیفون و آیپد (iOS Safari)" : "Install on iPhone & iPad (iOS Safari)",
              isRtl,
            )}
          </h3>
        </div>
        {isIos ? (
          <TechValue className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-semibold text-accent-fg">
            iOS
          </TechValue>
        ) : null}
      </div>

      <ol className="flex flex-col gap-2.5 text-xs leading-relaxed text-ink">
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full metra-border border-accent/60 bg-surface text-[11px] font-semibold text-accent tabular-nums">
            {isRtl ? "۱" : "1"}
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            {renderBidiProse(
              isRtl ? "روی دکمه Share (اشتراک‌گذاری)" : "Tap the Share button",
              isRtl,
            )}
            <Share className="inline h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {renderBidiProse(
              isRtl ? "در نوار پایین مرورگر سافاری بزنید." : "in the bottom Safari toolbar.",
              isRtl,
            )}
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full metra-border border-accent/60 bg-surface text-[11px] font-semibold text-accent tabular-nums">
            {isRtl ? "۲" : "2"}
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            {renderBidiProse(
              isRtl
                ? "گزینه «Add to Home Screen / افزودن به صفحه اصلی»"
                : "Select “Add to Home Screen”",
              isRtl,
            )}
            <PlusSquare className="inline h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {renderBidiProse(isRtl ? "را انتخاب کنید." : "from the share sheet.", isRtl)}
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full metra-border border-accent/60 bg-surface text-[11px] font-semibold text-accent tabular-nums">
            {isRtl ? "۳" : "3"}
          </span>
          <span>
            {renderBidiProse(
              isRtl
                ? "در گوشه بالا روی «Add / افزودن» بزنید تا برنامه روی صفحه اصلی نصب شود."
                : "Tap “Add” in the top corner to install METRA on your Home Screen.",
              isRtl,
            )}
          </span>
        </li>
      </ol>

      <p className="mt-2.5 text-[11px] text-ink-muted">
        {renderBidiProse(
          isRtl
            ? "توجه: در iOS برای نصب برنامه تمام‌آفلاین، استفاده از مرورگر Safari الزامی است."
            : "Note: On iOS, Safari is required to add standalone offline web apps.",
          isRtl,
        )}
      </p>
    </section>
  );

  const otherCard = (
    <section
      className={`rounded-[var(--radius-card)] metra-border p-3.5 ${
        !isIos ? "border-accent bg-accent-soft/40" : "border-border bg-surface-recessed"
      }`}
    >
      <div className="mb-2.5 flex items-center gap-2">
        <Download className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <h3 className="text-xs font-semibold text-ink">
          {renderBidiProse(
            isRtl ? "نصب در اندروید و دسکتاپ (Chrome / Edge)" : "Install on Android & Desktop",
            isRtl,
          )}
        </h3>
      </div>

      <ol className="flex flex-col gap-2 text-xs leading-relaxed text-ink">
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full metra-border border-border-strong bg-surface text-[11px] font-semibold text-ink tabular-nums">
            {isRtl ? "۱" : "1"}
          </span>
          <span>
            {renderBidiProse(
              isRtl
                ? "روی آیکون نصب در نوار آدرس مرورگر یا منوی مرورگر بزنید."
                : "Click the install icon in the address bar or open the browser menu.",
              isRtl,
            )}
          </span>
        </li>
        <li className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full metra-border border-border-strong bg-surface text-[11px] font-semibold text-ink tabular-nums">
            {isRtl ? "۲" : "2"}
          </span>
          <span>
            {renderBidiProse(
              isRtl
                ? "گزینه «Install app / نصب برنامه» را انتخاب کنید."
                : "Choose “Install app” / “Add to Home screen” to finish installation.",
              isRtl,
            )}
          </span>
        </li>
      </ol>
    </section>
  );

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={isRtl ? "نصب برنامه METRA (آفلاین)" : "Install METRA App (Offline)"}
      subtitle={
        isRtl
          ? "اجرای سریع تمام‌صفحه بدون نیاز به اینترنت و مرورگر"
          : "Launch fullscreen offline directly from your Home Screen or desktop"
      }
      maxWidthClass="max-w-lg"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="metra-transition metra-control-border border-accent bg-accent text-accent-fg rounded-[var(--radius-control)] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
        >
          {isRtl ? "متوجه شدم" : "Got it"}
        </button>
      }
    >
      <div data-testid="pwa-install-modal" className="flex flex-col gap-3">
        {isIos ? (
          <>
            {iosCard}
            {otherCard}
          </>
        ) : (
          <>
            {otherCard}
            {iosCard}
          </>
        )}

        <div className="flex items-start gap-2 rounded-[var(--radius-control)] metra-border border-border bg-surface-recessed px-3 py-2 text-[11px] text-ink-muted">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-ok" aria-hidden="true" />
          <span>
            {renderBidiProse(
              isRtl
                ? "پس از نصب، تمام فونت‌ها، استانداردها و محاسبه‌گرها ۱۰۰٪ آفلاین روی دستگاه ذخیره می‌شوند."
                : "Once installed, all fonts, standards datasets, and calculators work 100% offline with zero external requests.",
              isRtl,
            )}
          </span>
        </div>
      </div>
    </AppModal>
  );
}
