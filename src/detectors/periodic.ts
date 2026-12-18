/**
 * 配列全体が「単位の繰り返し」でできているかを最小周期(KMP失敗関数, O(n))で求める。
 * 末尾が単位の途中で終わる場合も、count は切り捨てで数える。
 */
export function periodicRepeat<T>(a: readonly T[]): { unit: number; count: number } {
  const n = a.length;
  if (n < 2) return { unit: n, count: 1 };
  const fail = new Int32Array(n);
  for (let i = 1, k = 0; i < n; i++) {
    while (k > 0 && a[i] !== a[k]) k = fail[k - 1];
    if (a[i] === a[k]) k++;
    fail[i] = k;
  }
  const unit = n - fail[n - 1];
  return { unit, count: Math.floor(n / unit) };
}
