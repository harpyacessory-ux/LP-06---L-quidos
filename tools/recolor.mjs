// Remapeia os tons azuis herdados do template para a família de cor do logo Profiltro (#5466b0).
// Uso: node tools/recolor.mjs arquivo1 arquivo2 ...
import fs from "node:fs";
const SHIFT = 22; // 205° (template) -> ~227° (Profiltro)
const SAT = 0.7;
const toHsl = (r, g, b) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0; const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
};
const toHex = (h, s, l) => {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return "#" + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
};
for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, "utf8");
  const out = src.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![\w-])/g, (m, hex) => {
    if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const [h, s, l] = toHsl(r, g, b);
    if (s < 0.1 || h < 165 || h > 250) return m;
    return toHex((h + SHIFT) % 360, s * (s > 0.5 ? SAT : 0.85), l);
  });
  fs.writeFileSync(file, out);
}
