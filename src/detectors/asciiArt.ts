/** 点字・罫線・ブロック要素・幾何学模様。チャットのAAで多用される。 */
const ART_CHARS = /[\u2500-\u25ff\u2800-\u28ff]/g;
/** 文字・数字・空白・絵文字のどれでもないもの(記号類)。 */
const SYMBOL = /[^\p{L}\p{M}\p{N}\s\p{Extended_Pictographic}\u200d]/gu;

/**
 * アスキーアートらしいコメントか。
 * - AA用の文字が minChars 個以上
 * - または、記号を組み合わせた長文(記号が6割以上、5種類以上)
 */
export function detectAsciiArt(text: string, minChars: number): boolean {
  if ((text.match(ART_CHARS)?.length ?? 0) >= minChars) return true;
  const body = [...text.replace(/\s/g, '')];
  if (body.length < Math.max(30, minChars * 2)) return false;
  const symbols = text.match(SYMBOL) ?? [];
  return symbols.length / body.length >= 0.6 && new Set(symbols).size >= 5;
}
