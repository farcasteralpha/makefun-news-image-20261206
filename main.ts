// THE WORLD TODAY - Sunday 6 December 2026
// A front page drawn pixel by pixel with Node's standard library only.
import { deflateSync } from "node:zlib";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
type RGB = [number, number, number];
const C = {
  paper: [250, 246, 235] as RGB, ink: [22, 26, 38] as RGB,
  navy: [18, 38, 74] as RGB, red: [178, 34, 34] as RGB,
  gold: [212, 160, 32] as RGB, teal: [0, 112, 112] as RGB,
  slate: [74, 86, 104] as RGB, white: [255, 255, 255] as RGB,
  cream: [255, 252, 244] as RGB, orange: [232, 116, 28] as RGB,
  sky: [86, 156, 214] as RGB, green: [36, 122, 72] as RGB,
  purple: [96, 62, 150] as RGB, sand: [238, 226, 198] as RGB,
  grey: [120, 124, 132] as RGB, dark: [34, 38, 48] as RGB,
};
function set(x: number, y: number, c: RGB) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2];
}
function rect(x: number, y: number, w: number, h: number, c: RGB) {
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) set(i, j, c);
}
function frame(x: number, y: number, w: number, h: number, c: RGB, t = 3) {
  rect(x, y, w, t, c); rect(x, y + h - t, w, t, c);
  rect(x, y, t, h, c); rect(x + w - t, y, t, h, c);
}
function disc(cx: number, cy: number, r: number, c: RGB) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(x, y, c);
}
function ring(cx: number, cy: number, r: number, c: RGB, t = 4) {
  for (let y = Math.floor(cy - r - t); y <= cy + r + t; y++)
    for (let x = Math.floor(cx - r - t); x <= cx + r + t; x++) {
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (Math.abs(d - r) <= t / 2) set(x, y, c);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, c: RGB, t = 4) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++)
    disc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, t / 2, c);
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB) {
  const minx = Math.min(x0, x1, x2), maxx = Math.max(x0, x1, x2);
  const miny = Math.min(y0, y1, y2), maxy = Math.max(y0, y1, y2);
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
    const a = ((x1 - x) * (y2 - y) - (x2 - x) * (y1 - y)) / area;
    const b = ((x2 - x) * (y0 - y) - (x0 - x) * (y2 - y)) / area;
    const d = 1 - a - b;
    if (a >= 0 && b >= 0 && d >= 0) set(x, y, c);
  }
}

