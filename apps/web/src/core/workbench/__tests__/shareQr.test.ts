import { type CalculationSheet, ISO_7200_STANDARD_REF } from "@metra/engineering-core";
import { describe, expect, it } from "vitest";
import {
  buildSharedSheetUrl,
  decodeSharedSheetPayload,
  encodeSharedSheetPayload,
  generateQrMatrix,
  type QrMatrixResult,
  renderQrSvg,
} from "../shareQr";

// Independent test-only ISO/IEC 18004 Table 9 (Level L) & Annex E verifier tables
const TEST_EC_L: Readonly<
  Record<number, readonly [number, number, number, number, number, number]>
> = {
  1: [19, 7, 1, 19, 0, 0],
  2: [34, 10, 1, 34, 0, 0],
  3: [55, 15, 1, 55, 0, 0],
  4: [80, 20, 1, 80, 0, 0],
  5: [108, 26, 1, 108, 0, 0],
  6: [136, 18, 2, 68, 0, 0],
  7: [156, 20, 2, 78, 0, 0],
  8: [194, 24, 2, 97, 0, 0],
  9: [232, 30, 2, 116, 0, 0],
  10: [274, 18, 2, 68, 2, 69],
  11: [324, 20, 4, 81, 0, 0],
  12: [370, 24, 2, 92, 2, 93],
  13: [428, 26, 4, 107, 0, 0],
  14: [461, 30, 3, 115, 1, 116],
  15: [523, 22, 5, 87, 1, 88],
  16: [589, 24, 5, 98, 1, 99],
  17: [647, 28, 1, 107, 5, 108],
  18: [721, 30, 5, 120, 1, 121],
  19: [795, 28, 3, 113, 4, 114],
  20: [861, 28, 3, 107, 5, 108],
  21: [932, 28, 4, 116, 4, 117],
  22: [1006, 28, 2, 111, 7, 112],
  23: [1094, 30, 4, 121, 5, 122],
  24: [1174, 30, 6, 117, 4, 118],
  25: [1276, 26, 8, 106, 4, 107],
  26: [1370, 28, 10, 114, 2, 115],
  27: [1468, 30, 8, 122, 4, 123],
  28: [1531, 30, 3, 117, 10, 118],
  29: [1631, 30, 7, 116, 7, 117],
  30: [1735, 30, 5, 115, 10, 116],
};

const TEST_ALIGN: Readonly<Record<number, readonly number[]>> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
  13: [6, 34, 62],
  14: [6, 26, 46, 66],
  15: [6, 26, 48, 70],
  16: [6, 26, 50, 74],
  17: [6, 30, 54, 78],
  18: [6, 30, 56, 82],
  19: [6, 30, 58, 86],
  20: [6, 34, 62, 90],
  21: [6, 28, 50, 72, 94],
  22: [6, 26, 50, 74, 98],
  23: [6, 30, 54, 78, 102],
  24: [6, 28, 54, 80, 106],
  25: [6, 32, 58, 84, 110],
  26: [6, 30, 58, 86, 114],
  27: [6, 34, 62, 90, 118],
  28: [6, 26, 50, 74, 98, 122],
  29: [6, 30, 54, 78, 102, 126],
  30: [6, 26, 52, 78, 104, 130],
};

const TEST_GF_EXP = new Uint8Array(512);
const TEST_GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    TEST_GF_EXP[i] = x;
    TEST_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) TEST_GF_EXP[i] = TEST_GF_EXP[i - 255] ?? 0;
})();

function testGfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return TEST_GF_EXP[(TEST_GF_LOG[a] ?? 0) + (TEST_GF_LOG[b] ?? 0)] ?? 0;
}

