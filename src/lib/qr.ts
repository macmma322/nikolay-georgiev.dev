/**
 * Minimal, zero-dependency ISO/IEC 18004 QR code encoder (Byte mode, ECC Level M,
 * Versions 1–3, single-block — up to 42 UTF-8 bytes) returning an SVG path and
 * quiet-zone viewBox so QR codes render at build time with zero third-party calls.
 */

interface VersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  eccCodewords: number;
  alignment: readonly number[];
}

// ISO/IEC 18004 Table 9 (ECC Level M, 1 block each).
const VERSIONS: readonly VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, eccCodewords: 10, alignment: [] },
  { version: 2, size: 25, dataCodewords: 28, eccCodewords: 16, alignment: [6, 18] },
  { version: 3, size: 29, dataCodewords: 44, eccCodewords: 26, alignment: [6, 22] },
];

// GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d).
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255]!;
}

const gfMul = (a: number, b: number): number =>
  a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!;

function rsGenerator(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const root = GF_EXP[i]!;
    for (let j = 0; j < poly.length; j += 1) {
      next[j]! ^= poly[j]!;
      next[j + 1]! ^= gfMul(poly[j]!, root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, eccLen: number): Uint8Array {
  const gen = rsGenerator(eccLen);
  const rem = new Uint8Array(eccLen);
  for (const byte of data) {
    const factor = byte ^ rem[0]!;
    rem.copyWithin(0, 1);
    rem[eccLen - 1] = 0;
    for (let j = 0; j < eccLen; j += 1) {
      rem[j]! ^= gfMul(gen[j + 1]!, factor);
    }
  }
  return rem;
}

/** 15-bit BCH(15,5) format info for ECC Level M (00) and mask 0..7, masked with 0x5412. */
function formatBits(mask: number): number {
  const data = (0b00 << 3) | (mask & 0b111); // Level M = 00
  let rem = data << 10;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

const MASKS: readonly ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function buildCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const bits: number[] = [];
  const push = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >> i) & 1);
  };
  // Mode 0100 (Byte), 8-bit character count (valid for Versions 1–9).
  push(0b0100, 4);
  push(bytes.length, 8);
  for (const b of bytes) push(b, 8);
  // Terminator (up to 4 zero bits) and byte alignment.
  const capacityBits = spec.dataCodewords * 8;
  push(0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.dataCodewords);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i * 8 + j]!;
    data[i] = b;
  }
  const pad = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < spec.dataCodewords; i += 1, p ^= 1) {
    data[i] = pad[p]!;
  }
  const ecc = rsRemainder(data, spec.eccCodewords);
  const all = new Uint8Array(spec.dataCodewords + spec.eccCodewords);
  all.set(data, 0);
  all.set(ecc, spec.dataCodewords);
  return all;
}

function buildMatrix(codewords: Uint8Array, spec: VersionSpec, maskIndex: number): Uint8Array[] {
  const n = spec.size;
  const grid = Array.from({ length: n }, () => new Uint8Array(n));
  const reserved = Array.from({ length: n }, () => new Uint8Array(n));

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || r >= n || c < 0 || c >= n) return;
    grid[r]![c] = dark ? 1 : 0;
    reserved[r]![c] = 1;
  };

  // Finder patterns (7x7) + 1-module white separators.
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const dark =
          dr >= 0 &&
          dr <= 6 &&
          dc >= 0 &&
          dc <= 6 &&
          (dr === 0 ||
            dr === 6 ||
            dc === 0 ||
            dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFunc(top + dr, left + dc, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Timing patterns.
  for (let i = 8; i < n - 8; i += 1) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Alignment patterns (skip corners overlapping finders).
  for (const r of spec.alignment) {
    for (const c of spec.alignment) {
      if ((r === 6 && c === 6) || (r === 6 && c === n - 7) || (r === n - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFunc(r + dr, c + dc, dist === 2 || dist === 0);
        }
      }
    }
  }

  // Dark module and format information areas.
  setFunc(n - 8, 8, true);
  const fmt = formatBits(maskIndex);
  const bit = (i: number) => ((fmt >> i) & 1) === 1;
  // Around top-left finder: bits 14..0 from (8,0)..(8,8)..(0,8).
  const tlCoords: readonly [number, number][] = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];
  for (let i = 0; i < 15; i += 1) {
    const [r, c] = tlCoords[i]!;
    setFunc(r, c, bit(14 - i));
  }
  // Split copy: bottom-left (bits 14..8) and top-right (bits 7..0).
  for (let i = 0; i < 7; i += 1) setFunc(n - 1 - i, 8, bit(14 - i));
  for (let i = 0; i < 8; i += 1) setFunc(8, n - 8 + i, bit(7 - i));

  // Place data + ECC bits in 2-column upward/downward zigzag, skipping column 6.
  const maskFn = MASKS[maskIndex]!;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col -= 1;
    for (let step = 0; step < n; step += 1) {
      const r = upward ? n - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (reserved[r]![c]) continue;
        let dark = false;
        if (bitIdx < totalBits) {
          dark = ((codewords[bitIdx >> 3]! >> (7 - (bitIdx & 7))) & 1) === 1;
          bitIdx += 1;
        }
        grid[r]![c] = dark !== maskFn(r, c) ? 1 : 0;
      }
    }
    upward = !upward;
  }
  return grid;
}

