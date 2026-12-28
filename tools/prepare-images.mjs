// Derivados para o site: só redimensionamento, recorte e compressão. Os originais ficam em src-assets/.
// Uso (da raiz do projeto): node tools/prepare-images.mjs <pasta node_modules com @napi-rs/canvas>
import fs from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] ?? import.meta.url);
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const src = (f) => loadImage(`src-assets/${f}`);
async function webp(img, name, width) {
  const height = Math.round((width * img.height) / img.width);
  const c = createCanvas(width, height);
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(img, 0, 0, width, height);
  await fs.writeFile(`public/images/${name}-${width}.webp`, await c.encode("webp", 86));
  console.log(`${name}-${width}.webp ${width}x${height}`);
}
for (const p of ["peplyn-plus", "prepor-gp", "bevpor-ph", "porecheck-iv"]) {
  const img = await src(`${p}.png`);
  for (const w of [480, 800]) await webp(img, p, w);
}
// Foto de aplicação v2 (enviada pelo usuário): recorte de 12 px nas bordas para tirar o fundo do site.
const app = await src("aplicacao-agua-bebidas-v2.png");
const appCanvas = createCanvas(513, 405);
appCanvas.getContext("2d").drawImage(app, 12, 12, 513, 405, 0, 0, 513, 405);
await fs.writeFile("public/images/aplicacao-agua-bebidas-v2-513.webp", await appCanvas.encode("webp", 90));
await fs.copyFile("src-assets/logo-profiltro.png", "public/brand/logo-profiltro.png");
await fs.copyFile("src-assets/parker.png", "public/brand/parker.png");

// Favicon: recorte do símbolo (grade de pontos) do logo original, sem redesenho.
const logo = await src("logo-profiltro.png");
const fav = createCanvas(64, 64);
const f = fav.getContext("2d");
f.fillStyle = "#ffffff";
f.fillRect(0, 0, 64, 64);
f.drawImage(logo, 0, 8, 106, 134, 6, 0, 52, 64);
await fs.writeFile("public/favicon.png", await fav.encode("png"));

// Social cover 1200x630: logo original + headline.
const c = createCanvas(1200, 630);
const x = c.getContext("2d");
const g = x.createLinearGradient(0, 0, 1200, 630);
g.addColorStop(0, "#f7f8fc");
g.addColorStop(1, "#e3e7f6");
x.fillStyle = g;
x.fillRect(0, 0, 1200, 630);
x.fillStyle = "#ffffff";
x.beginPath();
x.roundRect(72, 72, 470, 150, 14);
x.fill();
x.drawImage(logo, 100, 90, 414, 117);
x.fillStyle = "#20294e";
x.font = "600 58px sans-serif";
["Filtro de líquidos industrial", "conforme os requisitos", "do processo."].forEach((t, i) =>
  x.fillText(t, 72, 330 + i * 70),
);
x.fillStyle = "#3f51a3";
x.font = "700 24px sans-serif";
x.fillText("CLARIFICAÇÃO · PRÉ-FILTRAÇÃO · FILTRAÇÃO FINAL · INTEGRIDADE", 72, 560);
const pk = await src("parker.png");
x.drawImage(pk, 8, 35, 384, 89, 860, 112, 270, 63);
await fs.writeFile("public/social-cover.png", await c.encode("png"));
console.log("ok");
