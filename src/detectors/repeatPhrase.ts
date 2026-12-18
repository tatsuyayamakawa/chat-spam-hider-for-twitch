import { compact } from './normalize';
import { periodicRepeat } from './periodic';

/**
 * 文字列全体が「単位の繰り返し」か判定する。
 * 例: こんにちは！こんにちは！こんにちは！ → 単位「こんにちは！」×3
 * 単位が1文字のものは repeatChar の担当なので対象外(単位長>=2)。
 */
export function detectRepeatPhrase(text: string, minRepeat: number): boolean {
  const chars = Array.from(compact(text));
  if (chars.length < 4) return false;
  const { unit, count } = periodicRepeat(chars);
  return unit >= 2 && count >= minRepeat;
}
