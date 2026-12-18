import { build, context } from 'esbuild';
import { cpSync, mkdirSync } from 'node:fs';

const watch = process.argv.includes('--watch');
mkdirSync('dist', { recursive: true });
cpSync('manifest.json', 'dist/manifest.json');
cpSync('src/content/styles.css', 'dist/content.css');
cpSync('src/options/options.html', 'dist/options.html');
cpSync('src/options/options.css', 'dist/options.css');
cpSync('icons', 'dist/icons', { recursive: true });

const opts = {
  entryPoints: { content: 'src/content/main.ts', options: 'src/options/options.ts' },
  outdir: 'dist',
  bundle: true,
  format: 'iife',
  target: 'chrome110',
  minify: !watch,
  sourcemap: watch,
  logLevel: 'info',
};
if (watch) await (await context(opts)).watch();
else await build(opts);
