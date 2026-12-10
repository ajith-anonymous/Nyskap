// Generates on-theme placeholder project images (SVG) into assets/img.
// Replace these with real project screenshots later.
const fs = require('fs');
const path = require('path');
const out = path.join(__dirname, '..', 'assets', 'img');
fs.mkdirSync(out, { recursive: true });

const items = [
  { file: 'work-orbitly.svg', w: 1400, h: 1050, name: 'Orbitly', line: 'Goods that orbit your day.', hue: 1706, planet: [1050, 820, 420] },
  { file: 'work-kosmo.svg', w: 1000, h: 1250, name: 'Kosmo', line: 'Book anything. Instantly.', hue: 176, planet: [180, 1050, 360] },
  { file: 'work-halcyon.svg', w: 1000, h: 1250, name: 'Halcyon', line: 'Every lead, in orbit.', hue: 192, planet: [820, 180, 300] },
  { file: 'work-meteora.svg', w: 1400, h: 1050, name: 'Meteora', line: 'Ads that land.', hue: 170, planet: [250, 160, 260] },
  { file: 'case-orbitly.svg', w: 800, h: 1000, name: 'Orbitly', line: '+142% conversion', hue: 1706, planet: [640, 860, 300] },
  { file: 'case-kosmo.svg', w: 800, h: 1000, name: 'Kosmo', line: '0 → 4,000 users', hue: 176, planet: [140, 840, 280] },
  { file: 'case-halcyon.svg', w: 800, h: 1000, name: 'Halcyon', line: '−18 hrs / week', hue: 192, planet: [660, 160, 240] },
  { file: 'case-meteora.svg', w: 800, h: 1000, name: 'Meteora', line: '4.6× ROAS', hue: 170, planet: [160, 150, 220] },
  { file: 'case-veda.svg', w: 800, h: 1000, name: 'Veda', line: '70% auto-resolved', hue: 182, planet: [600, 820, 320] },
];

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

for (const it of items) {
  const { w, h, hue } = it;
  const [px, py, pr] = it.planet;
  let stars = '';
  for (let i = 0; i < 140; i++) stars += `<circle cx="${(rnd() * w).toFixed(1)}" cy="${(rnd() * h).toFixed(1)}" r="${(rnd() * 1.6 + .3).toFixed(2)}" fill="#fff" opacity="${(rnd() * .7 + .1).toFixed(2)}"/>`;
  const bw = w * .62, bh = bw * .62, bx = (w - bw) / 2, by = (h - bh) / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <radialGradient id="bg" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="hsl(${hue} 14% 16%)"/><stop offset="1" stop-color="#060708"/></radialGradient>
  <radialGradient id="pl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="hsl(${hue} 12% 80%)"/><stop offset=".45" stop-color="hsl(${hue} 18% 36%)"/><stop offset="1" stop-color="#0a0b0c"/></radialGradient>
  <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 35% 18%)"/><stop offset="1" stop-color="hsl(${hue} 40% 8%)"/></linearGradient>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .09 0"/></filter>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="30" stdDeviation="30" flood-opacity=".55"/></filter>
</defs>
<rect width="100%" height="100%" fill="url(#bg)"/>
${stars}
<circle cx="${px}" cy="${py}" r="${pr}" fill="url(#pl)"/>
<ellipse cx="${px}" cy="${py}" rx="${pr * 1.6}" ry="${pr * .32}" fill="none" stroke="hsl(${hue} 40% 80%)" stroke-opacity=".35" stroke-width="2" transform="rotate(-18 ${px} ${py})"/>
<g filter="url(#sh)">
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14" fill="url(#scr)" stroke="rgba(255,255,255,.18)"/>
  <rect x="${bx}" y="${by}" width="${bw}" height="${bh * .085}" rx="14" fill="rgba(255,255,255,.06)"/>
  <circle cx="${bx + 22}" cy="${by + bh * .0425}" r="5" fill="rgba(255,255,255,.35)"/><circle cx="${bx + 40}" cy="${by + bh * .0425}" r="5" fill="rgba(255,255,255,.25)"/><circle cx="${bx + 58}" cy="${by + bh * .0425}" r="5" fill="rgba(255,255,255,.18)"/>
  <text x="${bx + bw * .07}" y="${by + bh * .42}" font-family="Arial Black, Helvetica, sans-serif" font-weight="900" font-size="${bw * .1}" fill="#ecece7" letter-spacing="-3">${it.name}</text>
  <text x="${bx + bw * .07}" y="${by + bh * .56}" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${bw * .036}" fill="hsl(${hue} 50% 82%)">${it.line}</text>
  <rect x="${bx + bw * .07}" y="${by + bh * .68}" width="${bw * .22}" height="${bh * .1}" rx="${bh * .05}" fill="#ecece7"/>
  <rect x="${bx + bw * .6}" y="${by + bh * .3}" width="${bw * .32}" height="${bh * .55}" rx="10" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.12)"/>
  <circle cx="${bx + bw * .76}" cy="${by + bh * .575}" r="${bh * .15}" fill="url(#pl)"/>
</g>
<rect width="100%" height="100%" filter="url(#grain)"/>
</svg>`;
  fs.writeFileSync(path.join(out, it.file), svg);
}
console.log('wrote', items.length, 'images to', out);
