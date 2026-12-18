/** 全角半角・大文字小文字・連続空白/改行を揃える。 */
export function normalize(s: string): string {
  return s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** 空白を全て除いた形(区切りの揺れを無視した比較用)。 */
export function compact(s: string): string {
  return normalize(s).replace(/ /g, '');
}
