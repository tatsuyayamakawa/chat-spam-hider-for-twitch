import { normalize } from './normalize';

/**
 * 空白区切りの同一単語の繰り返し(間に別の単語が挟まるケースも含む)。
 * 最頻単語がN回以上、かつ全単語の半数以上を占める場合に検知する。
 * 空白なしの連結(すごいすごいすごい)は repeatPhrase が担当する。
 */
export function detectRepeatWord(text: string, minRepeat: number): boolean {
  const words = normalize(text).split(' ').filter(Boolean);
  if (words.length < minRepeat) return false;
  const counts = new Map<string, number>();
  let best = 0;
  for (const w of words) {
    const c = (counts.get(w) ?? 0) + 1;
    counts.set(w, c);
    if (c > best) best = c;
  }
  return best >= minRepeat && best / words.length >= 0.5;
}
