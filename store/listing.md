# Chromeウェブストア 掲載内容

デベロッパーダッシュボードの各欄に貼り付けるための内容です。日本語・英語の2言語で登録できます。

## 基本情報

| 項目 | 内容 |
|---|---|
| 名前 | Chat Spam Hider for Twitch(45文字以内。拡張機能内の `appName` と同じ) |
| カテゴリ | ソーシャルとコミュニケーション (Social & Communication) |
| 言語 | 日本語 / English(既定言語は English、日本語を追加) |
| 対応サイト | `https://www.twitch.tv/*`(通常の配信ページとポップアウトチャット) |

## 概要(最大132文字) — 拡張機能の `description` と同じ文言

**日本語**
> Twitchチャットの連投・スパムコメントを自分のブラウザ上だけで非表示にします。

**English**
> Hides spam and repeated Twitch chat comments, in your own browser only.

## 詳細な説明

### 日本語

```
Twitchのチャット欄に流れるスパムや連投コメントを自動で見つけて、あなたの画面の上だけで非表示にするChrome拡張機能です。

■ こんなコメントを隠します
・同じ文章の繰り返し(こんにちは！こんにちは！こんにちは！)
・同じ単語の繰り返し(やばい やばい やばい やばい)
・同じ文字・記号の連続(ｗｗｗｗｗｗｗｗ、！！！！！！！！)
・部分的な繰り返し(同じ語句を何度も並べた長いコメント)
・同じスタンプの繰り返し
・異なるスタンプの大量投稿
・スタンプの大量投稿
・文章とスタンプの繰り返し(こんにちは [スタンプ] こんにちは [スタンプ] …)
・同一ユーザーの連投(同じ人が短時間に同じコメントを繰り返す)
・登録したNGワードを含むコメント
・指定したユーザーのコメント
・AA(アスキーアート)

■ 特長
・あなたの画面で隠すだけ。Twitchのチャット自体は変更せず、配信者や他の視聴者には影響しません。
・感度を「ゆるめ / 標準 / 強め」からワンタッチで選べます。ルールごとのON/OFFや、繰り返し回数・時間などの細かい調整もできます。
・非表示にしたコメントは、ツールバーのポップアップで確認できます。一覧から、そのユーザーやコメントをワンタッチで非表示に登録することもできます。
・設定は自動で保存され、開いているチャットにすぐ反映されます。
・すべてブラウザ内で完結します。コメントや設定を外部のサーバーに送信しません。
・軽量です。コメントが大量に流れる配信でも快適に動作するよう、新しく届いたコメントだけを判定します。
・日本語と英語に対応(Chromeの表示言語に合わせて切り替わります)。

■ 使い方
1. この拡張機能をインストールします。
2. Twitchのチャット(配信ページまたはポップアウトチャット)を開くと、自動で動作します。
3. ツールバーの拡張機能アイコン(ピン留めがおすすめです)をクリックすると、設定を変更できます。

■ ご注意
・判定は文字やスタンプの並びのパターンに基づきます。通常のコメントが隠れてしまう場合は、感度を「ゆるめ」にするか、該当するルールをOFFにしてください。
・Twitch側の画面構成が変わると、一時的に動作しなくなる場合があります。
・この拡張機能は個人が開発した非公式のもので、Twitch Interactive, Inc. とは関係がありません。Twitch は Twitch Interactive, Inc. の商標です。
```

### English

```
Automatically finds spam and repeated comments in Twitch chat and hides them on your own screen only.

WHAT IT HIDES
- Repeated phrases (Hello! Hello! Hello!)
- Repeated words (wow wow wow wow)
- Repeated characters or symbols (wwwwwwww, !!!!!!!!)
- Partial repetition (long comments that pile up the same phrases)
- The same emote many times
- Many different emotes in one comment
- Emote floods
- Repeated text + emote patterns (Hello [emote] Hello [emote] ...)
- The same user posting the same comment repeatedly in a short time
- Comments containing words you register
- Comments from users you choose
- ASCII art

FEATURES
- Hides comments on your screen only. The Twitch chat itself is not changed, and the streamer and other viewers are unaffected.
- Pick a sensitivity (Loose / Standard / Strict) in one click, or turn each rule on or off and fine-tune repeat counts and time windows.
- Review what was hidden in the toolbar popup, and block a user or a comment right from the list.
- Settings save automatically and apply to the open chat right away.
- Everything runs inside your browser. No comments or settings are sent to any server.
- Lightweight: only newly arriving comments are checked, so it stays smooth in very busy chats.
- Available in Japanese and English (follows your Chrome display language).

HOW TO USE
1. Install the extension.
2. Open Twitch chat (a stream page or the pop-out chat). It starts working automatically.
3. Click the extension icon in the toolbar (pinning it is recommended) to change settings.

NOTES
- Detection is based on patterns in text and emotes. If normal comments get hidden, set the sensitivity to Loose or turn off the rule responsible.
- If Twitch changes its page layout, the extension may stop working until it is updated.
- This is an unofficial extension made by an individual and is not affiliated with Twitch Interactive, Inc. Twitch is a trademark of Twitch Interactive, Inc.
```

## 単一用途の説明(Single purpose)

**日本語**: Twitchのチャット欄に流れるスパム・連投コメントを検知し、ユーザー自身の画面上で非表示にする。

**English**: Detects spam and repeated comments in Twitch chat and hides them on the user's own screen.

## 権限の使用理由(Permission justification)

