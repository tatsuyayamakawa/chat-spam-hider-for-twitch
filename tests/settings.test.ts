import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_SETTINGS, loadSettings, resetSettings, sanitizeSettings, saveSettings, STORAGE_KEY,
} from '../src/shared/settings';

describe('sanitizeSettings', () => {
  it('未保存・壊れた値は既定値', () => {
    for (const v of [undefined, null, 'x', 42, []]) expect(sanitizeSettings(v)).toEqual(DEFAULT_SETTINGS);
  });
  it('部分的な保存値は欠けた項目だけ既定値で補う', () => {
    const s = sanitizeSettings({ detectors: { repeatChar: false }, thresholds: { charRun: 12 } });
    expect(s.detectors.repeatChar).toBe(false);
    expect(s.detectors.userBurst).toBe(true);
    expect(s.thresholds.charRun).toBe(12);
    expect(s.thresholds.wordRepeat).toBe(DEFAULT_SETTINGS.thresholds.wordRepeat);
  });
  it('範囲外は範囲内に丸め、小数は整数にする', () => {
    const s = sanitizeSettings({ thresholds: { phraseRepeat: 99, wordRepeat: 0, userBurstWindowSec: 12.6 } });
    expect(s.thresholds.phraseRepeat).toBe(10);
    expect(s.thresholds.wordRepeat).toBe(2);
    expect(s.thresholds.userBurstWindowSec).toBe(13);
  });
  it('型が違う値・NaN・未知の項目(旧版のenabled等)は無視する', () => {
    const s = sanitizeSettings({ enabled: 'yes', detectors: { repeatWord: 1 }, thresholds: { charRun: '5', emoteMax: NaN } });
    expect(s).toEqual(DEFAULT_SETTINGS);
  });
});

describe('storage', () => {
  const mem: Record<string, unknown> = {};
  vi.stubGlobal('chrome', {
    storage: { local: {
      get: async (k: string) => ({ [k]: mem[k] }),
      set: async (o: Record<string, unknown>) => { Object.assign(mem, o); },
      remove: async (k: string) => { delete mem[k]; },
    } },
  });
  afterEach(() => { delete mem[STORAGE_KEY]; });

  it('保存→読み込みで同じ値が返る', async () => {
    const s = structuredClone(DEFAULT_SETTINGS);
    s.detectors.repeatWord = false; s.thresholds.charRun = 15;
    await saveSettings(s);
    expect(await loadSettings()).toEqual(s);
  });
  it('初期化で既定値に戻り、保存値も消える', async () => {
    await saveSettings({ ...DEFAULT_SETTINGS, detectors: { ...DEFAULT_SETTINGS.detectors, userBurst: false } });
    expect(await resetSettings()).toEqual(DEFAULT_SETTINGS);
    expect(mem[STORAGE_KEY]).toBeUndefined();
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
});

import { matchPreset, PRESETS, THRESHOLD_RANGE } from '../src/shared/settings';
describe('感度プリセット', () => {
  it('標準は既定値と一致し、どれとも違えばnull(カスタム)', () => {
    expect(matchPreset(DEFAULT_SETTINGS.thresholds)).toBe('standard');
    expect(matchPreset({ ...DEFAULT_SETTINGS.thresholds, charRun: 9 })).toBeNull();
  });
  it('全プリセットが入力範囲内で、互いに区別できる', () => {
    for (const [id, p] of Object.entries(PRESETS)) {
      for (const [k, v] of Object.entries(p.thresholds)) {
        const r = THRESHOLD_RANGE[k as keyof typeof THRESHOLD_RANGE];
        expect(v, `${id}.${k}`).toBeGreaterThanOrEqual(r.min);
        expect(v, `${id}.${k}`).toBeLessThanOrEqual(r.max);
      }
      expect(matchPreset(p.thresholds)).toBe(id);
    }
  });
  it('強め ≦ 標準 ≦ ゆるめ(回数系は小さいほど厳しい)', () => {
    const { loose, standard, strict } = PRESETS;
    for (const k of ['phraseRepeat', 'wordRepeat', 'charRun', 'emoteRepeat', 'emoteMax', 'mixedRepeat', 'userBurstCount'] as const) {
      expect(strict.thresholds[k]).toBeLessThanOrEqual(standard.thresholds[k]);
      expect(standard.thresholds[k]).toBeLessThanOrEqual(loose.thresholds[k]);
    }
  });
});
