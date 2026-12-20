import { normalize } from './normalize';
import type { ParsedMessage } from './types';

/** 投稿者がログイン名か表示名で指定されているか(完全一致)。 */
export function isBlockedUser(msg: ParsedMessage, users: string[]): boolean {
  if (users.length === 0) return false;
  const names = [msg.userKey, msg.displayName ?? ''].map(normalize).filter(Boolean);
  return users.some((u) => names.includes(normalize(u)));
}
