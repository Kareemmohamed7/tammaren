import * as esbuild from 'esbuild';
import { cp, mkdir } from 'node:fs/promises';

await mkdir('dist-debug', { recursive: true });
await esbuild.build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  outdir: 'dist-debug/assets',
  entryNames: 'app',
  minify: false,
  sourcemap: 'inline',
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  define: { 'process.env.NODE_ENV': '"production"' },
});
console.log('debug build ok');
