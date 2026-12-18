import { compact } from './normalize';

/**
 * 文字列全体が「単位の繰り返し」でできているかを最小周期(KMP失敗関数, O(n))で判定する。
 * 例: こんにちは！こんにちは！こんにちは！ → 単位「こんにちは！」×3
 * 単位が1文字のものは repeatChar の担当なので対象外(単位長>=2)。
 * 末尾が単位の途中で終わる場合(abcabcab)も切り捨てで回数に数える。
 */
export function periodicRepeatCount(s: string): { unit: number; count: number } {
  const a = Array.from(s);
  const n = a.length;
  if (n < 4) return { unit: n, count: 1 };
  const fail = new Int32Array(n);
  for (let i = 1, k = 0; i < n; i++) {
    while (k > 0 && a[i] !== a[k]) k = fail[k - 1];
    if (a[i] === a[k]) k++;
    fail[i] = k;
  }
  const unit = n - fail[n - 1];
  return { unit, count: Math.floor(n / unit) };
}

export function detectRepeatPhrase(text: string, minRepeat: number): boolean {
  const s = compact(text);
  const { unit, count } = periodicRepeatCount(s);
  return unit >= 2 && count >= minRepeat;
}
