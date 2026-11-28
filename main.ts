// Melody in Frame — make.fun entry (v4, dark staff card)
// Competition: u-akun-cuan-melody-in-frame-show-your-symphony-de85daa2
//
// A night-blue presentation of the SYMPHONY Prelude melody of
// kiowayyy.ai: one grand staff carrying the eight notes at their
// true pitches — A5 E4 A5 C4 D4 G5 A4 D5 — with names and beat
// lengths beneath, and Melody No. 550 (Prelude Pass #550) below.
//
// Like its sibling entry it trusts nothing outside Node's standard
// library (the grading sandbox has no Pillow and no system fonts):
// glyphs are mini path strings parsed at run time, shapes are
// rasterised by hand, and the PNG is encoded over node:zlib.
// Output: /output/entry.png (1024x768, deterministic, no network).

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

type Colour = [number, number, number];
const NAVY_TOP: Colour = [13, 20, 38];
const NAVY_BOT: Colour = [24, 38, 66];
const GOLD: Colour = [212, 175, 106];
const GOLD_DIM: Colour = [150, 124, 78];
const CREAM: Colour = [242, 234, 216];
const MUTED: Colour = [159, 178, 204];
const STAFF: Colour = [120, 138, 168];

class Canvas {
  w: number;
  h: number;
  data: Uint8Array;
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8Array(w * h * 3);
  }
  set(x: number, y: number, c: Colour): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= this.w || yi >= this.h) return;
    const i = (yi * this.w + xi) * 3;
    this.data[i] = c[0];
    this.data[i + 1] = c[1];
    this.data[i + 2] = c[2];
  }
  gradient(top: Colour, bot: Colour): void {
    for (let y = 0; y < this.h; y++) {
      const t = y / (this.h - 1);
      const c: Colour = [
        Math.round(top[0] + (bot[0] - top[0]) * t),
        Math.round(top[1] + (bot[1] - top[1]) * t),
        Math.round(top[2] + (bot[2] - top[2]) * t),
      ];
      for (let x = 0; x < this.w; x++) this.set(x, y, c);
    }
  }
  blob(cx: number, cy: number, r: number, c: Colour): void {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if (Math.hypot(x - cx, y - cy) <= r) this.set(x, y, c);
  }
  stroke(x0: number, y0: number, x1: number, y1: number, wdt: number,
         c: Colour): void {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) /
                                    Math.max(1, wdt / 3)));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      this.blob(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, wdt / 2, c);
    }
  }
  path(pts: number[][], wdt: number, c: Colour): void {
    if (pts.length === 1) {
      this.blob(pts[0][0], pts[0][1], Math.max(1.6, wdt / 2), c);
      return;
    }
    for (let i = 0; i + 1 < pts.length; i++)
      this.stroke(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], wdt, c);
  }
  oval(cx: number, cy: number, rx: number, ry: number, c: Colour): void {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
  }
  fillPoly(pts: number[][], c: Colour): void {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.floor(Math.min(...xs));
    const x1 = Math.ceil(Math.max(...xs));
    const y0 = Math.floor(Math.min(...ys));
    const y1 = Math.ceil(Math.max(...ys));
    for (let y = y0; y <= y1; y++) {
      const hits: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y && by > y) || (by <= y && ay > y))
          hits.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
      }
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2)
        for (let x = Math.round(hits[i]); x <= hits[i + 1]; x++)
          this.set(x, y, c);
    }
  }
}

