import { compact } from './normalize';
import type { ParsedMessage } from './types';

/**
 * トークン列を比較用のキー列に変換する。文章は正規化して隣り合う文章片を結合し、
 * スタンプはIDで表す。空の文章片(空白のみ)は捨てる。
 *   [こんにちは, Kappa, こんにちは] → ['t:こんにちは', 'e:25', 't:こんにちは']
 */
export function tokenKeys(msg: ParsedMessage): string[] {
  const keys: string[] = [];
  let pending = '';
  for (const t of msg.tokens) {
    if (t.kind === 'text') {
      pending += compact(t.value);
    } else {
      if (pending) keys.push('t:' + pending);
      pending = '';
      keys.push('e:' + t.id);
    }
  }
  if (pending) keys.push('t:' + pending);
  return keys;
}

/** コメント内容の同一性判定用の文字列(区切りに改行を使い衝突を避ける)。 */
export function contentSignature(msg: ParsedMessage): string {
  return tokenKeys(msg).join('\n');
}
