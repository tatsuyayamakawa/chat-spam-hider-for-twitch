import { describe, expect, it } from 'vitest';
import { detect } from '../src/detectors';
import type { ParsedMessage } from '../src/detectors/types';
import { DEFAULT_SETTINGS } from '../src/shared/settings';

const msg = (text: string): ParsedMessage => ({
  userKey: 'u', tokens: [{ kind: 'text', value: text }], text, emoteIds: [], receivedAt: 0,
});
const r = (t: string) => detect(msg(t), DEFAULT_SETTINGS);

describe('部分的な繰り返し(実チャットで見つかった取りこぼし)', () => {
  it.each([
    'ナイスプレイ最高ナイスプレイ！ナイスプレイ最高ナイスプレイ！ナイスプレイ最高！ナイスプレイ最高ナイスプレイ！ナイスプレイ最高',
    '最高ナイスプレイ配信ありがとうナイスプレイ最高配信ありがとうナイスプレイ最高ナイスプレイ配信ありがとう最高ナイスプレイ配信ありがとう',
    'ナイスプレイ最高！配信ありがとう！ナイスプレイ最高！配信ありがとう！ナイスプレイ最高！ナイスプレイ最高！配信ありがとう！',
    'Nice play! Great stream! Great stream! Nice play! Nice play! Great stream! Nice play! Great stream! Great stream!',
  ])('検知する: %s', (t) => expect(r(t)).toBe('repeatDense'));
});

describe('通常の文章は検知しない', () => {
  it.each([
    'あれはパンチくんを通してパンチくんママを叩いてるんだよ',
    'このゲーム続けるならゆゆうた行くけど良い？？？？？',
    'これと同じアビリティのボールありますよねええええ！？！？',
    '今日の配信めっちゃ面白かったです、また見に来ます！応援してます！',
    'That was an amazing play, I cannot believe you pulled that off',
    '布団ちゃんの配信面白すぎるわ!年を言い訳にして手抜き配信ばかりしてる奴は淘汰される',
  ])('%s', (t) => expect(r(t)).toBeNull());

  it('声を伸ばす表現は従来どおり(重複扱いにしない)', () => {
    expect(r('きたああああああああああああ')).toBeNull();
    expect(r('いけえええええええええええええ')).toBeNull();
  });
});

it('個別OFFと閾値の変更が効く', () => {
  const t = 'ナイスプレイ最高ナイスプレイ！ナイスプレイ最高ナイスプレイ！ナイスプレイ最高！ナイスプレイ最高ナイスプレイ！ナイスプレイ最高';
  const off = { ...DEFAULT_SETTINGS, detectors: { ...DEFAULT_SETTINGS.detectors, repeatDense: false } };
  expect(detect(msg(t), off)).toBeNull();
  const strict = { ...DEFAULT_SETTINGS, thresholds: { ...DEFAULT_SETTINGS.thresholds, denseRatioPct: 90 } };
  expect(detect(msg(t), strict)).toBeNull();
});
