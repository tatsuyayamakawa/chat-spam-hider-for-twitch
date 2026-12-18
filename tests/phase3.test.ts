import { describe, expect, it } from 'vitest';
import { detect } from '../src/detectors';
import type { ParsedMessage, Token } from '../src/detectors/types';
import { DEFAULT_SETTINGS } from '../src/shared/settings';

/** 'こんにちは' は文章、大文字始まりの語(Kappa等)はスタンプとして扱う簡易ビルダー。 */
const mk = (...parts: string[]): ParsedMessage => {
  const tokens: Token[] = parts.map((p) =>
    /^[A-Z]/.test(p) ? { kind: 'emote', id: p, name: p } : { kind: 'text', value: ` ${p} ` });
  return {
    userKey: 'u', tokens, receivedAt: 0,
    text: tokens.flatMap((t) => (t.kind === 'text' ? [t.value] : [])).join(''),
    emoteIds: tokens.flatMap((t) => (t.kind === 'emote' ? [t.id] : [])),
  };
};
const r = (...p: string[]) => detect(mk(...p), DEFAULT_SETTINGS);
// 混在検知だけを単独で確認する(文章系の検知を切る)
const onlyMixed = {
  ...DEFAULT_SETTINGS,
  detectors: { ...DEFAULT_SETTINGS.detectors, repeatPhrase: false, repeatWord: false, repeatChar: false, repeatDense: false },
};
const m = (...p: string[]) => detect(mk(...p), onlyMixed);
const rep = (n: number, ...p: string[]) => Array.from({ length: n }, () => p).flat();

describe('スタンプ系を検知する', () => {
  it('同じスタンプの繰り返し', () => expect(r(...rep(5, 'Kappa'))).toBe('emoteRepeat'));
  it('異なるスタンプの大量投稿', () =>
    expect(r('A1', 'B2', 'C3', 'D4', 'E5', 'F6')).toBe('emoteVariety'));
  it('スタンプの大量投稿', () => expect(r(...rep(10, 'Kappa'))).toBe('emoteFlood'));
  it('スタンプのみの周期', () =>
    expect(r(...rep(3, 'Kappa', 'PogChamp', 'LUL'))).toBe('mixedRepeat'));
  it('文章+スタンプの繰り返し', () =>
    expect(m(...rep(3, 'こんにちは', 'Kappa'))).toBe('mixedRepeat'));
  it('末尾が途中で終わる繰り返し', () =>
    expect(m('こんにちは', 'Kappa', 'こんにちは', 'Kappa', 'こんにちは', 'Kappa', 'こんにちは'))
      .toBe('mixedRepeat'));
  it('全角半角・大文字小文字の違いを吸収', () =>
    expect(m('ｈｅｌｌｏ', 'Kappa', 'ＨＥＬＬＯ', 'Kappa', 'hello', 'Kappa')).toBe('mixedRepeat'));
});

describe('通常のスタンプ利用は検知しない', () => {
  it.each([
    [['Kappa']],
    [['Kappa', 'Kappa']],
    [['Kappa', 'Kappa', 'Kappa']],
    [['こんにちは', 'Kappa']],
    [['面白い', 'LUL', 'まじで', 'LUL', 'それは草', 'LUL']],
    [['A1', 'B2', 'C3']],
    [['こんにちは', 'Kappa', 'こんにちは', 'Kappa']],
    [['今日の配信最高でした', 'Kappa', 'また見に来ますね', 'PogChamp']],
  ])('%j', (p) => expect(r(...p)).toBeNull());
});

it('文章系の検知でも、混在コメントは非表示になる', () => {
  expect(r(...rep(3, 'こんにちは', 'Kappa'))).not.toBeNull();
});
it('スタンプ検知を個別にOFFにできる', () => {
  const s = { ...DEFAULT_SETTINGS, detectors: { ...DEFAULT_SETTINGS.detectors, emoteRepeat: false } };
  expect(detect(mk(...rep(5, 'Kappa')), s)).toBeNull();
});
it('閾値を変更できる(文章とスタンプで別設定)', () => {
  const s = { ...DEFAULT_SETTINGS, thresholds: { ...DEFAULT_SETTINGS.thresholds, emoteRepeat: 3 } };
  expect(detect(mk('Kappa', 'Kappa', 'Kappa'), s)).toBe('emoteRepeat');
});
