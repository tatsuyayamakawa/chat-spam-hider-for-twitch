import { compact } from './normalize';
import { periodicRepeat } from './periodic';
import type { ParsedMessage } from './types';

/**
 * A-5: トークン列(文章とスタンプの並び)の周期的な繰り返し。
 *   こんにちは Kappa こんにちは Kappa こんにちは Kappa → [T,E]×3
 *   Kappa LUL Kappa LUL Kappa LUL → スタンプのみの並びも対象
 * 文章は正規化して比較し、隣り合う文章片は結合する(Twitchは文章を細かく分割することがある)。
 * スタンプを含み、単位が2トークン以上のときだけ判定する。
 */
export function detectMixedRepeat(msg: ParsedMessage, minRepeat: number): boolean {
  if (msg.emoteIds.length === 0 || msg.tokens.length < minRepeat * 2) return false;
  const keys: string[] = [];
  let pending = '';
  const flush = () => {
    if (pending) keys.push('t:' + pending);
    pending = '';
  };
  for (const t of msg.tokens) {
    if (t.kind === 'text') {
      pending += compact(t.value);
    } else {
      flush();
      keys.push('e:' + t.id);
    }
  }
  flush();
  if (keys.length < minRepeat * 2) return false;
  const { unit, count } = periodicRepeat(keys);
  return unit >= 2 && count >= minRepeat;
}
