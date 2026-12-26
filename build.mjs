import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('./public/', import.meta.url));
const out = fileURLToPath(new URL('./dist', import.meta.url));
for (const file of ['index.html', 'style.css', 'work.js', 'projects.js', 'storm.js', 'bolt.svg', 'tiny.svg', 'cycle.js', 'cycle.css', 'prism.css', 'art.js', 'jade.css', 'reader.css',
                    'dawn.svg', 'dusk.svg', 'night.svg', 'dawn-tiny.svg', 'dusk-tiny.svg', 'night-tiny.svg',
                    'media/sky.webp', 'media/queen.webp', 'media/water.svg', 'media/proxima.svg', 'media/geo.svg', 'media/notice.svg', 'rights.html', 'kernel.html',
                    'dream/index.html', 'jinyi/index.html', 'lobster/index.html', 'notice/index.html',
                    'water.html', 'proxima.html', 'media/kernel.jpg', 'media/lobster.webp']) {
  if (!existsSync(join(src, file))) throw new Error('Missing public asset: ' + file);
}
if (existsSync(out)) {
  if (lstatSync(out).isSymbolicLink()) throw new Error('Refusing to replace a linked directory');
  rmSync(out, { recursive: true });
}
cpSync(src, out, { recursive: true });
// Serve the same public login document from the edge without fetching our own URL.
const studyPage = readFileSync(join(out, 'study/index.html'), 'utf8');
writeFileSync(new URL('./src/study-page.js', import.meta.url), 'export default ' + JSON.stringify(studyPage) + ';\n');
// The standalone lobster page has its own controls and no portfolio footer.
// Leave it uninstrumented and refresh cached assets on each content change.
const lobster = join(out, 'lobster');
const entry = join(lobster, 'index.html');
const page = readFileSync(entry, 'utf8').replace(
  /((?:href|src)=")(app\.(?:css|js))(?:\?[^"]*)?"/g,
  (_, prefix, name) => {
    const version = createHash('sha256').update(readFileSync(join(lobster, name))).digest('hex').slice(0, 12);
    return prefix + name + '?v=' + version + '"';
  }
);
// Warm the optional camera stage without opening it or asking for permissions.
const hints = ['js', 'css'].map(ext =>
  '<link rel="prefetch" href="assets/recess.' + ext + '">'
).join('');
writeFileSync(entry, page.replace('</head>', hints + '</head>'));

// Keep the original offline files intact. Only instrument the deployed copy.
for (const file of ['index.html','kernel.html','dream/index.html','jinyi/index.html']) {
  const path = join(out,file);
  const html = readFileSync(path,'utf8');
  const at = html.lastIndexOf('</body>');
  if (at < 0) throw new Error('Missing body in '+file);
  writeFileSync(path, html.slice(0,at)+'<script defer src="/wind.js"></script>'+html.slice(at));
}
console.log('Static portfolio ready in dist/');