// A compact 5x7 bitmap face, drawn by hand for this page.
const F: Record<string, string[]> = {
  A:["01110","10001","10001","11111","10001","10001","10001"],
  B:["11110","10001","10001","11110","10001","10001","11110"],
  C:["01110","10001","10000","10000","10000","10001","01110"],
  D:["11100","10010","10001","10001","10001","10010","11100"],
  E:["11111","10000","10000","11110","10000","10000","11111"],
  F:["11111","10000","10000","11110","10000","10000","10000"],
  G:["01110","10001","10000","10111","10001","10001","01111"],
  H:["10001","10001","10001","11111","10001","10001","10001"],
  I:["01110","00100","00100","00100","00100","00100","01110"],
  J:["00111","00010","00010","00010","00010","10010","01100"],
  K:["10001","10010","10100","11000","10100","10010","10001"],
  L:["10000","10000","10000","10000","10000","10000","11111"],
  M:["10001","11011","10101","10101","10001","10001","10001"],
  N:["10001","11001","10101","10011","10001","10001","10001"],
  O:["01110","10001","10001","10001","10001","10001","01110"],
  P:["11110","10001","10001","11110","10000","10000","10000"],
  Q:["01110","10001","10001","10001","10101","10010","01101"],
  R:["11110","10001","10001","11110","10100","10010","10001"],
  S:["01111","10000","10000","01110","00001","00001","11110"],
  T:["11111","00100","00100","00100","00100","00100","00100"],
  U:["10001","10001","10001","10001","10001","10001","01110"],
  V:["10001","10001","10001","10001","10001","01010","00100"],
  W:["10001","10001","10001","10101","10101","10101","01010"],
  X:["10001","01010","00100","00100","00100","01010","10001"],
  Y:["10001","01010","00100","00100","00100","00100","00100"],
  Z:["11111","00001","00010","00100","01000","10000","11111"],
  "0":["01110","10001","10011","10101","11001","10001","01110"],
  "1":["00100","01100","00100","00100","00100","00100","01110"],
  "2":["01110","10001","00001","00010","00100","01000","11111"],
  "3":["11111","00010","00100","00010","00001","10001","01110"],
  "4":["00010","00110","01010","10010","11111","00010","00010"],
  "5":["11111","10000","11110","00001","00001","10001","01110"],
  "6":["00110","01000","10000","11110","10001","10001","01110"],
  "7":["11111","00001","00010","00100","01000","01000","01000"],
  "8":["01110","10001","10001","01110","10001","10001","01110"],
  "9":["01110","10001","10001","01111","00001","00010","01100"],
  " ":["00000","00000","00000","00000","00000","00000","00000"],
  ".":["00000","00000","00000","00000","00000","01100","01100"],
  ",":["00000","00000","00000","00000","01100","00100","01000"],
  "'":["00100","00100","01000","00000","00000","00000","00000"],
  "-":["00000","00000","00000","01110","00000","00000","00000"],
  ":":["00000","01100","01100","00000","01100","01100","00000"],
  "!":["00100","00100","00100","00100","00100","00000","00100"],
  "?":["01110","10001","00001","00110","00100","00000","00100"],
  "/":["00001","00010","00010","00100","01000","01000","10000"],
  "(":["00010","00100","01000","01000","01000","00100","00010"],
  ")":["01000","00100","00010","00010","00010","00100","01000"],
  "+":["00000","00100","00100","01110","00100","00100","00000"],
  "%":["11001","11010","00010","00100","01000","01011","10011"],
  "&":["01100","10010","10100","01000","10101","10010","01101"],
  "*":["00000","10101","01110","11111","01110","10101","00000"],
};
function textW(s: string, scale: number) { return s.length * 6 * scale - scale; }
function text(x: number, y: number, s: string, scale: number, c: RGB, bold = false) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = F[ch] || F["?"];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (g[r][col] === "1") {
        rect(cx + col * scale, y + r * scale, scale, scale, c);
        if (bold) rect(cx + col * scale + Math.max(1, scale >> 1), y + r * scale, scale, scale, c);
      }
    cx += 6 * scale;
  }
}
function center(y: number, s: string, scale: number, c: RGB, bold = false) {
  text(Math.round((W - textW(s, scale)) / 2), y, s, scale, c, bold);
}

// ---- page ----
rect(0, 0, W, H, C.paper);
rect(0, 0, W, 118, C.navy);
rect(0, 118, W, 8, C.gold);
center(18, "THE WORLD TODAY", 9, C.white, true);
center(88, "SUNDAY 6 DECEMBER 2026", 3, C.gold, true);
// little globes flanking the masthead
for (const gx of [58, 966]) {
  ring(gx, 58, 38, C.sky, 4);
  line(gx - 38, 58, gx + 38, 58, C.sky, 3);
  line(gx, 20, gx, 96, C.sky, 3);
  ring(gx, 58, 20, C.sky, 3);
}

