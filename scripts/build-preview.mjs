// Turns the web export (dist/) into ONE self-contained HTML file that can be
// shared as a private preview link: scripts and the 4 fonts the app uses are
// inlined, and the page always starts at the Evidence screen.
// Usage: npx expo export --platform web && node scripts/build-preview.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1]);

function findFont(dir, name) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      const hit = findFont(p, name);
      if (hit) return hit;
    } else if (entry.name.startsWith(name + '.') && entry.name.endsWith('.ttf')) return p;
  }
  return null;
}

const FONTS = ['Kalam_400Regular', 'Kalam_700Bold', 'Inter_400Regular', 'Inter_600SemiBold'];
const fontCss = FONTS.map((f) => {
  const file = findFont(join(dist, 'assets'), f);
  if (!file) throw new Error('Font not found: ' + f);
  const b64 = readFileSync(file).toString('base64');
  return `@font-face{font-family:"${f}";src:url(data:font/ttf;base64,${b64}) format("truetype");font-display:block}`;
}).join('\n');

const js = scripts
  .map((src) => readFileSync(join(dist, src), 'utf8').replace(/<\/script/gi, '<\\/script'))
  .map((code) => `<script>${code}</script>`)
  .join('\n');

const out = `<title>Phasmo Journal</title>
<style>
html,body{height:100%;background:#1A1612}
body{overflow:hidden;color-scheme:dark}
#root{display:flex;height:100%;flex:1}
${fontCss}
</style>
<div id="root"></div>
<script>
window.__PJ_INLINE_FONTS__ = true;
try { history.replaceState(null, '', '/'); } catch (e) {}
</script>
${js}
`;

mkdirSync('preview', { recursive: true });
writeFileSync('preview/phasmo-journal.html', out);
console.log('preview/phasmo-journal.html', (out.length / 1024 / 1024).toFixed(2) + ' MB');
