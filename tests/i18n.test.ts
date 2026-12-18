import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allMessageKeys } from '../src/popup/rules';

const load = (lang: string): Record<string, { message: string }> =>
  JSON.parse(readFileSync(`_locales/${lang}/messages.json`, 'utf8'));
const ja = load('ja');
const en = load('en');

describe('日英の文言', () => {
  it('ja と en のキーが完全に一致する', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(ja).sort());
  });
  it('空の文言がない', () => {
    for (const [k, v] of [...Object.entries(ja), ...Object.entries(en)]) expect(v.message.trim(), k).not.toBe('');
  });
  it('画面が参照するキーがすべて両言語に存在する', () => {
    for (const k of allMessageKeys()) {
      expect(ja, `ja:${k}`).toHaveProperty(k);
      expect(en, `en:${k}`).toHaveProperty(k);
    }
  });
  it('popup.html の data-i18n とマニフェストの __MSG_ が両言語に存在する', () => {
    const html = readFileSync('src/popup/popup.html', 'utf8');
    const manifest = readFileSync('manifest.json', 'utf8');
    const keys = [
      ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
      ...[...manifest.matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]),
    ];
    expect(keys.length).toBeGreaterThan(5);
    for (const k of keys) {
      expect(ja, `ja:${k}`).toHaveProperty(k);
      expect(en, `en:${k}`).toHaveProperty(k);
    }
  });
  it('使われていない文言が残っていない(未使用キー検出)', () => {
    const html = readFileSync('src/popup/popup.html', 'utf8');
    const manifest = readFileSync('manifest.json', 'utf8');
    const used = new Set([
      ...allMessageKeys(),
      ...[...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]),
      ...[...manifest.matchAll(/__MSG_(\w+)__/g)].map((m) => m[1]),
    ]);
    for (const k of Object.keys(ja)) expect(used.has(k), `未使用: ${k}`).toBe(true);
  });
});