// Glyph paths on a 10-wide grid (cap height 0..14, x-height 5..14,
// descenders to 18). Strokes are separated by ";", points by spaces.
const GLYPHS: Record<string, string> = {
  A: "0,14 5,0 10,14; 2.4,9 7.6,9",
  B: "0,14 0,0 6,0 8.5,2 8.5,5 6,7 0,7; 6,7 9,9 9,12 6.5,14 0,14",
  C: "9,3 6,0.5 3,0.5 0.5,4 0.5,10 3,13.5 6,13.5 9,11",
  D: "0,14 0,0 5,0 9,3 10,7 9,11 5,14 0,14",
  E: "10,0 0,0 0,14 10,14; 0,7 7,7",
  G: "9.5,3 6,0.5 3,0.5 0.5,4 0.5,10 3,13.5 6.5,13.5 9.5,10.5 9.5,7.5 6,7.5",
  H: "0,14 0,0; 10,0 10,14; 0,7 10,7",
  I: "5,0 5,14; 2,0 8,0; 2,14 8,14",
  K: "0,14 0,0; 9.5,0 1,7.5; 2.5,6 10,14",
  L: "0,0 0,14 10,14",
  M: "0,14 0,0 5,6 10,0 10,14",
  N: "0,14 0,0 10,14 10,0",
  O: "5,0 8,1 10,4 10,10 8,13 5,14 2,13 0,10 0,4 2,1 5,0",
  P: "0,14 0,0 7,0 9.5,2.5 9.5,5 7,7.5 0,7.5",
  R: "0,14 0,0 7,0 9.5,2.5 9.5,5 7,7.5 0,7.5; 6,7.5 10,14",
  S: "9,2 6,0 3,0.5 1,3 2.5,6 7.5,8 9,11 6.5,14 3,14 0.5,12",
  T: "0,0 10,0; 5,0 5,14",
  U: "0,0 0,9 2,13 5,14 8,13 10,9 10,0",
  V: "0,0 5,14 10,0",
  Y: "0,0 5,6 10,0; 5,6 5,14",
  a: "8,5 8,14; 8,7 5,5 2,5.5 0.5,9 0.5,12 2,14 5,14 8,12",
  b: "0,0 0,14; 0,8 3,5 6,5 8,8 8,11.5 6,14 3,14 0,11.5",
  c: "8,6.5 5,5 2,5.5 0.5,9 0.5,11.5 2,14 5,14 8,12.5",
  d: "8,0 8,14; 8,8 5,5 2,5 0,8 0,11.5 2,14 5,14 8,11.5",
  e: "0.5,9.5 8,9.5 8,8 6,5 2.5,5 0.5,8 0.5,11.5 2.5,14 6,14 8,12",
  f: "8,1.5 5.5,0 3,1.5 3,14; 0.5,5 6.5,5",
  g: "8,5 8,15.5 6,18 2,18 0.5,16.5; 8,8 5,5 2,5 0,8 0,11.5 2,14 5,14 8,11.5",
  h: "0,0 0,14; 0,9 2,5.5 5,5 7.5,7 8,10 8,14",
  i: "4,5 4,14; 4,1.2",
  k: "0,0 0,14; 7.5,5 0.5,10; 1.5,9 8,14",
  l: "3.5,0 3.5,14",
  m: "0,14 0,5; 0,8 2,5.5 4.5,5.5 6,8 6,14; 6,8 7.5,5.5 9.5,6 10,9 10,14",
  n: "0,14 0,5; 0,8 2,5.5 5,5 7,7 7.5,10 7.5,14",
  o: "4,5 6.5,5.5 8,8 8,11 6.5,13.5 4,14 1.5,13.5 0,11 0,8 1.5,5.5 4,5",
  p: "0,18 0,5; 0,8 3,5 6,5 8,8 8,11.5 6,14 3,14 0,11.5",
  r: "0,14 0,5; 0,8 2.5,5.5 5.5,5 7,6.5",
  s: "7.5,6 5,5 2,5.5 1,8 3,10.5 6.5,11.5 7.5,13 5,14 1.5,13.5 0.5,12",
  t: "4,1 4,12 6,14 8,13.5; 1,5 7,5",
  u: "0,5 0,11 2,13.5 4.5,14 8,11 8,5; 8,10 8,14",
  v: "0,5 4,14 8,5",
  w: "0,5 2,14 4.5,7 7,14 9.5,5",
  y: "0,5 4.5,12 8,5; 4.5,12 3.5,16 1,18",
  "0": "5,0 8,1 9,4 9,10 8,13 5,14 2,13 1,10 1,4 2,1 5,0",
  "1": "3,3 6.5,0 6.5,14; 2.5,14 10,14",
  "2": "1.5,3 3,0.5 6.5,0 9,2.5 8.5,6 1,13.5 0.5,14 9.5,14",
  "3": "1.5,2 4,0 7,0 8.5,3 6,6.5 8.5,8.5 8.5,11.5 6,14 2.5,14 0.5,12",
  "4": "7,14 7,0 0.5,10 10,10",
  "5": "9,0 2,0 1.5,6 4,5 7.5,6 9,9 7.5,13 4,14 1,12.5",
  "6": "8.5,2 6,0.5 3,2 1,6 1,10 3,13.5 6,14 8.5,12 8.5,8.5 6.5,6 3,6 1.2,8.5",
  "7": "1,0 9.5,0 4.5,14",
  "8": "5,0 7.5,1 8,4 5,7 2,4 2.5,1 5,0; 5,7 8.5,9 8.5,12 5,14 1.5,12 1.5,9 5,7",
  ".": "2,13.2",
  ",": "3.4,11; 3.4,12.5 2.4,16",
  "/": "1,14 8,0",
  "-": "1,7 7,7",
  " ": "",
};

const CELL = 11;

function say(cv: Canvas, text: string, cx: number, top: number,
             scale: number, wdt: number, c: Colour, tracking = 0): void {
  const width = text.length === 0 ? 0
    : (text.length * CELL - 1) * scale + (text.length - 1) * tracking;
  let x = cx - width / 2;
  for (const ch of text) {
    const spec = GLYPHS[ch];
    if (spec) {
      for (const strokeSpec of spec.split(";")) {
        const pts = strokeSpec.trim().split(/\s+/).filter(Boolean)
          .map((pair) => {
            const [gx, gy] = pair.split(",").map(Number);
            return [x + gx * scale, top + gy * scale];
          });
        if (pts.length > 0) cv.path(pts, wdt, c);
      }
    }
    x += CELL * scale + tracking;
  }
}

// ------------------------------------------------------------ PNG writer
function crcTable(): Int32Array {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
}
const CRC = crcTable();

