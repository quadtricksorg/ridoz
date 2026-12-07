/**
 * "Every body" hero — recolours the four campaign artworks from the original pink wall
 * to the site's blush background (--background #f8ebe7), keeping products, vases,
 * plants and the headline untouched, and writes the responsive WebPs.
 *
 *   node scratch/recolor-every-body-hero.mjs <dir with the ORIGINAL pink every-body-*.webp>
 *
 * The original pink files are the ones in git history before this change
 * (git show <commit>:src/assets/hero/every-body-women-wide-1672.webp > …).
 *
 * How it works:
 * 1. Region-grow the wall family (wall, floor, window light, leaf shadows, silhouettes,
 *    contact shadows) from seeds, crossing only smooth colour changes and only through
 *    pixels that pass a colour gate (hue/chroma/lightness of the pink wall).
 * 2. Add enclosed wall pockets (between straps etc.) and clean up specks.
 * 3. Per-image boxes: protect objects coloured close to the wall (vases, the tall pink bra),
 *    or recolour a wall-coloured object entirely ("force": the men's pink vase).
 * 4. Remap in Lab: lightness compressed toward the blush (shadow structure kept), chroma
 *    scaled to the blush's warm neutral; edge pixels get only their wall share shifted.
 */
import sharp from "sharp";

