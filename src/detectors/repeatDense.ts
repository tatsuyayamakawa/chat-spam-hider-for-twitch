import { compact } from './normalize';

/** 判定対象の最小長(同じ文字の連続を1文字にまとめた後の長さ)。 */
export const MIN_LEN = 16;
const N = 3; // 3文字組(日本語の語は2〜4文字が多い)

/**
 * 部分的な繰り返し: 全体が同じ単位の繰り返しでなくても、同じ語句を何度も並べた長文を検知する。
 *   ふーくん頑張れふーくん♥ふーくん頑張れふーくん♥ふーくん頑張れ… のように、順序や間の言葉が少し違うもの。
 * 3文字組のうち「すでに出てきたもの」の割合(重複率)が閾値以上なら検知する。
 * 同じ文字の連続(ああああ、ｗｗｗｗ)は repeatChar の担当なので、先に1文字にまとめて影響を除く。
 * 実チャットの計測では、通常の文は重複率12%以下、スパムは50%以上だった。
 */
export function detectRepeatDense(text: string, minRatioPct: number): boolean {
  const src = Array.from(compact(text));
  if (src.length < MIN_LEN) return false;
  const a: string[] = [];
  for (const c of src) if (a[a.length - 1] !== c) a.push(c);
  if (a.length < MIN_LEN) return false;

  const total = a.length - N + 1;
  const seen = new Set<string>();
  for (let i = 0; i < total; i++) seen.add(a[i] + a[i + 1] + a[i + 2]);
  const repeated = 1 - seen.size / total;
  return repeated * 100 >= minRatioPct;
}
