/**
 * Gera as duas camadas da foto do topo, no padrão da LP 01:
 *   - ambiente (src-assets/hero-ambiente.jpg), que a curva e a proporção da tela podem cortar;
 *   - produtos recortados (PREPOR GP, BEVPOR PH, PEPLYN PLUS e PORECHECK IV), com sombra e reflexo,
 *     que aparecem sempre inteiros.
 *
 * Uso: node tools/hero-images.mjs "<pasta node_modules com @napi-rs/canvas>"
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const modules = process.argv[2];
if (!modules) throw new Error("Informe a pasta node_modules que tem @napi-rs/canvas.");
const { loadImage, createCanvas } = createRequire(path.join(modules, "x.js"))("@napi-rs/canvas");

const src = (f) => path.join(root, "src-assets", f);
const out = (f) => path.join(root, "public", "images", f);

async function pixels(file) {
  const im = await loadImage(src(file));
  const c = createCanvas(im.width, im.height);
  const x = c.getContext("2d");
  x.drawImage(im, 0, 0);
  return { w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height) };
}

/** Fundo liso: preenche a partir das bordas e deixa transparente o que for fundo. */
function removeBackground(img, isBackground) {
  const { w, h, d } = img;
  const p = d.data;
  const bg = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i]) continue;
    const o = i * 4;
    if (!isBackground(p[o], p[o + 1], p[o + 2])) continue;
    bg[i] = 1;
    const x = i % w;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  // Tira 1 px da borda (o halo do fundo) e suaviza a seguinte.
  const edge = (i) => {
    const x = i % w;
    return (x > 0 && bg[i - 1]) || (x < w - 1 && bg[i + 1]) || bg[i - w] || bg[i + w];
  };
  const ring = new Uint8Array(w * h);
  for (let i = w; i < w * (h - 1); i++) if (!bg[i] && edge(i)) ring[i] = 1;
  for (let i = 0; i < w * h; i++) {
    if (bg[i] || ring[i]) p[i * 4 + 3] = 0;
  }
  for (let i = w; i < w * (h - 1); i++) {
    if (p[i * 4 + 3] && (ring[i - 1] || ring[i + 1] || ring[i - w] || ring[i + w]))
      p[i * 4 + 3] = 150;
  }
  return img;
}

function trimmed(img) {
  const { w, h, d } = img;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (d.data[(y * w + x) * 4 + 3] > 20) {
        x0 = Math.min(x0, x); y0 = Math.min(y0, y);
        x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      }
  const full = createCanvas(w, h);
  full.getContext("2d").putImageData(d, 0, 0);
  const c = createCanvas(x1 - x0 + 1, y1 - y0 + 1);
  c.getContext("2d").drawImage(full, -x0, -y0);
  return c;
}

const prepor = trimmed(removeBackground(await pixels("prepor-gp.png"), (r, g, b) => Math.max(r, g, b) < 48));
const porecheck = trimmed(removeBackground(await pixels("porecheck-iv.png"), (r, g, b) => Math.min(r, g, b) > 238));
const peplyn = trimmed(await pixels("peplyn-plus.png"));
const bevpor = trimmed(await pixels("bevpor-ph.png"));

/* Montagem: [imagem, x do centro, base, escala]. Ordem = de trás para a frente. */
const W = 1000;
const H = 780;
const layout = [
  [prepor, 455, 632, 0.96],
  [bevpor, 590, 648, 0.92],
  [porecheck, 790, 722, 0.8],
  [peplyn, 300, 750, 0.6],
];

const canvas = createCanvas(W, H);
const ctx = canvas.getContext("2d");
ctx.imageSmoothingQuality = "high";

for (const [im, cx, base, s] of layout) {
  const w = im.width * s;
  const h = im.height * s;
  const x = cx - w / 2;
  const y = base - h;

  // Sombra de contato no piso.
  ctx.save();
  ctx.translate(cx, base);
  ctx.scale(1, 0.16);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.62);
  g.addColorStop(0, "rgba(20, 30, 70, 0.42)");
  g.addColorStop(0.55, "rgba(20, 30, 70, 0.16)");
  g.addColorStop(1, "rgba(20, 30, 70, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Reflexo curto e esmaecido no piso brilhante.
  const reflection = createCanvas(Math.ceil(w), Math.ceil(h * 0.22));
  const r = reflection.getContext("2d");
  r.translate(0, h);
  r.scale(1, -1);
  r.drawImage(im, 0, 0, w, h);
  r.setTransform(1, 0, 0, 1, 0, 0);
  r.globalCompositeOperation = "destination-in";
  const fade = r.createLinearGradient(0, 0, 0, reflection.height);
  fade.addColorStop(0, "rgba(0,0,0,0.22)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  r.fillStyle = fade;
  r.fillRect(0, 0, reflection.width, reflection.height);
  ctx.drawImage(reflection, x, base);

  ctx.drawImage(im, x, y, w, h);
}

function resized(source, width) {
  const height = Math.round((source.height * width) / source.width);
  const c = createCanvas(width, height);
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(source, 0, 0, width, height);
  return c;
}

for (const width of [500, 1000]) {
  fs.writeFileSync(out(`hero-produtos-${width}.webp`), resized(canvas, width).toBuffer("image/webp", 88));
}

/* Ambiente: azul das tubulações puxado para o índigo da marca. */
const ambient = await loadImage(src("hero-ambiente.jpg"));
const base = createCanvas(ambient.width, ambient.height);
const bctx = base.getContext("2d");
bctx.drawImage(ambient, 0, 0);
const img = bctx.getImageData(0, 0, ambient.width, ambient.height);
const p = img.data;
for (let i = 0; i < p.length; i += 4) {
  let r = p[i] / 255, g = p[i + 1] / 255, b = p[i + 2] / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) continue;
  const d = max - min;
  let s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  if (h < 170 || h > 250) continue;
  h += 16;
  s *= 0.62;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const pp = 2 * l - q;
  const conv = (t) => {
    t = (t + 360) % 360 / 360;
    if (t < 1 / 6) return pp + (q - pp) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return pp + (q - pp) * (2 / 3 - t) * 6;
    return pp;
  };
  p[i] = conv(h + 120) * 255;
  p[i + 1] = conv(h) * 255;
  p[i + 2] = conv(h - 120) * 255;
}
bctx.putImageData(img, 0, 0);
for (const width of [960, 1600]) {
  fs.writeFileSync(out(`hero-ambiente-${width}.webp`), resized(base, width).toBuffer("image/webp", 80));
}

console.log("Camadas do topo geradas em public/images/.");
