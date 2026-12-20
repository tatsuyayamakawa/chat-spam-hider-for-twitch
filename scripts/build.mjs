import { build, context } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';

const watch = process.argv.includes('--watch');
rmSync('dist', { recursive: true, force: true }); // 古い成果物(旧options等)を残さない
mkdirSync('dist', { recursive: true });
cpSync('manifest.json', 'dist/manifest.json');
cpSync('src/content/styles.css', 'dist/content.css');
cpSync('src/popup/popup.html', 'dist/popup.html');
cpSync('src/popup/popup.css', 'dist/popup.css');
cpSync('icons', 'dist/icons', { recursive: true });
cpSync('_locales', 'dist/_locales', { recursive: true });

const opts = {
  entryPoints: { content: 'src/content/main.ts', popup: 'src/popup/popup.ts', background: 'src/background/main.ts' },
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
