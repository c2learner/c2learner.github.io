/* Packs the site for publishing: node tools/build.mjs → dist/
   Scripts and styles are joined, minified, named by their content (so a browser can keep them for a year) and gzipped,
   because Yandex Object Storage does not compress files itself. The sources in assets/ stay readable and run without this step. */
import { readFileSync as read, writeFileSync as write, mkdirSync, cpSync, rmSync, readdirSync, unlinkSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { transformSync } from 'esbuild';
const out = 'dist'; rmSync(out, { recursive: true, force: true }); mkdirSync(out); cpSync('assets', out + '/assets', { recursive: true });
for (const f of readdirSync(out + '/assets')) if (/\.(js|css)$/.test(f)) unlinkSync(`${out}/assets/${f}`);
let html = read('index.html', 'utf8');
const pack = (name, ext, files) => {
  const code = files.map(f => transformSync(read(f, 'utf8'), { loader: ext, minify: true, target: ext === 'js' ? 'es2022' : ['safari16', 'chrome110'], charset: 'utf8' }).code).join(ext === 'js' ? ';\n' : '\n');
  const file = `assets/${name}-${createHash('sha256').update(code).digest('hex').slice(0, 10)}.${ext}`, gz = gzipSync(code, { level: 9 });
  write(`${out}/${file}`, gz); console.log(file, code.length, '→', gz.length); return file;
};
for (const [mark, name] of [['FRONT', 'front'], ['APP', 'app']]) {
  const re = new RegExp(`/\\*${mark}\\*/(\\[[^\\]]*\\])/\\*END\\*/`), list = html.match(re)[1].match(/assets\/[\w.-]+/g);
  html = html.replace(re, `['${pack(name, 'js', list)}']`);
}
html = html.replace(/<!--CSS-->[\s\S]*?<!--\/CSS-->/, m => `<link rel="stylesheet" href="${pack('site', 'css', m.match(/assets\/[\w.-]+/g))}">`);
/* the browser starts on these before it reaches the script at the end */
const front = html.match(/assets\/front-\w+\.js/)[0];
html = html.replace('</head>', `<link rel="preload" href="${front}" as="script">\n</head>`);
write(out + '/index.html', html); for (const f of ['robots.txt', 'sitemap.xml']) cpSync(f, `${out}/${f}`);