// lead story
const LX = 32, LW = 960;
rect(LX, 142, LW, 196, C.cream);
frame(LX, 142, LW, 196, C.ink, 4);
rect(LX, 142, 210, 34, C.red);
text(LX + 16, 151, "LEAD STORY - USA", 2, C.white, true);
text(LX + 24, 190, "FORT HOOD SHOOTER", 7, C.ink, true);
text(LX + 24, 248, "EXECUTED BY FIRING SQUAD", 5, C.red, true);
text(LX + 24, 298, "NIDAL HASAN, WHO KILLED 13 IN 2009, PUT TO DEATH IN TEXAS.", 2, C.slate);
text(LX + 24, 318, "FIRST U.S. MILITARY FIRING SQUAD SINCE WORLD WAR II.", 2, C.slate);
// star badge at right of lead
disc(906, 232, 52, C.navy); ring(906, 232, 52, C.gold, 5);
for (let i = 0; i < 5; i++) {
  const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
  const a2 = a + Math.PI / 5;
  tri(906, 232, 906 + Math.cos(a) * 40, 232 + Math.sin(a) * 40,
      906 + Math.cos(a2) * 17, 232 + Math.sin(a2) * 17, C.white);
  const a3 = a + 2 * Math.PI / 5;
  tri(906, 232, 906 + Math.cos(a2) * 17, 232 + Math.sin(a2) * 17,
      906 + Math.cos(a3) * 40, 232 + Math.sin(a3) * 40, C.white);
}

type Panel = {
  label: string; color: RGB; head: string[]; body: string[];
  stat: string; icon: string;
};
const panels: Panel[] = [
  { label: "CHINA - DISASTER", color: C.orange, icon: "tunnel", stat: "26",
    head: ["TUNNEL TRUCK FIRE", "KILLS 26 IN FUJIAN"],
    body: ["BURNING LORRY TRAPPED CARS", "AND A BUS IN JIKENG TUNNEL."] },
  { label: "PAKISTAN - MINE ATTACK", color: C.red, icon: "mine", stat: "8",
    head: ["GUNMEN SEIZE MINE,", "8 WORKERS KILLED"],
    body: ["ABOUT 30 HELD HOSTAGE AT", "REKO DIQ COPPER-GOLD MINE."] },
  { label: "HORMUZ - IRAN WAR", color: C.teal, icon: "jet", stat: "F-16",
    head: ["U.S. F-16 DOWN,", "PILOT RESCUED"],
    body: ["DRONE BOAT PULLED HIM FROM", "SEA OFF OMAN. CAUSE DISPUTED."] },
  { label: "SAUDI - YEMEN", color: C.purple, icon: "missile", stat: "RIYADH",
    head: ["MISSILE AT RIYADH", "SHOT DOWN"],
    body: ["COALITION HITS BACK AS", "HOUTHIS THREATEN CAPITAL."] },
  { label: "AI - WARNING", color: C.navy, icon: "chip", stat: "AI",
    head: ["'EXTINCTION IN", "A FEW YEARS'"],
    body: ["SKYPE CO-FOUNDER TALLINN", "URGES PAUSE ON AI TRAINING."] },
  { label: "USA - WHITE HOUSE", color: C.green, icon: "podium", stat: "JAN 1",
    head: ["WALTZ NAMED PRESS", "SECRETARY"],
    body: ["TRUMP MOVES U.N. ENVOY TO", "PODIUM FROM 1 JANUARY."] },
];

