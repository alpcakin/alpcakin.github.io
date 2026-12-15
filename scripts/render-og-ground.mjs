/**
 * Renders src/assets/og/ground.png — the 1200×630 backdrop of every Open
 * Graph image (src/utils/og-templates/frame.js puts the card on top of it).
 * It is a still of the site's ground: the pale-yellow page, the amber hex
 * lattice from src/scripts/hive.ts (same 22px pointy-top cells), a warm glow
 * and a few lit cells in the margins outside the card.
 *
 *   node scripts/render-og-ground.mjs
 *
 * Re-run after changing the ground colours or the lattice in hive.ts.
 */
import sharp from "sharp";

const W = 1200;
const H = 630;
const GROUND = "#f6f0dc";
const LINE = "rgb(184,142,28)";
const LINE_ALPHA = 0.3;
const CELL = "rgb(246,204,58)";
const CELL_EDGE = "rgb(190,142,18)";

const CELL_W = 22;
const SIDE = CELL_W / Math.sqrt(3);
const ROW_H = 1.5 * SIDE;

const hex = (cx, cy, s) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + s * Math.cos(a)).toFixed(2)},${(cy + s * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

const centre = (q, r) => [q * CELL_W + (r & 1 ? CELL_W / 2 : 0), r * ROW_H];

let lattice = "";
for (let r = -1; r < H / ROW_H + 2; r++)
  for (let q = -1; q < W / CELL_W + 2; q++) {
    const [cx, cy] = centre(q, r);
    lattice += `<polygon points="${hex(cx, cy, SIDE)}"/>`;
  }

/* Lit cells (q, r, strength), all outside the card (x 160–1040, y 100–530). */
const lit = [
  [2, 5, 0.9],
  [3, 6, 0.55],
  [1, 9, 0.35],
  [4, 21, 0.5],
  [49, 4, 0.45],
  [50, 15, 0.85],
  [49, 16, 0.4],
  [51, 26, 0.5],
  [27, 2, 0.35],
  [21, 30, 0.45],
];
const cells = lit
  .map(([q, r, a]) => {
    const [cx, cy] = centre(q, r);
    return `<polygon points="${hex(cx, cy, SIDE - 1.2)}" fill="${CELL}" fill-opacity="${(0.42 * a).toFixed(2)}" stroke="${CELL_EDGE}" stroke-opacity="${(0.55 * a).toFixed(2)}"/>`;
  })
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow-a" cx="0.1" cy="0.2" r="0.5">
      <stop offset="0" stop-color="#ffd648" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#ffd648" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow-b" cx="0.92" cy="0.85" r="0.45">
      <stop offset="0" stop-color="#ffd648" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#ffd648" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${GROUND}"/>
  <g fill="none" stroke="${LINE}" stroke-opacity="${LINE_ALPHA}" stroke-width="1">${lattice}</g>
  <rect width="${W}" height="${H}" fill="url(#glow-a)"/>
  <rect width="${W}" height="${H}" fill="url(#glow-b)"/>
  ${cells}
</svg>`;

await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile("src/assets/og/ground.png");
process.stdout.write("wrote src/assets/og/ground.png\n");
