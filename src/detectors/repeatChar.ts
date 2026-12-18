import { compact } from './normalize';

/**
 * 同じ文字・記号の連続(ｗｗｗｗ、草草草草、！！！！)。
 * 連続長が閾値以上、かつ本文の大半を占める場合のみ検知する。
 * 「それはすごいwwwwwwwwww」のような通常文末の笑いは占有率で除外する。
 */
export const MIN_SHARE = 0.7;

export function detectRepeatChar(text: string, minRun: number): boolean {
  const chars = Array.from(compact(text)); // サロゲートペア(絵文字)を1文字として扱う
  if (chars.length < minRun) return false;
  let best = 1;
  let run = 1;
  for (let i = 1; i < chars.length; i++) {
    run = chars[i] === chars[i - 1] ? run + 1 : 1;
    if (run > best) best = run;
  }
  return best >= minRun && best / chars.length >= MIN_SHARE;
}
