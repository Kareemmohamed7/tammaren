import * as esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const out = 'dist';
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });

await esbuild.build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  outfile: path.join(out, 'assets', 'app.js'),
  format: 'iife',
  minify: true,
  sourcemap: false,
  jsx: 'automatic',
  loader: { '.js': 'jsx', '.jsx': 'jsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
  target: ['es2019'],
  logLevel: 'info'
});

// copy static files (index.html, config.js, fonts, img, media)
function copyDir(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name), d = path.join(dest, entry.name);
    if (entry.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyDir(s, d); }
    else fs.copyFileSync(s, d);
  }
}
copyDir('public', out);
fs.copyFileSync('index.html', path.join(out, 'index.html'));
fs.copyFileSync('config.js', path.join(out, 'config.js'));
console.log('build done →', out);
