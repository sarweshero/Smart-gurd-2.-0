// Generates PNG icons for the PWA manifest. Needs `sharp` (npm i -D sharp) – only run if you change the logo.
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const shield = (size, pad) => {
  const s = size, p = pad;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#0f5e57"/>
  <g transform="translate(${p} ${p}) scale(${(64 - 2 * p) / 64})">
    <path d="M32 8 12 16v15c0 12 8.500 21.500 20 26.500C43.500 52.500 52 43 52 31V16z" fill="#fff"/>
    <path d="M32 18v28M22 30h20" stroke="#0f5e57" stroke-width="5.500" stroke-linecap="round"/>
  </g></svg>`);
};
for (const [name, size, pad] of [["icon-192.png", 192, 0], ["icon-512.png", 512, 0], ["icon-maskable-512.png", 512, 10]]) {
  const png = await sharp(shield(size, pad)).png().toBuffer();
  writeFileSync(new URL(`../public/icons/${name}`, import.meta.url), png);
  console.log("wrote", name);
}
