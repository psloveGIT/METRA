import {
  type CalculationSheet,
  MAX_SHARE_ENCODED_LEN,
  type SharedSheetPayload,
  SharedSheetPayloadSchema,
} from "@metra/engineering-core";

export type { SharedSheetPayload };
export { SharedSheetPayloadSchema };

// =========================================================================
// Compact Share Payload Encode / Decode (Zero Secrets / Strictly Bounded)
// =========================================================================

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const clean = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = clean.length % 4 === 0 ? "" : "=".repeat(4 - (clean.length % 4));
  const binary = atob(clean + pad);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function encodeSharedSheetPayload(sheet: CalculationSheet): string {
  const payload: SharedSheetPayload = {
    v: 1,
    m: sheet.moduleId,
    t: sheet.toolTitle,
    r: sheet.route.startsWith("/") ? sheet.route : "/",
    s: sheet.standardRefs.slice(0, 6).map((ref) => ({
      standard: ref.standard,
      edition: ref.edition,
      publisher: ref.publisher,
      ...(ref.clause && ref.clause.length <= 36 ? { clause: ref.clause } : {}),
      verifiedByTest: ref.verifiedByTest,
    })),
    i: sheet.inputs.slice(0, 16),
    o: sheet.outputs.slice(0, 16),
    ...(sheet.verdict ? { vd: sheet.verdict } : {}),
    ...(sheet.userNote.trim() ? { n: sheet.userNote.trim().slice(0, 400) } : {}),
  };
  const json = JSON.stringify(payload);
  return bytesToBase64Url(new TextEncoder().encode(json));
}

export type DecodeSharedSheetResult =
  | { readonly ok: true; readonly data: SharedSheetPayload }
  | { readonly ok: false; readonly error: "too-large" | "invalid-encoding" | "invalid-schema" };

export function decodeSharedSheetPayload(encoded: string): DecodeSharedSheetResult {
  const trimmed = encoded.trim();
  if (!trimmed || trimmed.length > MAX_SHARE_ENCODED_LEN) {
    return { ok: false, error: "too-large" };
  }
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) {
    return { ok: false, error: "invalid-encoding" };
  }
  let rawJson: string;
  try {
    rawJson = new TextDecoder("utf-8", { fatal: true }).decode(base64UrlToBytes(trimmed));
  } catch {
    return { ok: false, error: "invalid-encoding" };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "invalid-encoding" };
  }
  const res = SharedSheetPayloadSchema.safeParse(parsed);
  if (!res.success) {
    return { ok: false, error: "invalid-schema" };
  }
  return { ok: true, data: res.data };
}

export function buildSharedSheetUrl(sheet: CalculationSheet, baseHref?: string): string {
  const token = encodeSharedSheetPayload(sheet);
  const origin =
    baseHref ??
    (typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "https://pslovegit.github.io/METRA/");
  return `${origin}#/workbench?share=${token}`;
}

// =========================================================================
// Pure-TS Zero-Dependency ISO/IEC 18004 QR Code Generator (Byte Mode, ECC L)
// Supports Versions 1..30 (up to 1732 UTF-8 bytes)
// =========================================================================

// [totalDataCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] — ISO/IEC 18004 Table 9 (Level L)
const QR_EC_L: Readonly<Record<number, readonly [number, number, number, number, number, number]>> =
  {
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

// Alignment pattern center positions per version (ISO/IEC 18004 Annex E)
const ALIGN_POS: Readonly<Record<number, readonly number[]>> = {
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

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255] ?? 0;
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[(GF_LOG[a] ?? 0) + (GF_LOG[b] ?? 0)] ?? 0;
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const root = GF_EXP[i] ?? 1;
    for (let j = 0; j < poly.length; j++) {
      next[j] = (next[j] ?? 0) ^ (poly[j] ?? 0);
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMul(poly[j] ?? 0, root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEc(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = (data[i] ?? 0) ^ (rem[0] ?? 0);
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j++) {
        rem[j] = (rem[j] ?? 0) ^ gfMul(gen[j + 1] ?? 0, factor);
      }
    }
  }
  return rem;
}

