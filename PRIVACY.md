# Privacy Policy / プライバシーポリシー

[日本語](#日本語) | [English](#english)

## English

**Chat Spam Hider for Twitch — Privacy Policy**

### 1. Information we collect
The developer of this extension does not collect any personal information, browsing history, or chat content. Chat content is never sent anywhere. The extension contacts Twitch only if you use "Also block on Twitch" below.

### 2. Information handled on your device
- Comments shown in Twitch chat are processed temporarily inside your browser to detect spam. This data is not stored and is never sent anywhere.
- To detect the same user posting repeatedly, a short history of recent comments is kept in memory only and discarded after a short time.
- Hidden comments (user name and text) are kept in memory only, up to the latest 100, so you can review them. They are discarded when you reload the page or switch streams.
- The detection rules, numbers, blocked words and blocked usernames you choose are saved only in your browser (`chrome.storage.local`).

### 3. Sharing with third parties
Except for the feature below, this extension does not communicate with any external server.

**Also block on Twitch (optional)**
- Twitch (id.twitch.tv, api.twitch.tv) is contacted only when you press the button.
- The username to block and the access token issued by Twitch are sent to Twitch. Your password is never handled.
- The token and the usernames you blocked are stored only in your browser. "Disconnect" deletes the token.
- No information is shared with the developer or any other third party.

### 4. Contact
Please open an issue at https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch/issues

Effective date: December 19, 2026
Last updated: December 20, 2026

---

## 日本語

**Chat Spam Hider for Twitch プライバシーポリシー**

### 1. 収集する情報
当拡張機能の開発者は、ユーザーの個人情報、閲覧履歴、チャットの内容を収集しません。チャットの内容は外部に送信しません。Twitchとの通信は、下の「Twitchでもブロック」を使う場合だけ行います。

### 2. 端末内で扱う情報
- Twitchのチャットに表示されたコメントは、スパム判定のためにブラウザ内で一時的に処理されます。この情報は保存されず、外部に送信されません。
- 同一ユーザーの連投を判定するため、直近のコメントの履歴をメモリ上にのみ保持し、一定時間が経つと破棄します。
- 非表示にしたコメント(投稿者名と本文)は、一覧で確認できるよう、直近100件をメモリ上にのみ保持します。ページの再読み込みや配信の切り替えで破棄します。
- ユーザーが設定した検知ルール・数値・NGワード・非表示ユーザー名は、お使いのブラウザ内(`chrome.storage.local`)にのみ保存されます。

### 3. 第三者への提供
当拡張機能は、次の「Twitchでもブロック」を使う場合を除き、外部サーバーと通信しません。

**Twitchでもブロック(任意の機能)**
- ボタンを押した場合のみ、Twitch(id.twitch.tv、api.twitch.tv)と通信します。
- ブロック対象のユーザー名と、Twitchが発行した認証トークンをTwitchに送ります。パスワードは扱いません。
- 認証トークンと、ブロックしたユーザー名は、お使いのブラウザ内にのみ保存します。「連携を解除」でトークンを削除できます。
- これ以外の第三者や開発者には、いかなる情報も提供しません。

### 4. お問い合わせ
次のページから Issue を作成してください。
https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch/issues

制定日: 2026年12月19日
最終改定日: 2026年12月20日