function testMaskFn(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function decodeAndVerifyQrMatrix(qr: QrMatrixResult): string {
  const { version, size, modules } = qr;
  expect(size).toBe(17 + version * 4);
  expect(modules[size - 8]?.[8]).toBe(true); // dark module

  // 1. Read both copies of 15-bit format info and verify equality
  let fmt1 = 0;
  for (let i = 0; i <= 5; i++) fmt1 |= (modules[i]?.[8] ? 1 : 0) << i;
  fmt1 |= (modules[7]?.[8] ? 1 : 0) << 6;
  fmt1 |= (modules[8]?.[8] ? 1 : 0) << 7;
  fmt1 |= (modules[8]?.[7] ? 1 : 0) << 8;
  for (let i = 9; i < 15; i++) fmt1 |= (modules[8]?.[14 - i] ? 1 : 0) << i;

  let fmt2 = 0;
  for (let i = 0; i < 8; i++) fmt2 |= (modules[8]?.[size - 1 - i] ? 1 : 0) << i;
  for (let i = 8; i < 15; i++) fmt2 |= (modules[size - 15 + i]?.[8] ? 1 : 0) << i;

  expect(fmt1).toBe(fmt2);
  const rawFmt = fmt1 ^ 0x5412;
  const ecLevel = (rawFmt >>> 13) & 0x3;
  const mask = (rawFmt >>> 10) & 0x7;
  expect(ecLevel).toBe(0b01); // Level L

  // 2. Verify ALL non-finder 5x5 alignment patterns (including row-6 & col-6 interior patterns!)
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );
  const markFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr >= 0 && cc >= 0 && rr < size && cc < size && reserved[rr]) reserved[rr][cc] = true;
      }
    }
  };
  markFinder(0, 0);
  markFinder(0, size - 7);
  markFinder(size - 7, 0);

  const aligns = TEST_ALIGN[version] ?? [];
  const lastAlign = aligns[aligns.length - 1];
  for (const ar of aligns) {
    for (const ac of aligns) {
      if (
        (ar === 6 && ac === 6) ||
        (ar === 6 && ac === lastAlign) ||
        (ar === lastAlign && ac === 6)
      ) {
        continue;
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const expectedDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          expect(
            modules[ar + dr]?.[ac + dc],
            `V${version} align(${ar},${ac}) offset(${dr},${dc})`,
          ).toBe(expectedDark);
          const rowRes = reserved[ar + dr];
          if (rowRes) rowRes[ac + dc] = true;
        }
      }
    }
  }

  // Reserve timing, format, dark module, and version info blocks
  for (let i = 8; i < size - 8; i++) {
    const r6 = reserved[6];
    if (r6) r6[i] = true;
    const ri = reserved[i];
    if (ri) ri[6] = true;
  }
  for (let i = 0; i <= 8; i++) {
    const r8 = reserved[8];
    if (r8) r8[i] = true;
    const ri = reserved[i];
    if (ri) ri[8] = true;
  }
  for (let i = size - 8; i < size; i++) {
    const r8 = reserved[8];
    if (r8) r8[i] = true;
    const ri = reserved[i];
    if (ri) ri[8] = true;
  }
  const darkRes = reserved[size - 8];
  if (darkRes) darkRes[8] = true;
  if (version >= 7) {
    for (let i = 0; i < 18; i++) {
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      const ra = reserved[a];
      if (ra) ra[b] = true;
      const rb = reserved[b];
      if (rb) rb[a] = true;
    }
  }

  // 3. Extract zigzag unmasked bitstream into codewords
  const spec = TEST_EC_L[version];
  expect(spec).toBeDefined();
  const [totalData, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = spec as readonly [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const totalBlocks = g1Blocks + g2Blocks;
  const totalCodewords = totalData + totalBlocks * ecPerBlock;
  const rawBits: number[] = [];
  let upward = true;
  for (let rightCol = size - 1; rightCol > 0; rightCol -= 2) {
    if (rightCol === 6) rightCol--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = rightCol - dc;
        if (reserved[r]?.[c]) continue;
        const bit = (modules[r]?.[c] ? 1 : 0) ^ (testMaskFn(mask, r, c) ? 1 : 0);
        rawBits.push(bit);
      }
    }
    upward = !upward;
  }
  const codewords = new Uint8Array(totalCodewords);
  for (let i = 0; i < totalCodewords; i++) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | (rawBits[i * 8 + j] ?? 0);
    codewords[i] = b;
  }

  // 4. De-interleave multi-block data & EC codewords and verify ZERO RS syndromes
  const dataBlocks: number[][] = Array.from({ length: totalBlocks }, () => []);
  const ecBlocks: number[][] = Array.from({ length: totalBlocks }, () => []);
  let cursor = 0;
  for (let i = 0; i < g1Data; i++) {
    for (let b = 0; b < totalBlocks; b++) dataBlocks[b]?.push(codewords[cursor++] ?? 0);
  }
  if (g2Blocks > 0 && g2Data > g1Data) {
    for (let i = g1Data; i < g2Data; i++) {
      for (let b = g1Blocks; b < totalBlocks; b++) dataBlocks[b]?.push(codewords[cursor++] ?? 0);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < totalBlocks; b++) ecBlocks[b]?.push(codewords[cursor++] ?? 0);
  }
  expect(cursor).toBe(totalCodewords);

  for (let b = 0; b < totalBlocks; b++) {
    const poly = [...(dataBlocks[b] ?? []), ...(ecBlocks[b] ?? [])];
    for (let k = 0; k < ecPerBlock; k++) {
      const alphaK = TEST_GF_EXP[k] ?? 1;
      let syndrome = 0;
      for (const coeff of poly) {
        syndrome = testGfMul(syndrome, alphaK) ^ coeff;
      }
      expect(syndrome, `V${version} block ${b} RS syndrome k=${k}`).toBe(0);
    }
  }

  // 5. Decode Byte-mode UTF-8 payload
  const stream = dataBlocks.flat();
  const dataBits: number[] = [];
  for (const byte of stream) {
    for (let i = 7; i >= 0; i--) dataBits.push((byte >>> i) & 1);
  }
  const readBits = (offset: number, len: number): number => {
    let val = 0;
    for (let i = 0; i < len; i++) val = (val << 1) | (dataBits[offset + i] ?? 0);
    return val;
  };
  expect(readBits(0, 4)).toBe(0b0100); // Byte mode
  const countBits = version <= 9 ? 8 : 16;
  const byteLen = readBits(4, countBits);
  const decodedBytes = new Uint8Array(byteLen);
  for (let i = 0; i < byteLen; i++) {
    decodedBytes[i] = readBits(4 + countBits + i * 8, 8);
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(decodedBytes);
}