function selectVersion(byteLen: number): number {
  for (let v = 1; v <= 30; v++) {
    const spec = QR_EC_L[v];
    if (!spec) continue;
    const countBits = v <= 9 ? 8 : 16;
    const capacityBits = spec[0] * 8;
    const neededBits = 4 + countBits + byteLen * 8;
    if (neededBits <= capacityBits) return v;
  }
  throw new Error("QR payload exceeds Version 30-L capacity");
}

function encodeCodewords(payload: Uint8Array, version: number): Uint8Array {
  const spec = QR_EC_L[version];
  if (!spec) throw new Error(`Unsupported QR version ${version}`);
  const [totalData, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = spec;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode
  pushBits(payload.length, version <= 9 ? 8 : 16);
  for (let i = 0; i < payload.length; i++) {
    pushBits(payload[i] ?? 0, 8);
  }

  const maxBits = totalData * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < terminator; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes = new Uint8Array(totalData);
  let byteIdx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | (bits[i + j] ?? 0);
    dataBytes[byteIdx++] = b;
  }
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (byteIdx < totalData) {
    dataBytes[byteIdx++] = padBytes[padIdx % 2] ?? 0xec;
    padIdx++;
  }

  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let cursor = 0;
  for (let i = 0; i < g1Blocks; i++) {
    const blk = dataBytes.slice(cursor, cursor + g1Data);
    cursor += g1Data;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEc(blk, ecPerBlock));
  }
  for (let i = 0; i < g2Blocks; i++) {
    const blk = dataBytes.slice(cursor, cursor + g2Data);
    cursor += g2Data;
    dataBlocks.push(blk);
    ecBlocks.push(rsComputeEc(blk, ecPerBlock));
  }

  const out: number[] = [];
  const maxDataLen = Math.max(g1Data, g2Data);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i] ?? 0);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const ec of ecBlocks) {
      if (i < ec.length) out.push(ec[i] ?? 0);
    }
  }
  return new Uint8Array(out);
}

function bchFormatBits(mask: number): number {
  // Error correction level L = 01
  const data = (0b01 << 3) | (mask & 7);
  let d = data << 10;
  const poly = 0x537;
  for (let i = 14; i >= 10; i--) {
    if ((d >>> i) & 1) {
      d ^= poly << (i - 10);
    }
  }
  return ((data << 10) | (d & 0x3ff)) ^ 0x5412;
}

function bchVersionBits(version: number): number {
  let d = version << 12;
  const poly = 0x1f25;
  for (let i = 17; i >= 12; i--) {
    if ((d >>> i) & 1) {
      d ^= poly << (i - 12);
    }
  }
  return (version << 12) | (d & 0xfff);
}

function placeFinder(grid: number[][], reserved: boolean[][], row0: number, col0: number) {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row0 + r;
      const cc = col0 + c;
      if (rr < 0 || cc < 0 || rr >= grid.length || cc >= grid.length) continue;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const isDark =
        inOuter &&
        (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
      const gRow = grid[rr];
      const rRow = reserved[rr];
      if (gRow && rRow) {
        gRow[cc] = isDark ? 1 : 0;
        rRow[cc] = true;
      }
    }
  }
}

function placeAlignment(grid: number[][], reserved: boolean[][], cr: number, cc: number) {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      const gRow = grid[cr + r];
      const rRow = reserved[cr + r];
      if (gRow && rRow) {
        gRow[cc + c] = dark ? 1 : 0;
        rRow[cc + c] = true;
      }
    }
  }
}