/** ISO/IEC 18004 mask penalty score (lower is better). */
function penalty(grid: Uint8Array[]): number {
  const n = grid.length;
  let score = 0;
  // Rule 1: runs of 5+ same-color modules in rows and columns.
  for (let r = 0; r < n; r += 1) {
    let rowRun = 1;
    let colRun = 1;
    for (let i = 1; i < n; i += 1) {
      rowRun = grid[r]![i] === grid[r]![i - 1] ? rowRun + 1 : 1;
      if (rowRun === 5) score += 3;
      else if (rowRun > 5) score += 1;
      colRun = grid[i]![r] === grid[i - 1]![r] ? colRun + 1 : 1;
      if (colRun === 5) score += 3;
      else if (colRun > 5) score += 1;
    }
  }
  // Rule 2: 2x2 blocks of the same color.
  for (let r = 0; r < n - 1; r += 1) {
    for (let c = 0; c < n - 1; c += 1) {
      const v = grid[r]![c];
      if (v === grid[r]![c + 1] && v === grid[r + 1]![c] && v === grid[r + 1]![c + 1]) {
        score += 3;
      }
    }
  }
  // Rule 4: balance of dark vs light modules.
  let dark = 0;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) dark += grid[r]![c]!;
  }
  score += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
  return score;
}

export interface QrSvgData {
  /** Square coordinate size including the 4-module quiet zone on every side. */
  viewBox: number;
  /** Single combined SVG path drawing all dark modules. */
  path: string;
  /** Raw module grid (without quiet zone), useful for tests. */
  modules: Uint8Array[];
}

/** Encodes a short ASCII/UTF-8 URL (up to 42 bytes) into a scannable QR SVG path. */
export function encodeQr(text: string, quiet = 4): QrSvgData {
  const bytes = new TextEncoder().encode(text);
  const spec = VERSIONS.find((v) => bytes.length <= v.dataCodewords - 2);
  if (!spec) throw new Error(`QR payload too long (${bytes.length} bytes, max 42)`);

  const codewords = buildCodewords(bytes, spec);
  let best = buildMatrix(codewords, spec, 0);
  let bestScore = penalty(best);
  for (let m = 1; m < 8; m += 1) {
    const candidate = buildMatrix(codewords, spec, m);
    const s = penalty(candidate);
    if (s < bestScore) {
      best = candidate;
      bestScore = s;
    }
  }

  // Merge horizontally adjacent dark modules into single spans to keep SVG compact.
  const parts: string[] = [];
  const n = spec.size;
  for (let r = 0; r < n; r += 1) {
    let c = 0;
    while (c < n) {
      if (!best[r]![c]) {
        c += 1;
        continue;
      }
      const start = c;
      while (c < n && best[r]![c]) c += 1;
      parts.push(`M${start + quiet} ${r + quiet}h${c - start}v1h-${c - start}z`);
    }
  }

  return { viewBox: n + quiet * 2, path: parts.join(''), modules: best };
}
