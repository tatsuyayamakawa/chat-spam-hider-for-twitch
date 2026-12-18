import { periodicRepeat } from './periodic';
import { tokenKeys } from './tokenKeys';
import type { ParsedMessage } from './types';

/**
 * A-5: トークン列(文章とスタンプの並び)の周期的な繰り返し。
 *   こんにちは Kappa こんにちは Kappa こんにちは Kappa → [T,E]×3
 *   Kappa LUL Kappa LUL Kappa LUL → スタンプのみの並びも対象
 * スタンプを含み、単位が2トークン以上のときだけ判定する。
 */
export function detectMixedRepeat(msg: ParsedMessage, minRepeat: number): boolean {
  if (msg.emoteIds.length === 0 || msg.tokens.length < minRepeat * 2) return false;
  const keys = tokenKeys(msg);
  if (keys.length < minRepeat * 2) return false;
  const { unit, count } = periodicRepeat(keys);
  return unit >= 2 && count >= minRepeat;
}
