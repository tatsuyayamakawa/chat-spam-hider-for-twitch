import type { Settings } from '../shared/settings';
import { detectEmoteFlood, detectEmoteRepeat, detectEmoteVariety } from './emotes';
import { detectMixedRepeat } from './mixedRepeat';
import { detectRepeatChar } from './repeatChar';
import { detectRepeatPhrase } from './repeatPhrase';
import { detectRepeatWord } from './repeatWord';
import type { ParsedMessage } from './types';

export type Reason =
  | 'emoteFlood' | 'emoteRepeat' | 'emoteVariety'
  | 'repeatChar' | 'repeatWord' | 'repeatPhrase' | 'mixedRepeat';

/** 有効な検知を軽い順に実行し、最初に当たった理由を返す。当たらなければnull。 */
export function detect(msg: ParsedMessage, s: Settings): Reason | null {
  if (!s.enabled) return null;
  const d = s.detectors;
  const t = s.thresholds;

  if (msg.emoteIds.length > 0) {
    if (d.emoteFlood && detectEmoteFlood(msg, t.emoteMax)) return 'emoteFlood';
    if (d.emoteRepeat && detectEmoteRepeat(msg, t.emoteRepeat)) return 'emoteRepeat';
    if (d.emoteVariety && detectEmoteVariety(msg, t.emoteVarietyKinds)) return 'emoteVariety';
  }

  const text = msg.text;
  // 短い文は繰り返し判定の対象にしない(誤検知防止と高速化)
  if (text.length >= 4) {
    if (d.repeatChar && detectRepeatChar(text, t.charRun)) return 'repeatChar';
    if (d.repeatWord && detectRepeatWord(text, t.wordRepeat)) return 'repeatWord';
    if (d.repeatPhrase && detectRepeatPhrase(text, t.phraseRepeat)) return 'repeatPhrase';
  }

  if (d.mixedRepeat && detectMixedRepeat(msg, t.mixedRepeat)) return 'mixedRepeat';
  return null;
}