| 権限 | 理由(英語で入力) |
|---|---|
| `storage` | Saves the user's detection settings (which rules are on, sensitivity, numeric thresholds, blocked words and blocked usernames) locally in the browser (`chrome.storage.local`) so they persist across page reloads. |
| ホスト権限 `https://www.twitch.tv/*` | The content script runs only on twitch.tv to read newly arriving chat comments and hide the ones detected as spam by adding a CSS class on the user's own screen. It is not used on any other site. |
| リモートコード | 使用しません(`Remote code`: No)。すべてのコードは拡張機能に同梱されています。 |

## データ使用に関する開示(Privacy practices)

- 収集するユーザーデータ: **なし**(すべての項目で「収集しない」)。
  - コメントの内容や投稿者名は、画面上での判定のためにメモリ上でのみ扱い、保存も送信もしません。連投判定用の履歴もメモリ上だけで、数十秒〜で破棄されます。非表示にしたコメントの一覧(直近100件)もメモリ上だけで、ページの再読み込みや配信の切り替えで破棄されます。
  - 保存するのは検知設定・NGワード・非表示ユーザー名のみで、ブラウザ内(`chrome.storage.local`)に置きます。
- 次の3つの認証には、すべてチェックを入れられます(ユーザーデータを収集しないため)。
  - 承認されたユースケース以外でユーザーデータを販売・転送しない
  - 拡張機能の単一用途と無関係な目的でユーザーデータを使用・転送しない
  - 信用度の判断や融資目的でユーザーデータを使用・転送しない
- プライバシーポリシーのURL: `https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch/blob/main/PRIVACY.md` を入力します(下の文面と同じ内容です)。

### プライバシーポリシー(文面例)

**日本語**
```
Chat Spam Hider for Twitch プライバシーポリシー

1. 収集する情報
当拡張機能は、ユーザーの個人情報、閲覧履歴、チャットの内容を収集・保存・送信しません。

2. 端末内で扱う情報
・Twitchのチャットに表示されたコメントは、スパム判定のためにブラウザ内で一時的に処理されます。この情報は保存されず、外部に送信されません。
・同一ユーザーの連投を判定するため、直近のコメントの履歴をメモリ上にのみ保持し、一定時間が経つと破棄します。
・非表示にしたコメント(投稿者名と本文)は、一覧で確認できるよう、直近100件をメモリ上にのみ保持します。ページの再読み込みや配信の切り替えで破棄します。
・ユーザーが設定した検知ルール・数値・NGワード・非表示ユーザー名は、お使いのブラウザ内(chrome.storage.local)にのみ保存されます。

3. 第三者への提供
当拡張機能は、外部サーバーと通信せず、いかなる情報も第三者に提供しません。

4. お問い合わせ
次のページから Issue を作成してください。
https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch/issues

制定日: 2026年12月19日
最終改定日: 2026年12月20日
```

**English**
```
Chat Spam Hider for Twitch Privacy Policy

1. Information we collect
This extension does not collect, store, or transmit any personal information, browsing history, or chat content.

2. Information handled on your device
- Comments shown in Twitch chat are processed temporarily inside your browser to detect spam. This data is not stored and is never sent anywhere.
- To detect the same user posting repeatedly, a short history of recent comments is kept in memory only and discarded after a short time.
- Hidden comments (user name and text) are kept in memory only, up to the latest 100, so you can review them. They are discarded when you reload the page or switch streams.
- The detection rules, numbers, blocked words and blocked usernames you choose are saved only in your browser (chrome.storage.local).

3. Sharing with third parties
This extension does not communicate with any external server and does not share any information with third parties.

4. Contact
Please open an issue at https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch/issues

Effective date: December 19, 2026
Last updated: December 20, 2026
```

## 画像素材

| 用途 | ファイル | サイズ |
|---|---|---|
| ストアアイコン | `icons/icon128.png` | 128×128 |
| スクリーンショット(日本語) | `store/screenshots/ja/01〜05-*.jpg` | 1280×800 |
| スクリーンショット(英語) | `store/screenshots/en/01〜05-*.jpg` | 1280×800 |
| 小プロモタイル | `store/promo/small-tile-{ja,en}.jpg` | 440×280 |
| マーキープロモタイル(任意) | `store/promo/marquee-{ja,en}.jpg` | 1400×560 |

スクリーンショットの順番は 01 → 05 の順に並べてください(1枚目が一覧で最初に目に入ります)。

- 「消えた後」のチャットは、実際の拡張機能のスクリプトを架空のチャット欄に動かして撮影しています。ユーザー名とコメントはすべて架空で、Twitchのロゴやエモート画像は使っていません。
- 3枚目と5枚目のポップアップは、実際の拡張機能の画面です。
- 作り直すとき: `npm run build` のあと `node store/tools/make-assets.mjs`(Playwrightが必要。スクリプト冒頭のコメント参照)。

## 登録の手順

1. [Chromeウェブストア デベロッパーダッシュボード](https://chrome.google.com/webstore/devconsole) でデベロッパー登録(初回のみ、登録料 5 USD)。
2. `npm run package` で作った `chat-spam-hider-for-twitch-v<バージョン>.zip` をアップロード。
3. 上の内容を「ストアの掲載情報」「プライバシー」の各タブに入力し、画像を登録。
4. 審査に提出。審査には数日かかることがあります。公開後の更新は、バージョン番号を上げた zip を同じ手順でアップロードします。

## 提出前に確認してほしいこと

- **名前**: 「Chat Spam Hider for Twitch」を使います。Twitchの名前は「〜 for Twitch」の形で、対象サービスを示す目的にとどめています。説明文にも、非公式でTwitch社とは無関係であることを明記しています。
- **ホームページURL**: `https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch`
- **サポートサイト**: `https://github.com/tatsuyayamakawa/chat-spam-hider-for-twitch/issues`
