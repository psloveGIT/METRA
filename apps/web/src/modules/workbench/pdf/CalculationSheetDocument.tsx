import { renderBidiProse, renderScientificSymbol, TechValue } from "@core/ui";
import {
  type BilingualText,
  type CalculationSheet,
  formatCalculationFieldValue,
  formatIso7200DocNumber,
  hasPersianOrArabic,
  ISO_7200_STANDARD_REF,
  type StandardReference,
  toPersianDigits,
  type WorkbenchProject,
} from "@metra/engineering-core";
import { DISCIPLINE_LABELS } from "../copy";
import type { ReportLanguage } from "./canvasRenderer";

export interface CalculationSheetDocumentProps {
  readonly project: WorkbenchProject;
  readonly sheets: readonly CalculationSheet[];
  readonly language: ReportLanguage;
  readonly includeStandardsTable: boolean;
  readonly includeNotes: boolean;
  readonly includeDisclaimer: boolean;
  readonly issueDate?: string;
}

function pickBiText(text: BilingualText, lang: ReportLanguage): string {
  if (lang === "fa") return text.fa;
  if (lang === "en") return text.en;
  return text.en.trim() === text.fa.trim() ? text.en : `${text.en} / ${text.fa}`;
}

function biLabel(en: string, fa: string, lang: ReportLanguage): string {
  if (lang === "fa") return fa;
  if (lang === "en") return en;
  return `${en} / ${fa}`;
}