function icon(kind: string, x: number, y: number, c: RGB) {
  // small scene, about 96x56, anchored at x,y
  if (kind === "tunnel") {
    rect(x, y + 38, 96, 6, C.dark);
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * i / 20;
      disc(x + 48 + Math.cos(a) * 42, y + 40 - Math.sin(a) * 36, 5, C.slate);
    }
    tri(x + 48, y + 6, x + 34, y + 38, x + 62, y + 38, C.orange);
    tri(x + 48, y + 20, x + 40, y + 38, x + 56, y + 38, C.gold);
  } else if (kind === "mine") {
    tri(x + 4, y + 46, x + 44, y + 8, x + 84, y + 46, C.slate);
    tri(x + 44, y + 8, x + 34, y + 22, x + 54, y + 22, C.white);
    rect(x + 38, y + 32, 14, 14, C.dark);
    disc(x + 82, y + 14, 9, C.gold);
  } else if (kind === "jet") {
    // swept-wing jet over waves, nose to the right
    tri(x + 6, y + 18, x + 92, y + 26, x + 34, y + 34, C.navy);
    tri(x + 44, y + 28, x + 26, y + 48, x + 62, y + 33, C.sky);
    tri(x + 16, y + 20, x + 8, y + 6, x + 30, y + 24, C.red);
    disc(x + 70, y + 26, 4, C.white);
    line(x + 8, y + 52, x + 34, y + 52, C.teal, 4);
    line(x + 44, y + 52, x + 70, y + 52, C.teal, 4);
    line(x + 78, y + 52, x + 94, y + 52, C.teal, 4);
  } else if (kind === "missile") {
    // city skyline with an intercepted missile bursting above it
    rect(x + 6, y + 30, 15, 24, C.slate); rect(x + 25, y + 20, 13, 34, C.dark);
    rect(x + 42, y + 34, 17, 20, C.slate); rect(x + 63, y + 26, 12, 28, C.dark);
    for (let r = 0; r < 3; r++) for (let col = 0; col < 4; col++)
      rect(x + 10 + col * 17, y + 36 + r * 7, 4, 4, C.gold);
    line(x + 94, y + 2, x + 66, y + 18, C.red, 5);
    disc(x + 64, y + 19, 9, C.orange); disc(x + 64, y + 19, 4, C.gold);
    line(x + 64, y + 19, x + 50, y + 8, C.orange, 3);
    line(x + 64, y + 19, x + 80, y + 10, C.orange, 3);
  } else if (kind === "chip") {
    rect(x + 28, y + 10, 40, 40, C.navy);
    rect(x + 40, y + 22, 16, 16, C.sky);
    for (let i = 0; i < 4; i++) {
      rect(x + 18, y + 14 + i * 10, 10, 4, C.grey);
      rect(x + 68, y + 14 + i * 10, 10, 4, C.grey);
      rect(x + 32 + i * 10, y + 2, 4, 8, C.grey);
      rect(x + 32 + i * 10, y + 50, 4, 8, C.grey);
    }
  } else {
    rect(x + 30, y + 28, 38, 24, C.green);
    rect(x + 24, y + 22, 50, 8, C.dark);
    line(x + 49, y + 22, x + 62, y + 6, C.dark, 4);
    disc(x + 64, y + 5, 6, C.red);
    disc(x + 49, y + 40, 7, C.white);
  }
}

const PW = 472, PH = 168, GX = 32, GY = 354, GAP = 16;
panels.forEach((p, idx) => {
  const x = GX + (idx % 2) * (PW + GAP);
  const y = GY + Math.floor(idx / 2) * (PH + GAP);
  rect(x, y, PW, PH, C.cream);
  frame(x, y, PW, PH, C.ink, 3);
  rect(x, y, PW, 30, p.color);
  text(x + 14, y + 8, p.label, 2, C.white, true);
  const sw = textW(p.stat, 3);
  text(x + PW - sw - 14, y + 5, p.stat, 3, C.white, true);
  p.head.forEach((ln, i) => text(x + 16, y + 42 + i * 34, ln, 4, C.ink, true));
  p.body.forEach((ln, i) => text(x + 16, y + 116 + i * 20, ln, 2, C.slate));
  icon(p.icon, x + PW - 112, y + PH - 66, p.color);
});

// ticker
rect(0, 952, W, 72, C.ink);
rect(0, 952, W, 5, C.red);
center(966, "ALSO: BOLTON GETS 6 MONTHS  *  SAROV BLAST KILLS 5, RADIATION NORMAL", 2, C.white, true);
center(992, "HENNA JOINS UNESCO HERITAGE LIST  *  6 DECEMBER 2026", 2, C.gold, true);

// ---- PNG encode ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit truecolour
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1048576) throw new Error("entry.png exceeds 1 MiB");
const here = dirname(fileURLToPath(import.meta.url));
void here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png, { mode: 0o644 });
chmodSync(join(outDir, "entry.png"), 0o644);
console.log(`wrote entry.png ${png.length} bytes from ${here}`);
