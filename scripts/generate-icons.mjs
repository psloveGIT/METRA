#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const ICONS_DIR = path.join(PROJECT_ROOT, "apps", "web", "public", "icons");

const FORCE = process.argv.includes("--force");

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBytes = Buffer.from(type, "ascii");
  const lenBytes = Buffer.alloc(4);
  lenBytes.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crcBytes = Buffer.alloc(4);
  crcBytes.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBytes, typeBytes, data, crcBytes]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (stride + 1);
    raw[rowOffset] = 0; // filter None
    rgba.copy(raw, rowOffset + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sdRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const lenSq = bax * bax + bay * bay;
  const h = lenSq > 0 ? clamp01((pax * bax + pay * bay) / lenSq) : 0;
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sdOctagon(px, py, r) {
  const kx = -0.9238795325;
  const ky = 0.3826834324;
  const kz = 0.4142135624;
  let x = Math.abs(px);
  let y = Math.abs(py);
  const d1 = 2 * Math.min(kx * x + ky * y, 0);
  x -= d1 * kx;
  y -= d1 * ky;
  const d2 = 2 * Math.min(-kx * x + ky * y, 0);
  x -= d2 * -kx;
  y -= d2 * ky;
  x -= Math.max(-kz * r, Math.min(kz * r, x));
  y -= r;
  return Math.hypot(x, y) * Math.sign(y);
}

function blendPixel(buf, idx, r, g, b, alpha) {
  const a = clamp01(alpha);
  if (a <= 0) return;
  const inv = 1 - a;
  buf[idx] = Math.round(buf[idx] * inv + r * a);
  buf[idx + 1] = Math.round(buf[idx + 1] * inv + g * a);
  buf[idx + 2] = Math.round(buf[idx + 2] * inv + b * a);
  buf[idx + 3] = 255;
}

function renderIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = maskable ? 0.62 : 0.86;
  const aa = 2.0 / (size * scale);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      // Base Graphite Lab canvas (#111214)
      rgba[idx] = 17;
      rgba[idx + 1] = 18;
      rgba[idx + 2] = 20;
      rgba[idx + 3] = 255;

      // Normalized coords in [-1, 1] scaled for emblem
      const nx = ((x + 0.5) / size) * 2 - 1;
      const ny = ((y + 0.5) / size) * 2 - 1;

      if (!maskable) {
        const frameDist = sdRoundedBox(nx, ny, 0.9, 0.9, 0.24);
        const insideFrame = 1 - smoothstep(-0.015, 0.015, frameDist);
        blendPixel(rgba, idx, 24, 26, 29, insideFrame);
        const borderAlpha = 1 - smoothstep(0, 0.025, Math.abs(frameDist));
        blendPixel(rgba, idx, 55, 62, 74, borderAlpha * 0.9);
      }

      const px = nx / scale;
      const py = ny / scale;

      // Subtle dark octagonal inner prism plate
      const octDist = sdOctagon(px, py, 0.72);
      const insideOct = 1 - smoothstep(-aa, aa, octDist);
      blendPixel(rgba, idx, 14, 17, 23, insideOct * 0.95);

      // Crisp octagonal prism ring gradient (#38BDF8 -> #94A3B8)
      const ringAlpha = 1 - smoothstep(0.022, 0.022 + aa * 1.4, Math.abs(octDist));
      const gradT = clamp01((px + py + 1.4) / 2.8);
      const ringR = Math.round(56 * (1 - gradT) + 148 * gradT);
      const ringG = Math.round(189 * (1 - gradT) + 163 * gradT);
      const ringB = Math.round(248 * (1 - gradT) + 184 * gradT);
      blendPixel(rgba, idx, ringR, ringG, ringB, ringAlpha);

      // Geometric Precision Caliper 'M' (#F5F4EF)
      const dLeft = sdSegment(px, py, -0.34, 0.3, -0.34, -0.26);
      const dDiagL = sdSegment(px, py, -0.34, -0.26, 0, 0.09);
      const dDiagR = sdSegment(px, py, 0, 0.09, 0.34, -0.26);
      const dRight = sdSegment(px, py, 0.34, -0.26, 0.34, 0.3);
      const mDist = Math.min(dLeft, dDiagL, dDiagR, dRight) - 0.058;
      const mAlpha = 1 - smoothstep(-aa, aa, mDist);
      blendPixel(rgba, idx, 245, 244, 239, mAlpha);

      // Calibration Orange datum bar (#FF5A1F)
      const datumBar = sdSegment(px, py, -0.2, 0.35, 0.2, 0.35) - 0.036;
      const datumAlpha = 1 - smoothstep(-aa, aa, datumBar);
      blendPixel(rgba, idx, 255, 90, 31, datumAlpha);

      // Calibration apex dot (#FF5A1F)
      const apexDot = Math.hypot(px, py - 0.09) - 0.055;
      const dotAlpha = 1 - smoothstep(-aa, aa, apexDot);
      blendPixel(rgba, idx, 255, 90, 31, dotAlpha);
    }
  }

  return encodePng(size, size, rgba);
}

const TARGETS = [
  { filename: "pwa-192x192.png", size: 192, maskable: false },
  { filename: "pwa-512x512.png", size: 512, maskable: false },
  { filename: "maskable-192x192.png", size: 192, maskable: true },
  { filename: "maskable-512x512.png", size: 512, maskable: true },
  { filename: "apple-touch-icon-180x180.png", size: 180, maskable: true },
];

fs.mkdirSync(ICONS_DIR, { recursive: true });

let generatedCount = 0;
for (const target of TARGETS) {
  const outPath = path.join(ICONS_DIR, target.filename);
  if (!FORCE && fs.existsSync(outPath)) {
    continue;
  }
  const png = renderIcon(target.size, target.maskable);
  fs.writeFileSync(outPath, png);
  generatedCount++;
}

console.log(
  `METRA icons ready (${generatedCount} generated, ${TARGETS.length - generatedCount} cached) in apps/web/public/icons.`,
);
