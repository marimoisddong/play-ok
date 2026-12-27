// 페이지마다 다른 공유 이미지(1200x630 PNG)를 빌드할 때 그린다. 의존성 없이 글자 그림(src/glyphs.bin)을 얹고 zlib으로 묶는다.
import { readFileSync } from 'node:fs'; import { gunzipSync, deflateSync, crc32 as zcrc } from 'node:zlib';
const buf = gunzipSync(readFileSync(new URL('../src/glyphs.bin', import.meta.url))), cut = 4 + buf.readUInt32LE(0), index = JSON.parse(buf.subarray(4, cut)), ink = buf.subarray(cut);
const W = 1200, H = 630, SP = 19, INKS = ['#f3f0e6', '#a9afb8', '#ff7a6b', '#5fd39a', '#f0b84a']; export const TONE = { paper: 0, mute: 1, no: 2, ok: 3, ask: 4 };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), BG = hex('#0d0f14'), OFF = 90, HOLE = 91;
const PLTE = Buffer.alloc(92 * 3); INKS.forEach((c, k) => { for (let i = 0; i < 16; i++) hex(c).forEach((v, j) => { PLTE[(k * 16 + i) * 3 + j] = Math.round(BG[j] + ((v - BG[j]) * i) / 15); }); }); PLTE.set(hex('#2a3039'), OFF * 3); PLTE.set(hex('#f3f0e6'), HOLE * 3);
const TABLE = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = zcrc || ((b) => { let c = 0xffffffff; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; });
const chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length); o.write(t, 4, 'latin1'); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
const adv = (c) => (c === ' ' ? SP : index[c]?.[5] ?? 0); export const widthOf = (t, size) => ([...t].reduce((a, c) => a + adv(c), 0) * size) / 72;
export function drawOg({ big, sub, code = 'paper', stamp = '', n = null, name = '', unit = '' }) {
  const px = new Uint8Array((W + 1) * H); const box = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) px.fill(v, j * (W + 1) + 1 + x, j * (W + 1) + 1 + x + w); };
  const text = (t, x, y, size, tone) => { // 72px 그림을 넓이 평균으로 줄여 찍는다
    const k = 72 / size; for (const c of t) { const g = index[c]; if (g) { const [o, w, h, x0, y0] = g, X = Math.round(x + x0 / k), Y = Math.round(y + y0 / k), dw = Math.ceil(w / k), dh = Math.ceil(h / k); for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) { let s = 0, m = 0; for (let b = Math.floor(j * k); b < Math.max(Math.floor(j * k) + 1, (j + 1) * k) && b < h; b++) for (let a = Math.floor(i * k); a < Math.max(Math.floor(i * k) + 1, (i + 1) * k) && a < w; a++) { const v = ink[o + ((b * w + a) >> 1)]; s += a & 1 ? v & 15 : v >> 4; m += 1; } const q = m ? Math.round(s / m) : 0, xx = X + i, yy = Y + j; if (q && xx >= 0 && xx < W && yy >= 0 && yy < H) px[yy * (W + 1) + 1 + xx] = TONE[tone] * 16 + q; } } x += adv(c) / k; } return x; };
  for (let i = 0; i < 20; i++) { box(16 + i * 60, 18, 30, 18, HOLE); box(16 + i * 60, H - 36, 30, 18, HOLE); }
  text('틀어도 돼요?', 70, 70, 38, 'mute'); if (stamp) { const w = Math.round(widthOf(stamp, 46)), x = W - 110 - w; text(stamp, x, 66, 46, code); for (const [a, b, c, d] of [[x - 22, 62, w + 44, 5], [x - 22, 132, w + 44, 5], [x - 22, 62, 5, 75], [x + w + 17, 62, 5, 75]]) box(a, b, c, d, TONE[code] * 16 + 15); }
  let lines = [big]; if (widthOf(big, 72) > 1060) { const ws = big.split(' '); let best = null; for (let i = 1; i < ws.length; i++) { const p = [ws.slice(0, i).join(' '), ws.slice(i).join(' ')], m = Math.max(...p.map((x) => widthOf(x, 72))); if (!best || m < best.m) best = { p, m }; } if (best) lines = best.p; }
  const size = Math.min(72, Math.floor((72 * 1060) / Math.max(...lines.map((x) => widthOf(x, 72))))); lines.forEach((x, i) => text(x, 68, (lines.length > 1 ? 176 : 214) + i * size * 1.25, size, 'paper'));
  if (n != null) { text(name, 70, 382, widthOf(name, 34) > 800 ? 30 : 34, 'mute'); const s = `${n}${unit}`; text(s, W - 70 - widthOf(s, 72), 344, 72, code); for (let i = 0; i < 30; i++) box(70 + i * 35, 440, 26, 40, n > i * (100 / 30) ? TONE[code] * 16 + 15 : OFF); }
  let S = 34; while (widthOf(sub, S) > 1060 && S > 22) S -= 1; text(sub, 70, n == null ? 400 : 506, S, 'paper');
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('PLTE', PLTE), chunk('IDAT', deflateSync(px, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}