const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const Xn = 0.95047, Zn = 1.08883;
const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
const fi = (t) => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
function rgb2lab(r, g, b) {
  const R = toLin(r / 255), G = toLin(g / 255), B = toLin(b / 255);
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / Xn, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / Zn;
  const fx = f(X), fy = f(Y), fz = f(Z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function lab2rgb(L, a, b) {
  const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
  const X = fi(fx) * Xn, Y = fi(fy), Z = fi(fz) * Zn;
  const R = 3.2406 * X - 1.5372 * Y - 0.4986 * Z, G = -0.9689 * X + 1.8758 * Y + 0.0415 * Z, B = 0.0557 * X - 0.204 * Y + 1.057 * Z;
  const c = (v) => Math.max(0, Math.min(255, Math.round(toSrgb(Math.max(0, Math.min(1, v))) * 255)));
  return [c(R), c(G), c(B)];
}

/** Boxes per image: [x0, y0, x1, y1, mode?] — mode: protect (default) | "force" | "hue". */
const JOBS = [
  { name: "women-wide", src: "every-body-women-wide-1672.webp", kind: "wide", widths: [1672, 1120], size: [1672, 941],
    boxes: [[84, 622, 168, 826], [120, 778, 193, 846], [1530, 612, 1615, 824]] },
  { name: "men-wide", src: "every-body-men-wide-1672.webp", kind: "wide", widths: [1672, 1120], size: [1672, 941],
    boxes: [[192, 676, 264, 854], [216, 804, 284, 868], [1376, 655, 1475, 862, "force"]] },
  { name: "women-tall", src: "every-body-women-tall-941.webp", kind: "tall", widths: [941, 640], size: [941, 1672],
    boxes: [[0, 1206, 58, 1370], [16, 1332, 76, 1388], [894, 1166, 940, 1368], [50, 1212, 204, 1378, "hue"]] },
  { name: "men-tall", src: "every-body-men-tall-941.webp", kind: "tall", widths: [941, 640], size: [941, 1672],
    boxes: [[0, 1206, 60, 1374], [14, 1334, 78, 1392], [891, 1166, 940, 1374, "force"]] },
];

async function recolour(inp, kind, BOXES) {
  const { data, info } = await sharp(inp).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;

  // Lab planes
  const L = new Float32Array(N), A = new Float32Array(N), B = new Float32Array(N);
  for (let i = 0; i < N; i++) { const [l, a, b] = rgb2lab(data[3 * i], data[3 * i + 1], data[3 * i + 2]); L[i] = l; A[i] = a; B[i] = b; }

  // Blurred copies (two 3×3 box passes) for edge decisions — ignores compression noise.
  const blur = (src) => { let s = src; for (let pass = 0; pass < 2; pass++) { const d = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let t = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue;
        for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue; t += s[yy * W + xx]; n++; } }
      d[y * W + x] = t / n; } s = d; } return s; };
  const bL = blur(L), bA = blur(A), bB = blur(B);

  // Colour gate: the pink wall family (wall h≈16–36°, C≈9–31, L≈55–95) plus near-white light.
  const productTop = kind === "wide" ? 0.64 : 0.72;
  const bandY = Math.round(H * productTop);
  const gate = (i) => {
    const l = bL[i], a = bA[i], b = bB[i], c = Math.hypot(a, b);
    const h = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360;
    // dark contact shadows on the floor, under/beside the products
    if (l < 46) return i >= bandY * W && l >= 34 && h >= 18 && h <= 40 && c >= 18 && c <= 36;
    if (c < 4) return l > 86;
    if (h >= 8 && h <= 48 && c <= 39) return true;
    // sunlit wall: lighter, slightly cooler pink — above the products, and (wide art) at the far
    // right edge beside them, where the leaf-shadow light reaches down past the product line
    const sunlitZone = i < bandY * W || (kind === "wide" && i % W > W * 0.93);
    return sunlitZone && l > 80 && c <= 30 && (h >= 340 || h < 8);
  };
  const G = new Uint8Array(N); for (let i = 0; i < N; i++) G[i] = gate(i) ? 1 : 0;
  const G0 = G.slice(); // gate before boxes (used for edge decontamination)
  const inBox = new Uint8Array(N);
  for (const [x0, y0, x1, y1] of BOXES) for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { inBox[y * W + x] = 1; G[y * W + x] = 0; }

  // Seeds: top band, bottom band, and silhouette-coloured pixels above the product row.
  const M = new Uint8Array(N); const q = new Int32Array(N); let qh = 0, qt = 0;
  const seed = (i) => { if (G[i] && !M[i]) { M[i] = 1; q[qt++] = i; } };
  const SIL = [58, 25, 15];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (y < H * 0.06 || y > H * 0.985) seed(i);
    else if (y < H * productTop && Math.hypot(bL[i] - SIL[0], bA[i] - SIL[1], bB[i] - SIL[2]) < 7) seed(i);
  }
  // Region growing across smooth changes only.
  const T = 4.2;
  while (qh < qt) {
    const i = q[qh++], x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const j = yy * W + xx; if (M[j] || !G[j]) continue;
      const tj = kind === "tall" && j >= bandY * W ? 3.0 : T;
      if (Math.hypot(bL[j] - bL[i], bA[j] - bA[i], bB[j] - bB[i]) < tj) { M[j] = 1; q[qt++] = j; }
    }
  }

  // Enclosed pockets: gate-passing components not reached, matching the nearby wall.
  const comp = new Int32Array(N).fill(-1); let pockets = 0, added = 0;
  for (let s = 0; s < N; s++) {
    if (!G[s] || M[s] || comp[s] >= 0) continue;
    const px = []; comp[s] = s; px.push(s); let k = 0, sl = 0, sa = 0, sb = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
    while (k < px.length) { const i = px[k++], x = i % W, y = (i / W) | 0; sl += L[i]; sa += A[i]; sb += B[i];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const j = yy * W + xx; if (G[j] && !M[j] && comp[j] < 0) { comp[j] = s; px.push(j); } } }
    const n = px.length; if (n < 6 || n > N * 0.01 || px.some((i) => inBox[i])) continue;
    const m = [sl / n, sa / n, sb / n];
    // mean wall colour around the component
    let wl = 0, wa = 0, wb = 0, wn = 0; const pad = 18;
    for (let y = Math.max(0, y0 - pad); y <= Math.min(H - 1, y1 + pad); y += 2) for (let x = Math.max(0, x0 - pad); x <= Math.min(W - 1, x1 + pad); x += 2) {
      const i = y * W + x; if (M[i]) { wl += L[i]; wa += A[i]; wb += B[i]; wn++; } }
    if (wn < 10) continue;
    const above = y1 < bandY;
    const dE = Math.hypot(m[0] - wl / wn, m[1] - wa / wn, m[2] - wb / wn);
    const dWall = Math.min(Math.hypot(m[0] - 79, m[1] - 26, m[2] - 10), Math.hypot(m[0] - 88, m[1] - 15, m[2] - 4.5));
    const mh = (Math.atan2(m[2], m[1]) * 180 / Math.PI + 360) % 360, mc = Math.hypot(m[1], m[2]);
    const shadowLike = m[0] < 72 && mh >= 15 && mh <= 42 && mc >= 12 && mc <= 36 && n < 4000;
    if (above ? dE < 14 || dWall < 14 : (dE < 4.5 && n < 3000) || shadowLike) { for (const i of px) M[i] = 1; added += n; pockets++; }
  }

  // Fill speckles: unreached pixels whose 7×7 neighbourhood is ≥ 80% wall and that pass the gate.
  const M2 = M.slice();
  for (let y = 3; y < Math.min(H - 3, bandY); y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; if (M[i] || !G[i]) continue;
    let c = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) c += M[i + dy * W + dx]; if (c >= 39) M2[i] = 1; }

  // Inside boxes: only pixels matching the floor just outside the box (same row) are wall.
  for (const [x0, y0, x1, y1, mode] of BOXES) for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) {
    if (mode === "hue") {
      // object a cooler pink than the wall (bra ≈ 0–12°, wall ≈ 16–28°): split by hue
      for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { const i = y * W + x;
        const h = (Math.atan2(bB[i], bA[i]) * 180 / Math.PI + 360) % 360;
        M2[i] = G0[i] && h >= 14 && h <= 60 ? 1 : 0; }
      continue;
    }
    if (mode === "force") {
      // the whole object is wall-coloured: take every warm pink/peach pixel (not leaves or other products)
      for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { const i = y * W + x;
        const h = (Math.atan2(bB[i], bA[i]) * 180 / Math.PI + 360) % 360, c = Math.hypot(bA[i], bB[i]);
        if (M2[i] || (bL[i] > 25 && c > 6 && (h >= 345 || h <= 50))) M2[i] = 1; }
      continue;
    }
    let rl = 0, ra = 0, rb = 0, rn = 0;
    for (const xs of [[x0 - 14, x0 - 3], [x1 + 3, x1 + 14]]) for (let x = Math.max(0, xs[0]); x <= Math.min(W - 1, xs[1]); x++) {
      const i = y * W + x; if (M2[i] && !inBox[i]) { rl += bL[i]; ra += bA[i]; rb += bB[i]; rn++; } }
    if (rn < 3) {
      for (let yy = Math.max(0, y0 - 10); yy < y0 - 2; yy++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
        const i = yy * W + x; if (M2[i]) { rl += bL[i]; ra += bA[i]; rb += bB[i]; rn++; } }
      if (rn < 3) continue;
    }
    rl /= rn; ra /= rn; rb /= rn;
    for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) { const i = y * W + x;
      M2[i] = Math.hypot(bL[i] - rl, bA[i] - ra, bB[i] - rb) < 3.5 ? 1 : 0; }
  }

  { const M3 = M2.slice();
    for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (M2[i] || !G0[i]) continue;
      let c = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) c += M2[i + dy * W + dx]; if (c >= 17) M3[i] = 1; }
    M2.set(M3); }

  // Remap of the wall family toward the blush background (L 93.9, a 3.7, b 3.5).
  const LREF = 79, LT = 93.6;
  const remap = (l, a, b) => {
    const nl = l < LREF ? LT + (l - LREF) * 0.7 : Math.min(99, LT + (l - LREF) * 0.32);
    const sh = Math.max(0, Math.min(1, (LREF - l) / 25)); // 0 = wall, 1 = deep shadow (silhouettes)
    return [nl, a * (0.15 + 0.09 * sh) + 0.5, b * (0.32 + 0.14 * sh) + 0.4];
  };
  const OL = new Float32Array(N), OA = new Float32Array(N), OB = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (M2[i]) { const [l, a, b] = remap(L[i], A[i], B[i]); OL[i] = l; OA[i] = a; OB[i] = b; }
    else { OL[i] = L[i]; OA[i] = A[i]; OB[i] = B[i]; }
  }
  // Edge decontamination: pixels just outside the mask carry part wall colour (anti-aliasing,
  // contact shadows). Estimate that wall colour from wall neighbours and shift only the wall
  // share: out = pixel + w · (remap(wall) − wall), w falling off as the pixel differs from the wall.
  const R = 4;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (M2[i] || !G0[i]) continue;
    let wl = 0, wa = 0, wb = 0, wn = 0;
    for (let dy = -R; dy <= R; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue;
      for (let dx = -R; dx <= R; dx++) { const xx = x + dx; if (xx < 0 || xx >= W) continue;
        const j = yy * W + xx; if (M2[j]) { wl += L[j]; wa += A[j]; wb += B[j]; wn++; } } }
    if (!wn) continue;
    wl /= wn; wa /= wn; wb /= wn;
    const w = Math.max(0, Math.min(1, 1 - Math.hypot(L[i] - wl, A[i] - wa, B[i] - wb) / 22));
    if (w <= 0) continue;
    const [ml, ma, mb] = remap(wl, wa, wb);
    OL[i] = L[i] + w * (ml - wl); OA[i] = A[i] + w * (ma - wa); OB[i] = B[i] + w * (mb - wb);
  }
  const res = Buffer.alloc(N * 3);
  for (let i = 0; i < N; i++) { const [r, g, b] = lab2rgb(OL[i], OA[i], OB[i]); res[3 * i] = r; res[3 * i + 1] = g; res[3 * i + 2] = b; }
  const Wt = Float32Array.from(M2);

  return { res, W, H };
}

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scratch/recolor-every-body-hero.mjs <dir with original pink webps>");
for (const job of JOBS) {
  const { res, W, H } = await recolour(`${dir}/${job.src}`, job.kind, job.boxes);
  for (const width of job.widths) {
    const info = await sharp(res, { raw: { width: W, height: H, channels: 3 } })
      .resize(width, Math.round((width * job.size[1]) / job.size[0]), { fit: "fill", kernel: "lanczos3" })
      .webp({ quality: width > 1000 ? 76 : 74, effort: 6, smartSubsample: true })
      .toFile(`src/assets/hero/every-body-${job.name}-${width}.webp`);
    console.log(job.name, width, `${(info.size / 1024).toFixed(0)} KB`);
  }
}
