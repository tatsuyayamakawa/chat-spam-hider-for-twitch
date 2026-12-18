import { describe, expect, it } from 'vitest';
import { detect } from '../src/detectors';
import type { ParsedMessage } from '../src/detectors/types';
import { DEFAULT_SETTINGS } from '../src/shared/settings';

const msg = (text: string): ParsedMessage => ({
  userKey: 'u', tokens: [{ kind: 'text', value: text }], text, emoteIds: [], receivedAt: 0,
});
const r = (t: string) => detect(msg(t), DEFAULT_SETTINGS);

describe('スパムとして検知する', () => {
  it.each([
    ['ｗｗｗｗｗｗｗｗｗｗ', 'repeatChar'],
    ['草草草草草草草草', 'repeatChar'],
    ['！！！！！！！！！！', 'repeatChar'],
    ['あああああああああああああああああああああ', 'repeatChar'], // 伸ばす音は閾値2倍(16)を超える長さ
    ['こんにちは！こんにちは！こんにちは！', 'repeatPhrase'],
    ['今日は楽しかった！ 今日は楽しかった！ 今日は楽しかった！', 'repeatPhrase'],
    ['すごいすごいすごいすごい', 'repeatPhrase'],
    ['ＡＢＣabcＡＢＣabcabc', 'repeatPhrase'],
    ['やばい やばい やばい やばい', 'repeatWord'],
    ['やばい いや やばい うそ やばい まじ やばい', 'repeatWord'],
  ])('%s', (t, reason) => expect(r(t)).toBe(reason));
});

describe('通常コメントは検知しない', () => {
  it.each([
    'こんにちは',
    'それはすごいwwwwwwwwww',
    'ちょっとちょっと',
    'wwww',
    '今日の配信めっちゃ面白かったです、また見に来ます！',
    'ありがとうございます！ありがとうございました！',
    'ははは',
    'No way, that was so cool. Great play!',
    '😂😂😂',
    'きたあああああああああああ', // 声を伸ばす盛り上がり
    'いけえええええええええええええ',
    'うおおおおおおおおおおおお',
  ])('%s', (t) => expect(r(t)).toBeNull());
});

it('全体OFFなら何も検知しない', () => {
  expect(detect(msg('ｗｗｗｗｗｗｗｗｗ'), { ...DEFAULT_SETTINGS, enabled: false })).toBeNull();
});
it('個別OFFが効く', () => {
  const s = { ...DEFAULT_SETTINGS, detectors: { ...DEFAULT_SETTINGS.detectors, repeatChar: false } };
  expect(detect(msg('ｗｗｗｗｗｗｗｗｗ'), s)).toBeNull();
});