const SAMPLE_SHEET: CalculationSheet = {
  id: "calc-qr-1",
  projectId: "prj-1",
  moduleId: "mechanical",
  toolTitle: { fa: "تلرانس ISO 286", en: "ISO 286 Fit" },
  route: "/mechanical?tab=iso286&d=50",
  standardRefs: [ISO_7200_STANDARD_REF],
  inputs: [{ label: { fa: "قطر", en: "Diameter" }, value: "50", unit: "mm", isCode: true }],
  outputs: [
    {
      label: { fa: "لقی", en: "Clearance" },
      value: "+9 / +50",
      unit: "µm",
      highlight: true,
      isCode: true,
    },
  ],
  verdict: { status: "nominal", label: { fa: "انطباق آزاد", en: "Clearance Fit" } },
  userNote: "Pump coupling seat",
  frozen: false,
  order: 0,
  createdAt: 1700000000000,
  updatedAt: 1700000000000,
};

describe("Serverless Offline QR Code & Share Payload Codec", () => {
  it("generates ISO/IEC 18004 QR matrix with valid 7x7 finder patterns & white quiet-zone SVG", () => {
    const shortUrl = "https://pslovegit.github.io/METRA/#/workbench?tab=projects";
    const qr = generateQrMatrix(shortUrl);
    expect(qr.version).toBeGreaterThanOrEqual(1);
    expect(qr.size).toBe(17 + qr.version * 4);

    // Check top-left, top-right, bottom-left 7x7 finder corners
    const checkFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const expected =
            r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          expect(qr.modules[r0 + r]?.[c0 + c]).toBe(expected);
        }
      }
    };
    checkFinder(0, 0);
    checkFinder(0, qr.size - 7);
    checkFinder(qr.size - 7, 0);
    expect(decodeAndVerifyQrMatrix(qr)).toBe(shortUrl);

    const svg = renderQrSvg("METRA-OFFLINE", { quietZone: 4, moduleSize: 4, title: "Test QR" });
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain('fill="#FFFFFF"');
    expect(svg).toContain('fill="#000000"');
    expect(svg).toContain("<title>Test QR</title>");
  });

  it("encodes V7, V14 & real shared-sheet QR URLs with intact row-6/col-6 alignments & zero RS syndromes", () => {
    const v7Input = "M".repeat(140);
    const v7 = generateQrMatrix(v7Input);
    expect(v7.version).toBe(7);
    // Explicitly confirm V7 interior row-6/col-6 alignment centers (6,22) and (22,6)
    expect(v7.modules[6]?.[22]).toBe(true);
    expect(v7.modules[22]?.[6]).toBe(true);
    expect(decodeAndVerifyQrMatrix(v7)).toBe(v7Input);

    const v14Input = "N".repeat(440);
    const v14 = generateQrMatrix(v14Input);
    expect(v14.version).toBe(14);
    // Explicitly confirm V14 interior row-6/col-6 alignment centers (6,26), (6,46), (26,6), (46,6)
    expect(v14.modules[6]?.[26]).toBe(true);
    expect(v14.modules[6]?.[46]).toBe(true);
    expect(v14.modules[26]?.[6]).toBe(true);
    expect(v14.modules[46]?.[6]).toBe(true);
    expect(decodeAndVerifyQrMatrix(v14)).toBe(v14Input);

    const realShareUrl = buildSharedSheetUrl(SAMPLE_SHEET, "https://pslovegit.github.io/METRA/");
    const realQr = generateQrMatrix(realShareUrl);
    expect(realQr.version).toBeGreaterThanOrEqual(7);
    expect(decodeAndVerifyQrMatrix(realQr)).toBe(realShareUrl);
  });

  it("round-trips shared calculation sheet payloads and rejects malformed/unsafe links", () => {
    const token = encodeSharedSheetPayload(SAMPLE_SHEET);
    expect(token).not.toContain("+");
    expect(token).not.toContain("/");
    expect(token).not.toContain("=");

    const decoded = decodeSharedSheetPayload(token);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.data.m).toBe("mechanical");
      expect(decoded.data.t.en).toBe("ISO 286 Fit");
      expect(decoded.data.r).toBe("/mechanical?tab=iso286&d=50");
      expect(decoded.data.s[0]?.standard).toBe("ISO 7200");
      expect(decoded.data.n).toBe("Pump coupling seat");
      expect(JSON.stringify(decoded.data)).not.toContain("apiKey");
    }

    const url = buildSharedSheetUrl(SAMPLE_SHEET, "https://example.local/");
    expect(url.startsWith("https://example.local/#/workbench?share=")).toBe(true);

    expect(decodeSharedSheetPayload("not!valid@base64").ok).toBe(false);
    expect(decodeSharedSheetPayload("A".repeat(3500)).ok).toBe(false);

    const unsafeRaw = new TextEncoder().encode(
      JSON.stringify({
        v: 1,
        m: "mechanical",
        t: { fa: "x", en: "x" },
        r: "javascript:alert(1)",
        s: [ISO_7200_STANDARD_REF],
        i: [],
        o: [],
      }),
    );
    let unsafeBin = "";
    for (const byte of unsafeRaw) {
      unsafeBin += String.fromCharCode(byte);
    }
    const unsafeJson = btoa(unsafeBin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    const unsafeRes = decodeSharedSheetPayload(unsafeJson);
    expect(unsafeRes.ok).toBe(false);
    if (!unsafeRes.ok) {
      expect(unsafeRes.error).toBe("invalid-schema");
    }
  });
});
