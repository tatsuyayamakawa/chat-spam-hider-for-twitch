import type { UserHistory } from '../shared/history';
import type { Settings } from '../shared/settings';
import { detectAsciiArt } from './asciiArt';
import { isBlockedUser } from './blockedUser';
import { detectEmoteFlood, detectEmoteRepeat, detectEmoteVariety } from './emotes';
import { detectMixedRepeat } from './mixedRepeat';
import { containsNgWord } from './ngWord';
import { detectRepeatChar } from './repeatChar';
import { detectRepeatDense } from './repeatDense';
import { detectRepeatPhrase } from './repeatPhrase';
import { detectRepeatWord } from './repeatWord';
import { contentSignature } from './tokenKeys';
import type { ParsedMessage } from './types';

export type Reason =
  | 'emoteFlood' | 'emoteRepeat' | 'emoteVariety'
  | 'repeatChar' | 'repeatWord' | 'repeatPhrase' | 'repeatDense' | 'mixedRepeat'
  | 'userBurst' | 'ngWord' | 'blockedUser' | 'asciiArt';

/**
 * 有効な検知を軽い順に実行し、最初に当たった理由を返す。当たらなければnull。
 * history は連投検知用。内容に関わらず(他の理由で隠す場合も)履歴へ記録する。
 */
export function detect(msg: ParsedMessage, s: Settings, history?: UserHistory): Reason | null {
  const d = s.detectors;
  const t = s.thresholds;

  // 連投判定は履歴の記録が副作用なので、結果に関わらず先に実行する
  let burst = false;
  if (d.userBurst && history) {
    const sig = contentSignature(msg);
    if (sig) {
      burst = history.record(msg.userKey, sig, msg.receivedAt, t.userBurstWindowSec * 1000) >= t.userBurstCount;
    }
  }

  if (isBlockedUser(msg, s.blockedUsers)) return 'blockedUser';
  if (containsNgWord(msg.body ?? msg.text, s.ngWords)) return 'ngWord';

  if (msg.emoteIds.length > 0) {
    if (d.emoteFlood && detectEmoteFlood(msg, t.emoteMax)) return 'emoteFlood';
    if (d.emoteRepeat && detectEmoteRepeat(msg, t.emoteRepeat)) return 'emoteRepeat';
    if (d.emoteVariety && detectEmoteVariety(msg, t.emoteVarietyKinds)) return 'emoteVariety';
  }

  const text = msg.text;
  // AAは記号の連続も含むため、繰り返し判定より先に見る
  if (d.asciiArt && detectAsciiArt(text, t.aaChars)) return 'asciiArt';
  // 短い文は繰り返し判定の対象にしない(誤検知防止と高速化)
  if (text.length >= 4) {
    if (d.repeatChar && detectRepeatChar(text, t.charRun)) return 'repeatChar';
    if (d.repeatWord && detectRepeatWord(text, t.wordRepeat)) return 'repeatWord';
    if (d.repeatPhrase && detectRepeatPhrase(text, t.phraseRepeat)) return 'repeatPhrase';
    if (d.repeatDense && detectRepeatDense(text, t.denseRatioPct)) return 'repeatDense';
  }

  if (d.mixedRepeat && detectMixedRepeat(msg, t.mixedRepeat)) return 'mixedRepeat';
  return burst ? 'userBurst' : null;
}