function applyMaskPattern(mask: number, r: number, c: number): boolean {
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

function writeFormatInfo(grid: number[][], mask: number) {
  const size = grid.length;
  const bits = bchFormatBits(mask);
  const bit = (i: number) => (bits >>> i) & 1;

  for (let i = 0; i <= 5; i++) {
    const r = grid[i];
    if (r) r[8] = bit(i);
  }
  const r7 = grid[7];
  if (r7) r7[8] = bit(6);
  const r8 = grid[8];
  if (r8) {
    r8[8] = bit(7);
    r8[7] = bit(8);
  }
  for (let i = 9; i < 15; i++) {
    if (r8) r8[14 - i] = bit(i);
  }
  for (let i = 0; i < 8; i++) {
    if (r8) r8[size - 1 - i] = bit(i);
  }
  for (let i = 8; i < 15; i++) {
    const rr = grid[size - 15 + i];
    if (rr) rr[8] = bit(i);
  }
  const darkMod = grid[size - 8];
  if (darkMod) darkMod[8] = 1;
}

function computePenalty(grid: number[][]): number {
  const n = grid.length;
  let penalty = 0;
  // Rule 1: horizontal & vertical runs >= 5
  for (let r = 0; r < n; r++) {
    let run = 1;
    for (let c = 1; c < n; c++) {
      if ((grid[r]?.[c] ?? 0) === (grid[r]?.[c - 1] ?? 0)) {
        run++;
      } else {
        if (run >= 5) penalty += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) penalty += 3 + (run - 5);
  }
  for (let c = 0; c < n; c++) {
    let run = 1;
    for (let r = 1; r < n; r++) {
      if ((grid[r]?.[c] ?? 0) === (grid[r - 1]?.[c] ?? 0)) {
        run++;
      } else {
        if (run >= 5) penalty += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) penalty += 3 + (run - 5);
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r++) {
    for (let c = 0; c < n - 1; c++) {
      const v = grid[r]?.[c] ?? 0;
      if (
        v === (grid[r]?.[c + 1] ?? 0) &&
        v === (grid[r + 1]?.[c] ?? 0) &&
        v === (grid[r + 1]?.[c + 1] ?? 0)
      ) {
        penalty += 3;
      }
    }
  }
  // Rule 3: 1:1:3:1:1 finder-like patterns preceded or followed by 4 light modules
  const isRule3 = (arr: readonly number[], i: number): boolean => {
    const a =
      arr[i] === 1 &&
      arr[i + 1] === 0 &&
      arr[i + 2] === 1 &&
      arr[i + 3] === 1 &&
      arr[i + 4] === 1 &&
      arr[i + 5] === 0 &&
      arr[i + 6] === 1 &&
      arr[i + 7] === 0 &&
      arr[i + 8] === 0 &&
      arr[i + 9] === 0 &&
      arr[i + 10] === 0;
    const b =
      arr[i] === 0 &&
      arr[i + 1] === 0 &&
      arr[i + 2] === 0 &&
      arr[i + 3] === 0 &&
      arr[i + 4] === 1 &&
      arr[i + 5] === 0 &&
      arr[i + 6] === 1 &&
      arr[i + 7] === 1 &&
      arr[i + 8] === 1 &&
      arr[i + 9] === 0 &&
      arr[i + 10] === 1;
    return a || b;
  };
  const colBuf = new Array<number>(n);
  for (let r = 0; r < n; r++) {
    const row = grid[r];
    if (row) {
      for (let c = 0; c <= n - 11; c++) {
        if (isRule3(row, c)) penalty += 40;
      }
    }
  }
  for (let c = 0; c < n; c++) {
    for (let r = 0; r < n; r++) colBuf[r] = grid[r]?.[c] ?? 0;
    for (let r = 0; r <= n - 11; r++) {
      if (isRule3(colBuf, r)) penalty += 40;
    }
  }
  // Rule 4: dark module balance
  let dark = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r]?.[c] === 1) dark++;
    }
  }
  const pct = (dark * 100) / (n * n);
  penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return penalty;
}

export interface QrMatrixResult {
  readonly version: number;
  readonly size: number;
  readonly modules: boolean[][];
}

