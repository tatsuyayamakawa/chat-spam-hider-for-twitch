import { compact } from './normalize';

/**
 * 同じ文字・記号の連続(ｗｗｗｗ、草草草草、！！！！)。
 * 連続長が閾値以上、かつ本文の大半を占める場合のみ検知する。
 * 「それはすごいwwwwwwwwww」のような通常文末の笑いは占有率で除外する。
 */
export const MIN_SHARE = 0.7;

/**
 * 声を伸ばす表現(きたあああああ、いけえええええ)は通常の盛り上がりなので、
 * 閾値を倍にして、極端に長いものだけを対象にする。
 * 対象: あいうえお・ぁぃぅぇぉ・アイウエオ・ァィゥェォ・ー・〜・っ/ッ・ん/ン
 */
const STRETCH = /^[あいうえおぁぃぅぇぉアイウエオァィゥェォー〜っッんン]$/;
export const STRETCH_FACTOR = 2;

export function detectRepeatChar(text: string, minRun: number): boolean {
  const chars = Array.from(compact(text)); // サロゲートペア(絵文字)を1文字として扱う
  const n = chars.length;
  if (n < minRun) return false;
  let start = 0;
  for (let i = 1; i <= n; i++) {
    if (i < n && chars[i] === chars[start]) continue;
    const len = i - start;
    const need = STRETCH.test(chars[start]) ? minRun * STRETCH_FACTOR : minRun;
    if (len >= need && len / n >= MIN_SHARE) return true;
    start = i;
  }
  return false;
}
