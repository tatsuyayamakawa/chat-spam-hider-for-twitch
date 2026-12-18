interface Entry {
  sig: string;
  at: number;
}

/**
 * ユーザーごとの直近の投稿履歴(メモリのみ)。
 * - 書き込み時にそのユーザーの期限切れエントリをその場で捨てる
 * - sweep() で古いユーザーごと捨てる(定期実行)
 * - ユーザー数に上限を設け、超えたら最も長く更新のないユーザーから捨てる
 */
export class UserHistory {
  private users = new Map<string, Entry[]>();

  constructor(private maxUsers = 5000, private maxEntriesPerUser = 20) {}

  /** 投稿を記録し、windowMs以内に同じ内容(自身を含む)が何回あったかを返す。 */
  record(userKey: string, sig: string, now: number, windowMs: number): number {
    const prev = this.users.get(userKey);
    const entries = prev ? prev.filter((e) => now - e.at <= windowMs) : [];
    entries.push({ sig, at: now });
    if (entries.length > this.maxEntriesPerUser) entries.shift();

    // Mapの並びを「更新が新しい順」に保つ(先頭が最古)
    this.users.delete(userKey);
    this.users.set(userKey, entries);
    if (this.users.size > this.maxUsers) {
      const oldest = this.users.keys().next().value;
      if (oldest !== undefined) this.users.delete(oldest);
    }

    let n = 0;
    for (const e of entries) if (e.sig === sig) n++;
    return n;
  }

  /** 最終投稿から maxAgeMs 以上経ったユーザーを削除する。 */
  sweep(now: number, maxAgeMs: number): void {
    for (const [user, entries] of this.users) {
      const last = entries[entries.length - 1];
      if (!last || now - last.at > maxAgeMs) this.users.delete(user);
      else break; // 更新順なので、新しいものに当たれば以降も新しい
    }
  }

  clear(): void {
    this.users.clear();
  }

  get size(): number {
    return this.users.size;
  }
}