export function CalculationSheetDocument({
  project,
  sheets,
  language,
  includeStandardsTable,
  includeNotes,
  includeDisclaimer,
  issueDate,
}: CalculationSheetDocumentProps) {
  const isRtl = language === "fa";
  const dateLabel = issueDate ?? new Date().toISOString().slice(0, 10);
  const docNo = formatIso7200DocNumber(project.code, project.revision);
  const disciplineText = pickBiText(DISCIPLINE_LABELS[project.discipline], language);

  const uniqueRefsMap = new Map<string, StandardReference>();
  uniqueRefsMap.set(
    `${ISO_7200_STANDARD_REF.standard}|${ISO_7200_STANDARD_REF.edition}`,
    ISO_7200_STANDARD_REF,
  );
  for (const s of sheets) {
    for (const r of s.standardRefs) {
      uniqueRefsMap.set(`${r.standard}|${r.edition}`, r);
    }
  }
  const uniqueRefs = Array.from(uniqueRefsMap.values());

  return (
    <article
      id="metra-print-sheet"
      data-testid="iso7200-sheet-preview"
      dir={isRtl ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-[210mm] rounded-md border border-slate-300 bg-white p-5 text-slate-900 shadow-sm sm:p-8"
    >
      {/* ISO 7200 Engineering Title Block */}
      <header className="mb-6 border-2 border-slate-900">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-300 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            {project.companyLogoDataUrl ? (
              <img
                src={project.companyLogoDataUrl}
                alt={project.client || project.title}
                data-testid="iso7200-custom-logo"
                className="max-h-12 max-w-[140px] object-contain rounded border border-slate-200 bg-white p-0.5"
              />
            ) : (
              <svg width="42" height="42" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <polygon
                  points="32,5 51,13 59,32 51,51 32,59 13,51 5,32 13,13"
                  fill="#F8FAFC"
                  stroke="#0052CC"
                  strokeWidth="2.5"
                />
                <path d="M19 43V22L32 35L45 22V43" stroke="#0F172A" strokeWidth="4.25" />
                <rect x="24" y="45" width="16" height="3.2" rx="1.6" fill="#EA580C" />
                <circle cx="32" cy="35" r="2.6" fill="#EA580C" />
              </svg>
            )}
            <div className="flex flex-col items-start text-start">
              <div className="font-mono text-sm font-bold tracking-[0.16em] text-blue-700">
                <bdi dir="ltr">METRA v1.0</bdi>
              </div>
              <h2 className="text-base font-bold text-slate-900">
                {language === "fa"
                  ? renderBidiProse("برگه محاسبات مهندسی (ISO 7200)", true)
                  : language === "both"
                    ? "Engineering Calculation Sheet · برگه محاسبات مهندسی"
                    : "Engineering Calculation Sheet (ISO 7200)"}
              </h2>
            </div>
          </div>
          <div className="flex flex-col items-start rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-start">
            <div className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
              {biLabel("ISO 7200 DOC NO.", "شماره مدرک ISO 7200", language)}
            </div>
            <div className="font-mono text-xs font-bold text-slate-900">
              <bdi dir="ltr">{docNo}</bdi>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-300 text-xs sm:grid-cols-3 sm:divide-y-0">
          <div className="border-slate-300 p-2.5 sm:border-b sm:border-e">
            <div className="text-[10px] font-semibold text-slate-500">
              {biLabel("Project", "پروژه", language)}
            </div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {renderBidiProse(`${project.code} — ${project.title}`, isRtl)}
            </div>
          </div>
          <div className="border-slate-300 p-2.5 sm:border-b sm:border-e">
            <div className="text-[10px] font-semibold text-slate-500">
              {biLabel("Client", "کارفرما", language)}
            </div>
            <div className="mt-0.5 font-medium text-slate-900">
              {project.client ? renderBidiProse(project.client, isRtl) : "—"}
            </div>
          </div>
          <div className="border-slate-300 p-2.5 sm:border-b">
            <div className="text-[10px] font-semibold text-slate-500">
              {biLabel("Discipline", "رشته مهندسی", language)}
            </div>
            <div className="mt-0.5 font-medium text-slate-900">
              {renderBidiProse(disciplineText, isRtl)}
            </div>
          </div>
          <div className="border-slate-300 p-2.5 sm:border-e">
            <div className="text-[10px] font-semibold text-slate-500">
              {biLabel("Prepared By", "تهیه‌کننده", language)}
            </div>
            <div className="mt-0.5 font-medium text-slate-900">
              {project.engineer ? renderBidiProse(project.engineer, isRtl) : "—"}
            </div>
          </div>
          <div className="border-slate-300 p-2.5 sm:border-e">
            <div className="text-[10px] font-semibold text-slate-500">
              {biLabel("Revision / Issue Date", "ویرایش / تاریخ صدور", language)}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-start">
              <span className="font-mono">
                <bdi dir="ltr">{`${project.revision} · ${dateLabel}`}</bdi>
              </span>
              <span
                data-testid="iso7200-doc-status"
                className="rounded border border-blue-300 bg-blue-50 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-blue-800"
              >
                <bdi dir="ltr">{project.docStatus ?? "IFA"}</bdi>
              </span>
            </div>
          </div>
          <div className="p-2.5">
            <div className="text-[10px] font-semibold text-slate-500">
              {biLabel("Mode / Calculations", "حالت گزارش / تعداد محاسبه", language)}
            </div>
            <div className="mt-0.5 font-medium text-slate-900">
              {language === "fa"
                ? `فارسی (RTL) · ${toPersianDigits(String(sheets.length))} مورد`
                : language === "both"
                  ? `Bilingual · ${sheets.length} items`
                  : `English (LTR) · ${sheets.length} items`}
            </div>
          </div>
        </div>
      </header>

      {/* ISO 7200 Revision History Table */}
      {(project.revisionHistory?.length ?? 0) > 0 ? (
        <section
          data-testid="iso7200-revision-table"
          className="metra-print-card mb-4 rounded border border-slate-300 bg-white overflow-x-auto"
        >
          <div className="border-b border-slate-300 bg-slate-100 px-3 py-1 text-[10px] font-bold tracking-wider text-slate-700 uppercase">
            {biLabel("Revision History", "تاریخچه ویرایش‌ها", language)}
          </div>
          <table className="w-full border-collapse text-[10.5px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-2.5 py-1 text-start">{biLabel("Rev", "ویرایش", language)}</th>
                <th className="px-2.5 py-1 text-start">{biLabel("Date", "تاریخ", language)}</th>
                <th className="px-2.5 py-1 text-start">{biLabel("Status", "وضعیت", language)}</th>
                <th className="px-2.5 py-1 text-start">
                  {biLabel("Description", "شرح تغییر", language)}
                </th>
                <th className="px-2.5 py-1 text-start">{biLabel("By", "توسط", language)}</th>
              </tr>
            </thead>
            <tbody>
              {(project.revisionHistory ?? []).slice(-6).map((rev) => (
                <tr key={rev.id} className="border-b border-slate-200 last:border-b-0">
                  <td className="px-2.5 py-1 font-semibold text-blue-800">
                    <TechValue>{rev.rev}</TechValue>
                  </td>
                  <td className="px-2.5 py-1 text-slate-600">
                    <TechValue>{rev.date}</TechValue>
                  </td>
                  <td className="px-2.5 py-1 font-semibold text-slate-800">
                    <TechValue>{rev.status}</TechValue>
                  </td>
                  <td className="px-2.5 py-1 text-slate-800">
                    {renderBidiProse(rev.description || "—", isRtl)}
                  </td>
                  <td className="px-2.5 py-1 text-slate-600">
                    {rev.by ? renderBidiProse(rev.by, isRtl) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {/* Executive Summary / Project Notes */}
      {includeNotes && project.notes.trim() ? (
        <section
          data-testid="iso7200-project-summary"
          className="metra-print-card mb-4 rounded border border-slate-300 bg-slate-50 p-3"
        >
          <h3 className="mb-1 text-[11px] font-bold tracking-wider text-slate-700 uppercase">
            {biLabel("Executive Summary / Project Notes", "خلاصه فنی و یادداشت پروژه", language)}
          </h3>
          <div className="flex flex-col gap-2">
            {(() => {
              const seen = new Map<string, number>();
              return project.notes
                .split(/\r?\n/)
                .map((p) => p.trim())
                .filter((p) => p.length > 0)
                .map((para) => {
                  const occ = (seen.get(para) ?? 0) + 1;
                  seen.set(para, occ);
                  const paraIsRtl = hasPersianOrArabic(para);
                  return (
                    <p
                      key={`summary-p-${para}-${occ}`}
                      dir={paraIsRtl ? "rtl" : "ltr"}
                      className={`text-xs leading-relaxed text-slate-800 ${
                        paraIsRtl ? "text-right" : "text-left"
                      }`}
                    >
                      {renderBidiProse(para, paraIsRtl)}
                    </p>
                  );
                });
            })()}
          </div>
        </section>
      ) : null}

      {/* Calculation Cards */}
      <div className="flex flex-col gap-4">
        {sheets.length === 0 ? (
          <div className="rounded border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-xs text-slate-500">
            {isRtl
              ? "هیچ محاسبه‌ای برای نمایش در گزارش انتخاب نشده است."
              : language === "both"
                ? "No calculations selected / هیچ محاسبه‌ای انتخاب نشده است."
                : "No calculations selected for this report."}
          </div>
        ) : (
          sheets.map((sheet, idx) => (
            <section
              key={sheet.id}
              className="metra-print-card rounded border border-slate-300 bg-white"
            >
              <div className="flex flex-col gap-1 border-b border-slate-300 bg-slate-100 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-xs font-bold text-slate-900">
                  {language === "fa" ? `${toPersianDigits(String(idx + 1))}. ` : `${idx + 1}. `}
                  {renderBidiProse(pickBiText(sheet.toolTitle, language), isRtl)}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {sheet.standardRefs.map((r) => (
                    <span
                      key={`${r.standard}-${r.edition}`}
                      dir="ltr"
                      className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-800"
                    >
                      {`${r.standard} (${r.edition})`}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 p-3.5 sm:grid-cols-2 lg:gap-6">
                <div className="rounded border border-slate-200 bg-slate-50/70 p-2.5">
                  <div className="mb-1.5 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
                    {biLabel("Inputs", "ورودی‌ها", language)}
                  </div>
                  <table className="w-full border-collapse text-[11px]">
                    <tbody>
                      {sheet.inputs.map((f) => {
                        const rawVal = formatCalculationFieldValue(f.value, language);
                        const displayVal = f.unit ? `${rawVal} ${f.unit}` : rawVal;
                        const isCodeSafe = f.isCode !== false && !hasPersianOrArabic(displayVal);
                        return (
                          <tr
                            key={`${sheet.id}-in-${f.label.en}-${rawVal}`}
                            className="border-b border-slate-200 last:border-b-0"
                          >
                            <td className="py-1.5 pe-3 text-slate-700">
                              {renderBidiProse(pickBiText(f.label, language), isRtl)}
                            </td>
                            <td className="py-1.5 text-end">
                              {isCodeSafe ? (
                                <TechValue className="text-slate-900">
                                  {renderScientificSymbol(displayVal)}
                                </TechValue>
                              ) : (
                                <span className="text-slate-900">
                                  {renderBidiProse(displayVal, isRtl)}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="rounded border border-blue-200/80 bg-white p-2.5">
                  <div className="mb-1.5 text-[10px] font-bold tracking-wider text-blue-700 uppercase">
                    {biLabel("Results", "نتایج", language)}
                  </div>
                  <table className="w-full border-collapse text-[11px]">
                    <tbody>
                      {sheet.outputs.map((f) => {
                        const rawVal = formatCalculationFieldValue(f.value, language);
                        const displayVal = f.unit ? `${rawVal} ${f.unit}` : rawVal;
                        const isCodeSafe = f.isCode !== false && !hasPersianOrArabic(displayVal);
                        return (
                          <tr
                            key={`${sheet.id}-out-${f.label.en}-${rawVal}`}
                            className={`border-b border-slate-200 last:border-b-0 ${f.highlight ? "bg-blue-50" : ""}`.trim()}
                          >
                            <td className="py-1.5 pe-3 font-medium text-slate-800">
                              {renderBidiProse(pickBiText(f.label, language), isRtl)}
                            </td>
                            <td className="py-1.5 text-end">
                              {isCodeSafe ? (
                                <TechValue
                                  className={
                                    f.highlight ? "font-bold text-blue-800" : "text-slate-900"
                                  }
                                >
                                  {renderScientificSymbol(displayVal)}
                                </TechValue>
                              ) : (
                                <span
                                  className={
                                    f.highlight ? "font-bold text-blue-800" : "text-slate-900"
                                  }
                                >
                                  {renderBidiProse(displayVal, isRtl)}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {sheet.verdict && (
                <div
                  className={`mx-3 mb-2 rounded px-2.5 py-1 text-[11px] font-semibold ${
                    sheet.verdict.status === "nominal"
                      ? "bg-emerald-50 text-emerald-800"
                      : sheet.verdict.status === "warning"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-red-50 text-red-800"
                  }`.trim()}
                >
                  {renderBidiProse(pickBiText(sheet.verdict.label, language), isRtl)}
                </div>
              )}

              {includeNotes && sheet.userNote.trim() && (
                <div className="mx-3 mb-3 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700">
                  <span className="font-semibold">
                    {`${biLabel("Note", "یادداشت مهندس", language)}: `}
                  </span>
                  {renderBidiProse(sheet.userNote, isRtl)}
                </div>
              )}
            </section>
          ))
        )}
      </div>

      {/* Consolidated Standards Summary */}
      {includeStandardsTable && (
        <section className="metra-print-card mt-5 rounded border border-slate-300 bg-slate-50 p-3">
          <h3 className="mb-2 text-xs font-bold text-slate-900">
            {biLabel("Authoritative Standards Summary", "فهرست استانداردهای مرجع", language)}
          </h3>
          <ul className="space-y-1 text-[11px] text-slate-700">
            {uniqueRefs.map((r) => (
              <li key={`${r.standard}-${r.edition}`}>
                <TechValue className="font-semibold text-slate-900">
                  {`${r.standard} (${r.edition})`}
                </TechValue>
                <span className="mx-1.5">·</span>
                <TechValue>{r.publisher}</TechValue>
                {r.clause ? (
                  <span className="ms-1.5 text-slate-600">
                    — {renderBidiProse(r.clause, isRtl)}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Formal ISO 7200 Sign-Off Strip */}
      <section className="metra-print-card mt-5 grid grid-cols-1 divide-y divide-slate-300 border-2 border-slate-900 text-xs sm:grid-cols-3 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse">
        <div className="p-2.5">
          <div className="text-[10px] font-bold text-slate-500">
            {biLabel("Prepared By", "تهیه‌کننده", language)}
          </div>
          <div className="mt-1 font-semibold text-slate-900">
            {project.engineer ? renderBidiProse(project.engineer, isRtl) : "—"}
          </div>
          <div className="mt-2 text-[10px] text-slate-500">
            {biLabel("Signature / Date: ____________", "امضا / تاریخ: ____________", language)}
          </div>
        </div>
        <div className="p-2.5">
          <div className="text-[10px] font-bold text-slate-500">
            {biLabel("Checked By", "کنترل‌کننده", language)}
          </div>
          <div className="mt-1 font-semibold text-slate-900">—</div>
          <div className="mt-2 text-[10px] text-slate-500">
            {biLabel("Signature / Date: ____________", "امضا / تاریخ: ____________", language)}
          </div>
        </div>
        <div className="p-2.5">
          <div className="text-[10px] font-bold text-slate-500">
            {biLabel("Approved By", "تصویب‌کننده", language)}
          </div>
          <div className="mt-1 font-semibold text-slate-900">—</div>
          <div className="mt-2 text-[10px] text-slate-500">
            {biLabel("Signature / Date: ____________", "امضا / تاریخ: ____________", language)}
          </div>
        </div>
      </section>

      {/* Disclaimer Footer */}
      {includeDisclaimer && (
        <footer className="mt-5 border-t border-slate-300 pt-2.5 text-[10px] leading-relaxed text-slate-500">
          {renderBidiProse(
            isRtl
              ? "مسئولیت مهندسی: این گزارش به‌صورت ۱۰۰٪ آفلاین توسط METRA v1.0 تولید شده است. پیش از تأیید و مهر نهایی طراحی، تمامی مقادیر را با ویرایش اصلی استانداردهای مرجع مطابقت دهید."
              : "Engineering Responsibility: Generated 100% offline by METRA v1.0. Verify all stamped design deliverables against the original governing standard editions.",
            isRtl,
          )}
        </footer>
      )}
    </article>
  );
}
