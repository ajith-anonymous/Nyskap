/* Production build: writes the finished site to dist/. Vercel runs this on every push to main.

     node tools/build.mjs [https://your-domain.com]

   - stamps css and js links with their content, so browsers can cache them for good and still see every change
   - writes the full address into the sharing tags, canonical links, sitemap.xml and robots.txt.
     On Vercel the address is the project's own domain, so nothing needs to be filled in
   - stops if a file that a page asks for is missing
   Films, client logos and stills stay on Firebase (media in js/data.js) and are not copied. */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), OUT = join(ROOT, 'dist');
const PAGES = ['index.html', 'services.html', 'cases.html', '404.html'], IMAGES = ['icon.svg', 'icon-180.png', 'share.jpg'];
const stop = m => { console.error(m); process.exit(1); };
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = (process.argv[2] || (vercel ? `https://${vercel}` : '')).replace(/\/+$/, '');
if (site && !/^https:\/\/[\w.-]+$/.test(site)) stop('The address should look like https://your-domain.com');

const read = p => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const write = (p, text) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), text); };
rmSync(OUT, { recursive: true, force: true });

const code = ['css', 'js'].flatMap(d => readdirSync(join(ROOT, d)).filter(f => /\.(css|js)$/.test(f)).sort().map(f => [`${d}/${f}`, read(`${d}/${f}`)]));
const stamp = createHash('sha256').update(code.map(c => c[1]).join('')).digest('hex').slice(0, 10);
for (const [name, text] of code) write(name, text.replace(/(from '\.\/[\w-]+\.js)'/g, `$1?v=${stamp}'`));
mkdirSync(join(OUT, 'assets/img'), { recursive: true });
for (const f of IMAGES) copyFileSync(join(ROOT, 'assets/img', f), join(OUT, 'assets/img', f));

const missing = [];
for (const page of PAGES) {
  let html = read(page);
  for (const [, ref] of html.matchAll(/(?:src|href|content)="((?:css|js|assets)\/[^"?#]+|[\w-]+\.html)[^"]*"/g)) if (!existsSync(join(ROOT, ref))) missing.push(`${page}: ${ref}`);
  html = html.replace(/((?:src|href)="(?:css|js)\/[\w-]+\.(?:css|js))"/g, `$1?v=${stamp}"`);
  if (site) {
    html = html.replaceAll('content="assets/img/share.jpg"', `content="${site}/assets/img/share.jpg"`);
    const url = `${site}/${page === 'index.html' ? '' : page}`;
    if (page !== '404.html') html = html.replace('</title>', `</title>\n  <link rel="canonical" href="${url}">\n  <meta property="og:url" content="${url}">`);
  }
  write(page, html);
}
if (missing.length) stop(`Missing files:\n  ${missing.join('\n  ')}`);

if (site) write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${PAGES.slice(0, 3).map(p => `<url><loc>${site}/${p === 'index.html' ? '' : p}</loc></url>`).join('')}</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
console.log(`Built dist/ ${site ? `for ${site}` : 'without an address: canonical links and the sitemap need one'}`);
