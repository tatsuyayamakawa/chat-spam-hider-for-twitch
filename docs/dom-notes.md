# Twitchチャット DOM調査メモ (2026-12-18, popout chat で確認)

- コンテナ: `[role="log"]` (class に `chat-scrollable-area__message-container`)
- コンテナ直下の子 = ラッパーdiv(クラスはハッシュ付き)。通常コメント・システム通知・ウェルカム文が混在。
  → 非表示は**このラッパー**に適用する(コメント要素だけ隠すと空白が残る)
- コメント: ラッパー内の `.chat-line__message`
  - 属性 `data-a-user` = ログイン名(数値IDはDOMに無い)、`data-a-target="chat-line-message"`
  - 表示名は `.chat-author__display-name`、日本語名の場合は ` (login)` が `.chat-author__intl-login` に付く
- 本文: `[data-a-target="chat-line-message-body"]` の直下に
  - テキスト: `span.text-fragment[data-a-target="chat-message-text"]`
  - エモート: ボタン等で包まれた `img.chat-line__message--emote`(`alt`=名前)
    - src: `https://static-cdn.jtvnw.net/emoticons/v2/<ID>/default/light/1.0#e=0`
    - ID は数字(`69`)または `emotesv2_<hash>`。`#e=` は同一コメント内の連番で、IDではない
- システム通知: `[data-test-selector="user-notice-line"]`(サブスク等)。`.chat-line__message` が無いので対象外
- バッジ img は `.chat-badge`。エモートと混同しないこと
- 未確認: 7TV/BTTV等の拡張エモートのDOM(拡張未導入環境のため)
