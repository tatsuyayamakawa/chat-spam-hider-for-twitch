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
  it('型が違う値・NaNは無視する', () => {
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
    s.enabled = false; s.thresholds.charRun = 15;
    await saveSettings(s);
    expect(await loadSettings()).toEqual(s);
  });
  it('初期化で既定値に戻り、保存値も消える', async () => {
    await saveSettings({ ...DEFAULT_SETTINGS, enabled: false });
    expect(await resetSettings()).toEqual(DEFAULT_SETTINGS);
    expect(mem[STORAGE_KEY]).toBeUndefined();
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
});
