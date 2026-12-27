const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_LOGO_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_LOGO_W = 400;
const MAX_LOGO_H = 160;
const MAX_DATA_URL_LEN = 200_000;

export type LogoUploadResult =
  | { readonly ok: true; readonly dataUrl: string }
  | { readonly ok: false; readonly error: "invalid-type" | "too-large" | "decode-failed" };

export async function processCompanyLogoFile(file: File): Promise<LogoUploadResult> {
  const mime = file.type.toLowerCase();
  const hasValidExt = /\.(png|jpe?g|webp)$/i.test(file.name);
  if (!ALLOWED_LOGO_TYPES.has(mime) && !(mime === "" && hasValidExt)) {
    return { ok: false, error: "invalid-type" };
  }
  if (file.size <= 0 || file.size > MAX_LOGO_FILE_BYTES) {
    return { ok: false, error: "too-large" };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = objectUrl;
    });
    const srcW = Math.max(1, img.naturalWidth || img.width);
    const srcH = Math.max(1, img.naturalHeight || img.height);
    const scale = Math.min(1, MAX_LOGO_W / srcW, MAX_LOGO_H / srcH);
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "decode-failed" };
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let dataUrl = canvas.toDataURL("image/png");
    if (dataUrl.length > MAX_DATA_URL_LEN) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    }
    if (dataUrl.length > MAX_DATA_URL_LEN) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.68);
    }
    if (!/^data:image\/(png|jpeg|webp);base64,/i.test(dataUrl)) {
      return { ok: false, error: "decode-failed" };
    }
    return { ok: true, dataUrl };
  } catch {
    return { ok: false, error: "decode-failed" };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
