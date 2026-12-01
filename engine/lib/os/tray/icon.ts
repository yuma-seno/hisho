// トレイのアイコン：元の絵（public/icon-192.png）の右下に、状態の丸を重ねて描く（画像の部品は足さない。PNG を読んで縮め、丸と印を描き、PNG・.ico にする）。
// 丸は白い縁取り＋色、印は白：動作中＝緑＋✓、一時停止＝灰＋‖、起こし直し中＝黄＋…、落ちた＝赤＋!
import { deflateSync, inflateSync } from "node:zlib";

export type Badge = "running" | "paused" | "restarting" | "crashed";
export const BADGE_COLOR: Record<Badge, [number, number, number]> = {
  running: [0x22, 0xc5, 0x5e],
  paused: [0x9c, 0xa3, 0xaf],
  restarting: [0xf5, 0x9e, 0x0b],
  crashed: [0xef, 0x44, 0x44],
};

type Img = { w: number; h: number; px: Float64Array }; // 色は 0〜1、前もって透明度を掛けた RGBA

// 8 ビット・RGBA（色の種類 6）・飛び越しなしの PNG だけ読む（元の絵がこの形）
export function decodePng(buf: Buffer): Img {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("PNG ではない");
  let w = 0, h = 0;
  const idat: Buffer[] = [];
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o), type = buf.toString("latin1", o + 4, o + 8), data = buf.subarray(o + 8, o + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0);
      h = data.readUInt32BE(4);
      if (data[8] !== 8 || data[9] !== 6 || data[12] !== 0) throw new Error("8 ビット RGBA・飛び越しなしの PNG だけ読める");
    } else if (type === "IDAT") idat.push(data);
    o += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * 4, out = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, row = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? out[row + x - 4] : 0, b = y ? out[row - stride + x] : 0, c = x >= 4 && y ? out[row - stride + x - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const pred = f === 1 ? a : f === 2 ? b : f === 3 ? (a + b) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? b : c) : 0;
      out[row + x] = (raw[src + x] + pred) & 255;
    }
  }
  const px = new Float64Array(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const al = out[i * 4 + 3] / 255;
    for (let k = 0; k < 3; k++) px[i * 4 + k] = (out[i * 4 + k] / 255) * al;
    px[i * 4 + 3] = al;
  }
  return { w, h, px };
}

export function encodePng(img: Img): Buffer {
  const { w, h, px } = img;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, o = y * (w * 4 + 1) + 1 + x * 4, a = px[i + 3];
      for (let k = 0; k < 3; k++) raw[o + k] = a ? Math.round(Math.min(1, px[i + k] / a) * 255) : 0;
      raw[o + 3] = Math.round(a * 255);
    }
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4), crc = Buffer.alloc(4), td = Buffer.concat([Buffer.from(type, "latin1"), data]);
    len.writeUInt32BE(data.length);
    crc.writeUInt32BE(Bun.hash.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

// 面積の平均で縮める
function shrink(src: Img, s: number): Img {
  const px = new Float64Array(s * s * 4), k = src.w / s;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const acc = [0, 0, 0, 0];
      let wsum = 0;
      for (let sy = Math.floor(y * k); sy < Math.ceil((y + 1) * k); sy++)
        for (let sx = Math.floor(x * k); sx < Math.ceil((x + 1) * k); sx++) {
          const wx = Math.min(sx + 1, (x + 1) * k) - Math.max(sx, x * k), wy = Math.min(sy + 1, (y + 1) * k) - Math.max(sy, y * k), wt = wx * wy;
          for (let c = 0; c < 4; c++) acc[c] += src.px[(sy * src.w + sx) * 4 + c] * wt;
          wsum += wt;
        }
      for (let c = 0; c < 4; c++) px[(y * s + x) * 4 + c] = acc[c] / wsum;
    }
  return { w: s, h: s, px };
}

// 線分までの距離
const seg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};
// 印の形：丸の中心を原点、半径を 1 とした座標で、内側なら true
const MARK: Record<Badge, (u: number, v: number) => boolean> = {
  running: (u, v) => Math.min(seg(u, v, -0.46, 0.02, -0.13, 0.34), seg(u, v, -0.13, 0.34, 0.47, -0.3)) < 0.15,
  paused: (u, v) => Math.abs(v) < 0.44 && ((u > -0.4 && u < -0.1) || (u > 0.1 && u < 0.4)),
  restarting: (u, v) => [-0.46, 0, 0.46].some((c) => Math.hypot(u - c, v) < 0.16),
  crashed: (u, v) => (Math.abs(u) < 0.14 && v > -0.58 && v < 0.14) || Math.hypot(u, v - 0.42) < 0.15,
};

// 大きさ s の絵に、状態の丸を重ねる。dotOnly は印なし（色だけの丸）
export function render(src: Img, s: number, badge: Badge | null, dotOnly = false): Img {
  const img = shrink(src, s);
  if (!badge) return img;
  const [r, g, b] = BADGE_COLOR[badge].map((c) => c / 255);
  const rad = s * 0.3, ring = Math.max(1, s * 0.07), cx = s - rad - ring * 0.6, cy = cx, mark = MARK[badge];
  const N = 6; // 1 画素を N×N に分けて塗る（縁をなめらかに）
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      let white = 0, color = 0; // 小さな点ごとに、白（縁・印）・色（丸）・元の絵のどれかを数える
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const fx = x + (i + 0.5) / N, fy = y + (j + 0.5) / N, d = Math.hypot(fx - cx, fy - cy);
          if (d >= rad + ring) continue;
          if (d < rad && !(!dotOnly && mark((fx - cx) / rad, (fy - cy) / rad))) color++;
          else white++;
        }
      const o = (y * s + x) * 4, p = img.px, n = N * N, rest = (n - white - color) / n;
      [r, g, b, 1].forEach((c, k) => (p[o + k] = (white + color * c) / n + p[o + k] * rest));
    }
  return img;
}

// .ico（中身は大きさごとの PNG。Vista 以降で読める）
export function toIco(pngs: { size: number; png: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let off = head.length;
  pngs.forEach(({ size, png }, i) => {
    const e = 6 + 16 * i;
    head[e] = head[e + 1] = size >= 256 ? 0 : size;
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(png.length, e + 8);
    head.writeUInt32LE(off, e + 12);
    off += png.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.png)]);
}

export const ICO_SIZES = [16, 20, 24, 32, 40, 48, 64];
