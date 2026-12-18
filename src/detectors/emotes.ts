import type { ParsedMessage } from './types';

/** B-3: コメント内のスタンプ総数が上限以上。 */
export function detectEmoteFlood(msg: ParsedMessage, max: number): boolean {
  return msg.emoteIds.length >= max;
}

/** B-1: 同じスタンプ(ID単位)が minRepeat 回以上。 */
export function detectEmoteRepeat(msg: ParsedMessage, minRepeat: number): boolean {
  const ids = msg.emoteIds;
  if (ids.length < minRepeat) return false;
  const counts = new Map<string, number>();
  for (const id of ids) {
    const c = (counts.get(id) ?? 0) + 1;
    if (c >= minRepeat) return true;
    counts.set(id, c);
  }
  return false;
}

/** B-2: 異なる種類のスタンプが minKinds 種類以上並んでいる。 */
export function detectEmoteVariety(msg: ParsedMessage, minKinds: number): boolean {
  if (msg.emoteIds.length < minKinds) return false;
  return new Set(msg.emoteIds).size >= minKinds;
}
