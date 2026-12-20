import type { Reason } from '../detectors';

export interface BlockedMessage {
  user: string;
  body: string;
  reason: Reason;
  at: number;
}

/** ポップアップ → コンテンツスクリプトの問い合わせ種別。応答は BlockedMessage[](新しい順)。 */
export const GET_BLOCKED = 'tshGetBlocked';

/** 非表示にしたコメントの履歴(メモリのみ)。ページ(配信)が変わったら捨てる。 */
export class BlockedLog {
  private items: BlockedMessage[] = [];
  private page = '';

  constructor(private max = 100) {}

  add(item: BlockedMessage, page: string): void {
    this.sync(page);
    this.items.unshift(item);
    if (this.items.length > this.max) this.items.pop();
  }

  list(page: string): BlockedMessage[] {
    this.sync(page);
    return [...this.items];
  }

  clear(): void {
    this.items = [];
  }

  private sync(page: string): void {
    if (page !== this.page) this.clear();
    this.page = page;
  }
}