function pngOf(cv: Canvas): Uint8Array {
  const crc = (data: Uint8Array): number => {
    let c = 0xffffffff;
    for (let i = 0; i < data.length; i++)
      c = CRC[(c ^ data[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Uint8Array): Uint8Array => {
    const out = new Uint8Array(12 + data.length);
    const v = new DataView(out.buffer);
    v.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    const body = new Uint8Array(4 + data.length);
    body.set(out.subarray(4, 8), 0);
    body.set(data, 4);
    v.setUint32(8 + data.length, crc(body));
    return out;
  };
  const stride = cv.w * 3 + 1;
  const raw = new Uint8Array(stride * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * stride] = 0;
    raw.set(cv.data.subarray(y * cv.w * 3, (y + 1) * cv.w * 3),
            y * stride + 1);
  }
  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, cv.w);
  v.setUint32(4, cv.h);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
                 chunk("IHDR", ihdr),
                 chunk("IDAT", deflateSync(raw, { level: 9 })),
                 chunk("IEND", new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

// ----------------------------------------------------------------- scene
const MELODY: [string, number][] = [
  ["A5", 0.5], ["E4", 1], ["A5", 0.5], ["C4", 1],
  ["D4", 0.5], ["G5", 0.5], ["A4", 0.5], ["D5", 1],
];
const LETTER: Record<string, number> =
  { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
const stepOf = (name: string): number =>
  (Number(name[1]) - 4) * 7 + LETTER[name[0]];

function flag(cv: Canvas, x: number, yTip: number, up: boolean): void {
  // A filled eighth-note flag sweeping off the stem tip.
  const dir = up ? -1 : 1;
  const pts = [
    [x, yTip],
    [x + 21, yTip + dir * 8],
    [x + 23, yTip + dir * 30],
    [x + 7, yTip + dir * 24],
    [x, yTip + dir * 33],
  ];
  cv.fillPoly(pts, CREAM);
}

function draw(): Canvas {
  const cv = new Canvas(1024, 768);
  cv.gradient(NAVY_TOP, NAVY_BOT);

  cv.stroke(22, 22, 1002, 22, 3, GOLD);
  cv.stroke(22, 746, 1002, 746, 3, GOLD);
  cv.stroke(22, 22, 22, 746, 3, GOLD);
  cv.stroke(1002, 22, 1002, 746, 3, GOLD);
  cv.stroke(32, 32, 992, 32, 1, GOLD_DIM);
  cv.stroke(32, 736, 992, 736, 1, GOLD_DIM);
  cv.stroke(32, 32, 32, 736, 1, GOLD_DIM);
  cv.stroke(992, 32, 992, 736, 1, GOLD_DIM);

  say(cv, "SYMPHONY PRELUDE", 512, 54, 1.9, 2.4, GOLD, 6);
  say(cv, "Your Melody", 512, 88, 4.6, 3.8, CREAM);

  // Gold rule with a centre diamond under the title.
  cv.stroke(262, 196, 470, 196, 2, GOLD_DIM);
  cv.stroke(554, 196, 762, 196, 2, GOLD_DIM);
  cv.fillPoly([[512, 189], [519, 196], [512, 203], [505, 196]], GOLD);

  // The grand staff. Bottom line (E4) at y = 430, line gap 24.
  const left = 104;
  const right = 920;
  const e4 = 430;
  const gap = 24;
  for (let i = 0; i < 5; i++)
    cv.stroke(left, e4 - i * gap, right, e4 - i * gap, 2, STAFF);
  const yOf = (step: number): number => e4 - (step - 2) * (gap / 2);

  MELODY.forEach(([name, beats], i) => {
    const cx = 168 + i * 106;
    const step = stepOf(name);
    const cy = yOf(step);
    for (let s = step; s < 2; s += 2)
      if (s % 2 === 0) cv.stroke(cx - 25, yOf(s), cx + 25, yOf(s), 2, STAFF);
    for (let s = step; s > 10; s -= 2)
      if (s % 2 === 0) cv.stroke(cx - 25, yOf(s), cx + 25, yOf(s), 2, STAFF);
    if (step < 6) {
      cv.stroke(cx + 13, cy, cx + 13, cy - 80, 3, CREAM);
      if (beats < 1) flag(cv, cx + 13, cy - 80, true);
    } else {
      cv.stroke(cx - 13, cy, cx - 13, cy + 80, 3, CREAM);
      if (beats < 1) flag(cv, cx - 13, cy + 80, false);
    }
    cv.oval(cx, cy, 15, 11, CREAM);
    say(cv, name, cx, 486, 3.0, 3, GOLD);
    say(cv, beats < 1 ? "1/2 beat" : "1 beat", cx, 558, 1.15, 1.7, MUTED);
  });

  say(cv, "Melody No. 550", 512, 606, 3.4, 3.4, GOLD);
  say(cv, "Prelude Pass 550 - kiowayyy.ai - BNB Chain", 512, 692, 1.5, 1.9,
      MUTED);
  return cv;
}

function main(): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.png", pngOf(draw()));
}

main();