export function generateQrMatrix(text: string): QrMatrixResult {
  const bytes = new TextEncoder().encode(text);
  const version = selectVersion(bytes.length);
  const size = 17 + version * 4;
  const codewords = encodeCodewords(bytes, version);

  const baseGrid: number[][] = Array.from({ length: size }, () => Array<number>(size).fill(0));
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false),
  );

  // Finder patterns + separators
  placeFinder(baseGrid, reserved, 0, 0);
  placeFinder(baseGrid, reserved, 0, size - 7);
  placeFinder(baseGrid, reserved, size - 7, 0);

  // Alignment patterns (must be placed BEFORE timing patterns and guarded only against
  // the 3 finder corners so interior row-6/col-6 alignment patterns on V >= 7 are never skipped)
  const alignCoords = ALIGN_POS[version] ?? [];
  const lastAlign = alignCoords[alignCoords.length - 1];
  for (const r of alignCoords) {
    for (const c of alignCoords) {
      if ((r === 6 && c === 6) || (r === 6 && c === lastAlign) || (r === lastAlign && c === 6)) {
        continue;
      }
      placeAlignment(baseGrid, reserved, r, c);
    }
  }

  // Timing patterns (skip cells already claimed by alignment patterns along row/col 6)
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    const tr = baseGrid[6];
    const rr = reserved[6];
    if (tr && rr && !rr[i]) {
      tr[i] = bit;
      rr[i] = true;
    }
    const gr = baseGrid[i];
    const rs = reserved[i];
    if (gr && rs && !rs[6]) {
      gr[6] = bit;
      rs[6] = true;
    }
  }

  // Reserve format info strips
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

  // Version info for V >= 7
  if (version >= 7) {
    const vBits = bchVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >>> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      const ga = baseGrid[a];
      const ra = reserved[a];
      if (ga && ra) {
        ga[b] = bit;
        ra[b] = true;
      }
      const gb = baseGrid[b];
      const rb = reserved[b];
      if (gb && rb) {
        gb[a] = bit;
        rb[a] = true;
      }
    }
  }

  // Zigzag codeword placement
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let rightCol = size - 1; rightCol > 0; rightCol -= 2) {
    if (rightCol === 6) rightCol--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = rightCol - dc;
        if (reserved[r]?.[c]) continue;
        const byte = bitIndex < totalBits ? (codewords[bitIndex >>> 3] ?? 0) : 0;
        const bit = bitIndex < totalBits ? (byte >>> (7 - (bitIndex & 7))) & 1 : 0;
        const gRow = baseGrid[r];
        if (gRow) gRow[c] = bit;
        bitIndex++;
      }
    }
    upward = !upward;
  }

  // Pick lowest-penalty mask among 0..7
  let bestMask = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  let bestGrid: number[][] = baseGrid;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (reserved[r]?.[c] ? val : val ^ (applyMaskPattern(mask, r, c) ? 1 : 0))),
    );
    writeFormatInfo(candidate, mask);
    const score = computePenalty(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestGrid = candidate;
    }
  }
  void bestMask;

  return {
    version,
    size,
    modules: bestGrid.map((row) => row.map((v) => v === 1)),
  };
}

export function renderQrSvg(
  text: string,
  opts: { readonly quietZone?: number; readonly moduleSize?: number; readonly title?: string } = {},
): string {
  const quiet = Math.max(4, opts.quietZone ?? 4);
  const scale = opts.moduleSize ?? 4;
  const qr = generateQrMatrix(text);
  const total = (qr.size + quiet * 2) * scale;
  const paths: string[] = [];
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r]?.[c]) {
        paths.push(`M${(c + quiet) * scale},${(r + quiet) * scale}h${scale}v${scale}h-${scale}z`);
      }
    }
  }
  const titleText = (opts.title ?? "Offline QR Code").replace(/[<>&]/g, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total}" height="${total}" role="img" aria-label="${titleText}"><title>${titleText}</title><rect width="${total}" height="${total}" fill="#FFFFFF"/><path d="${paths.join("")}" fill="#000000"/></svg>`;
}
