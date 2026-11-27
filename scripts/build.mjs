// Build script: esbuild (TS/React bundle) + Tailwind CSS v4 (programmatic compile).
// Works with locally installed packages, and falls back to shared tool folders when present.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const watch = process.argv.includes('--watch');
const FALLBACKS = ['/opt/npm-tools/node_modules', '/home/claude/.npm-global/lib/node_modules'];

async function load(name) {
  try { return await import(name); } catch {}
  for (const base of FALLBACKS) {
    try {
      const req = createRequire(path.join(base, 'x.js'));
      return await import(pathToFileURL(req.resolve(name)).href);
    } catch {}
  }
  throw new Error('Cannot load ' + name);
}
async function resolveDir(name) {
  for (const base of [path.join(root, 'node_modules'), ...FALLBACKS]) {
    try { await fs.access(path.join(base, name, 'package.json')); return path.join(base, name); } catch {}
  }
  throw new Error('Cannot find package ' + name);
}

const esbuild = (await load('esbuild')).default ?? (await load('esbuild'));
const twMod = await load('tailwindcss');
const tw = typeof twMod.compile === 'function' ? twMod : twMod.default;
const twDir = await resolveDir('tailwindcss');

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

async function buildCss() {
  const src = await fs.readFile(path.join(root, 'src/styles.css'), 'utf8');
  const compiler = await tw.compile(src, {
    base: root,
    onDependency() {},
    loadStylesheet: async (id, base) => {
      let file;
      if (id === 'tailwindcss') file = path.join(twDir, 'index.css');
      else if (id.startsWith('tailwindcss/')) file = path.join(twDir, id.slice('tailwindcss/'.length) + (id.endsWith('.css') ? '' : '.css'));
      else file = path.resolve(base, id);
      return { path: file, base: path.dirname(file), content: await fs.readFile(file, 'utf8') };
    },
  });
  const files = (await walk(path.join(root, 'src'))).filter((f) => /\.(tsx?|html)$/.test(f));
  files.push(path.join(root, 'index.html'));
  const cands = new Set();
  for (const f of files) {
    const text = await fs.readFile(f, 'utf8');
    for (const m of text.matchAll(/[^\s"'`<>=]+/g)) cands.add(m[0]);
  }
  return compiler.build([...cands]);
}

async function build() {
  await fs.rm(dist, { recursive: true, force: true });
  await fs.mkdir(dist, { recursive: true });
  const nodePaths = FALLBACKS.filter((p) => true);
  await esbuild.build({
    entryPoints: [path.join(root, 'src/main.tsx')],
    bundle: true,
    minify: !watch && !process.env.NO_MINIFY,
    sourcemap: watch,
    format: 'esm',
    target: 'es2020',
    jsx: 'automatic',
    outfile: path.join(dist, 'assets/app.js'),
    nodePaths,
    define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
    logLevel: 'warning',
    legalComments: 'none',
  });
  const css = await buildCss();
  await fs.writeFile(path.join(dist, 'assets/app.css'), css);
  let html = await fs.readFile(path.join(root, 'index.html'), 'utf8');
  await fs.writeFile(path.join(dist, 'index.html'), html);
  try { await fs.cp(path.join(root, 'public'), dist, { recursive: true }); } catch {}
  const size = (await fs.stat(path.join(dist, 'assets/app.js'))).size;
  console.log(`✔ Build OK – app.js ${(size / 1024).toFixed(0)} kB`);
}

await build();
if (watch) {
  const { watch: fsWatch } = await import('node:fs');
  let t;
  fsWatch(path.join(root, 'src'), { recursive: true }, () => {
    clearTimeout(t);
    t = setTimeout(() => build().catch((e) => console.error(e)), 200);
  });
  console.log('Watching src/ …');
}
