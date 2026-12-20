/**
 * TwitchのDOM依存はここに集約する。変更時はこのファイルと messageParser.ts のみ直す。
 * クラス名はstyled-components由来のハッシュ付きなので使わず、安定した属性を優先する。
 * 調査結果: docs/dom-notes.md
 */
export const SEL = {
  container: '[role="log"]',
  message: '.chat-line__message',
  messageBody: '[data-a-target="chat-line-message-body"]',
  textFragment: '[data-a-target="chat-message-text"]',
  emoteImg: 'img.chat-line__message--emote',
  userAttr: 'data-a-user',
  displayName: '.chat-author__display-name',
} as const;
