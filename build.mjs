import { cpSync, existsSync, lstatSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('./public/', import.meta.url));
const out = fileURLToPath(new URL('./dist', import.meta.url));
for (const file of ['index.html', 'style.css', 'work.js', 'projects.js', 'storm.js', 'bolt.svg', 'tiny.svg', 'cycle.js', 'cycle.css', 'prism.css', 'art.js', 'jade.css', 'reader.css',
                    'dawn.svg', 'dusk.svg', 'night.svg', 'dawn-tiny.svg', 'dusk-tiny.svg', 'night-tiny.svg',
                    'media/sky.webp', 'media/queen.webp', 'media/water.svg', 'media/proxima.svg', 'media/geo.svg', 'media/notice.svg', 'rights.html', 'kernel.html',
                    'dream/index.html', 'jinyi/index.html', 'notice/index.html',
                    'water.html', 'proxima.html', 'media/kernel.jpg']) {
  if (!existsSync(join(src, file))) throw new Error('Missing public asset: ' + file);
}
if (existsSync(out)) {
  if (lstatSync(out).isSymbolicLink()) throw new Error('Refusing to replace a linked directory');
  rmSync(out, { recursive: true });
}
cpSync(src, out, { recursive: true });
console.log('Static portfolio ready in dist/');
