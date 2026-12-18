export type Token =
  | { kind: 'text'; value: string }
  | { kind: 'emote'; id: string; name: string };

export interface ParsedMessage {
  /** 投稿者のログイン名(小文字)。表示名ではなく data-a-user を使う */
  userKey: string;
  tokens: Token[];
  /** 本文テキストのみ(未正規化) */
  text: string;
  emoteIds: string[];
  receivedAt: number;
}
