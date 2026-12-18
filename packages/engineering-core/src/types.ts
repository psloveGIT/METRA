import { z } from "zod";

export const LocaleSchema = z.enum(["fa", "en"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const BilingualTextSchema = z.object({
  fa: z.string().min(1),
  en: z.string().min(1),
});

export interface BilingualText {
  readonly fa: string;
  readonly en: string;
}

export function pickText(text: BilingualText, locale: Locale): string {
  return locale === "fa" ? text.fa : text.en;
}
