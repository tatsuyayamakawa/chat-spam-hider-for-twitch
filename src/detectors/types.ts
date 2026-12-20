export type Token =
  | { kind: 'text'; value: string }
  | { kind: 'emote'; id: string; name: string };

export interface ParsedMessage {
  /** 投稿者のログイン名(小文字)。表示名ではなく data-a-user を使う */
  userKey: string;
  /** 表示名(日本語名など) */
  displayName?: string;
  tokens: Token[];
  /** 本文テキストのみ(未正規化) */
  text: string;
  /** 画面に見える本文全体(メンション・リンク・スタンプ名を含む)。NGワード判定と一覧表示に使う */
  body?: string;
  emoteIds: string[];
  receivedAt: number;
}
