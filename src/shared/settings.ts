import { normalize } from '../detectors/normalize';

export interface Detectors {
  repeatPhrase: boolean; // 同じ文章の繰り返し(A-1/A-4)
  repeatWord: boolean; // 同じ単語の繰り返し(A-2)
  repeatChar: boolean; // 同じ文字・記号の連続(A-3)
  repeatDense: boolean; // 部分的な繰り返し(同じ語句を何度も並べた長文)
  emoteRepeat: boolean; // 同じスタンプの繰り返し(B-1)
  emoteVariety: boolean; // 異なるスタンプの大量投稿(B-2)
  emoteFlood: boolean; // スタンプの大量投稿(B-3)
  mixedRepeat: boolean; // 文章とスタンプの繰り返し(A-5)
  userBurst: boolean; // 同一ユーザーの連投(C)
  asciiArt: boolean; // アスキーアート
}

export interface Thresholds {
  phraseRepeat: number; // 文章がN回以上繰り返されたら検知
  wordRepeat: number; // 同一単語がN回以上
  charRun: number; // 同一文字がN個以上連続
  denseRatioPct: number; // 内容の重複がN%以上(部分的な繰り返し)
  emoteRepeat: number; // 同一スタンプがN回以上
  emoteVarietyKinds: number; // 異なるスタンプがN種類以上
  emoteMax: number; // コメント内のスタンプ総数がN個以上
  mixedRepeat: number; // 文章+スタンプの並びがN回以上繰り返し
  userBurstCount: number; // 同一ユーザーが同じ内容をN回以上投稿(N回目から非表示)
  userBurstWindowSec: number; // 連投とみなす時間窓(秒)
  aaChars: number; // AA用の文字(点字・罫線・ブロック等)がN個以上
}

/** ユーザー指定の一覧を整える(先頭の@を除き、表記ゆれの重複をまとめる)。 */
export function cleanUsers(users: unknown[]): string[] {
  return cleanNgWords(users.map((u) => (typeof u === 'string' ? u.trim().replace(/^[@＠]+/, '') : u)));
}

export interface Settings {
  detectors: Detectors;
  thresholds: Thresholds;
  /** 含むコメントを隠す語句(ユーザー登録)。 */
  ngWords: string[];
  /** コメントをすべて隠すユーザー(ログイン名または表示名)。 */
  blockedUsers: string[];
}

export const NG_WORD_MAX_LENGTH = 100;
export const NG_WORDS_MAX = 200;

/** 前後の空白・空文字・表記ゆれの重複を除き、件数と長さを上限内に収める。 */
export function cleanNgWords(words: unknown[]): string[] {
  const byKey = new Map<string, string>();
  for (const w of words) {
    if (typeof w !== 'string') continue;
    const word = w.trim().slice(0, NG_WORD_MAX_LENGTH);
    const key = normalize(word);
    if (key && !byKey.has(key)) byKey.set(key, word);
  }
  return [...byKey.values()].slice(0, NG_WORDS_MAX);
}

export const DEFAULT_SETTINGS: Settings = {
  detectors: {
    repeatPhrase: true, repeatWord: true, repeatChar: true, repeatDense: true,
    emoteRepeat: true, emoteVariety: true, emoteFlood: true, mixedRepeat: true, userBurst: true, asciiArt: true,
  },
  thresholds: {
    phraseRepeat: 3, wordRepeat: 4, charRun: 8, denseRatioPct: 50,
    emoteRepeat: 5, emoteVarietyKinds: 6, emoteMax: 10, mixedRepeat: 3,
    userBurstCount: 3, userBurstWindowSec: 30, aaChars: 15,
  },
  ngWords: [],
  blockedUsers: [],
};

/** 設定画面の入力範囲。保存値の検証(sanitize)にも使う。 */
export const THRESHOLD_RANGE: Record<keyof Thresholds, { min: number; max: number }> = {
  phraseRepeat: { min: 2, max: 10 },
  wordRepeat: { min: 2, max: 10 },
  charRun: { min: 3, max: 30 },
  denseRatioPct: { min: 30, max: 90 },
  emoteRepeat: { min: 2, max: 20 },
  emoteVarietyKinds: { min: 2, max: 30 },
  emoteMax: { min: 2, max: 50 },
  mixedRepeat: { min: 2, max: 10 },
  userBurstCount: { min: 2, max: 10 },
  userBurstWindowSec: { min: 5, max: 300 },
  aaChars: { min: 5, max: 100 },
};

/**
 * 感度プリセット(閾値のみ。個別のON/OFFは変えない)。標準は既定値。
 * 設定画面は、現在の閾値がどれかと一致すればそれを、どれとも違えば「カスタム」と表示する。
 */
export type PresetId = 'loose' | 'standard' | 'strict';
export const PRESETS: Record<PresetId, { thresholds: Thresholds }> = {
  loose: {
    thresholds: {
      phraseRepeat: 4, wordRepeat: 5, charRun: 12, denseRatioPct: 60,
      emoteRepeat: 7, emoteVarietyKinds: 8, emoteMax: 15, mixedRepeat: 4,
      userBurstCount: 4, userBurstWindowSec: 20, aaChars: 30,
    },
  },
  standard: { thresholds: DEFAULT_SETTINGS.thresholds },
  strict: {
    thresholds: {
      phraseRepeat: 2, wordRepeat: 3, charRun: 5, denseRatioPct: 40,
      emoteRepeat: 3, emoteVarietyKinds: 4, emoteMax: 6, mixedRepeat: 2,
      userBurstCount: 2, userBurstWindowSec: 60, aaChars: 8,
    },
  },
};

export function matchPreset(t: Thresholds): PresetId | null {
  for (const id of Object.keys(PRESETS) as PresetId[]) {
    const p = PRESETS[id].thresholds;
    if ((Object.keys(p) as (keyof Thresholds)[]).every((k) => p[k] === t[k])) return id;
  }
  return null;
}

export const STORAGE_KEY = 'tshSettings';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** 保存値(未知の形・古いバージョン・壊れた値)を安全なSettingsへ整える。欠けた項目は既定値。 */
export function sanitizeSettings(raw: unknown): Settings {
  const out: Settings = structuredClone(DEFAULT_SETTINGS);
  if (!isObj(raw)) return out;
  if (isObj(raw.detectors)) {
    for (const k of Object.keys(out.detectors) as (keyof Detectors)[]) {
      const v = raw.detectors[k];
      if (typeof v === 'boolean') out.detectors[k] = v;
    }
  }
  if (isObj(raw.thresholds)) {
    for (const k of Object.keys(out.thresholds) as (keyof Thresholds)[]) {
      const v = raw.thresholds[k];
      if (typeof v === 'number' && Number.isFinite(v)) {
        const { min, max } = THRESHOLD_RANGE[k];
        out.thresholds[k] = Math.min(max, Math.max(min, Math.round(v)));
      }
    }
  }
  if (Array.isArray(raw.ngWords)) out.ngWords = cleanNgWords(raw.ngWords);
  if (Array.isArray(raw.blockedUsers)) out.blockedUsers = cleanUsers(raw.blockedUsers);
  return out;
}

export async function loadSettings(): Promise<Settings> {
  const res = await chrome.storage.local.get(STORAGE_KEY);
  return sanitizeSettings(res[STORAGE_KEY]);
}

export async function saveSettings(s: Settings): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: sanitizeSettings(s) });
}

/** 初期化: 保存値を削除して既定値に戻す。 */
export async function resetSettings(): Promise<Settings> {
  await chrome.storage.local.remove(STORAGE_KEY);
  return structuredClone(DEFAULT_SETTINGS);
}
