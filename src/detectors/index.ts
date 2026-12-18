import type { Settings } from '../shared/settings';
import { detectRepeatChar } from './repeatChar';
import { detectRepeatPhrase } from './repeatPhrase';
import { detectRepeatWord } from './repeatWord';
import type { ParsedMessage } from './types';

export type Reason = 'repeatChar' | 'repeatWord' | 'repeatPhrase';

/** 有効な検知を軽い順に実行し、最初に当たった理由を返す。当たらなければnull。 */
export function detect(msg: ParsedMessage, s: Settings): Reason | null {
  if (!s.enabled) return null;
  const { text } = msg;
  // 短い文は繰り返し判定の対象にしない(誤検知防止と高速化)
  if (text.length < 4) return null;
  const d = s.detectors;
  const t = s.thresholds;
  if (d.repeatChar && detectRepeatChar(text, t.charRun)) return 'repeatChar';
  if (d.repeatWord && detectRepeatWord(text, t.wordRepeat)) return 'repeatWord';
  if (d.repeatPhrase && detectRepeatPhrase(text, t.phraseRepeat)) return 'repeatPhrase';
  return null;
}
