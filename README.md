# Chat Spam Hider for Twitch

A Chrome extension (Manifest V3) that hides spam and repeated comments in Twitch chat — **only in your own browser**.
No AI: all detection runs locally in JavaScript. Twitch's API is used only if you choose to also block a user on your Twitch account ([Privacy Policy](PRIVACY.md)).

**Features**
- 10 detection rules, each with its own ON/OFF: repeated phrase / word / character, partial repetition, same emote repeated, many different emotes, emote flood, text + emote repetition, same-user bursts, and ASCII art.
- Your own blocked words and users, and a list of recently hidden comments in the popup (kept in memory only).
- Adjustable thresholds and sensitivity presets (loose / standard / strict), applied instantly from the toolbar popup.
- Lightweight: only newly added messages are checked, and hiding is done with CSS only (the DOM is never removed).
- English and Japanese UI (follows Chrome's display language).

**Install from source:** `npm install && npm run build`, then load the `dist/` folder via `chrome://extensions` (Developer mode → Load unpacked).

[日本語の説明は下にあります ↓](#日本語)

---

<a id="日本語"></a>

Twitchチャットの連投・スパムコメントを、**自分のブラウザ上だけで**非表示にするChrome拡張(Manifest V3)。
AIは使わず、すべてブラウザ内のJavaScriptで判定します。外部との通信は、任意の機能「Twitchでもブロック」を使う場合のTwitch APIだけです。

## 使い方
```sh
npm install
npm run build        # dist/ に出力
```
Chromeで `chrome://extensions` → デベロッパーモードをON → 「パッケージ化されていない拡張機能を読み込む」で `dist/` を選択。
ツールバーのアイコン(ピン留めがおすすめ)をクリックすると設定のポップアップが開きます。変更は自動保存され、開いているTwitchに即時反映されます。
「検知の強さ」でゆるめ/標準/強めを選ぶと、全ルールの数値がまとめて切り替わります。

## 検知ルール
| ルール | 例 |
|---|---|
| 同じ文章の繰り返し | こんにちは！こんにちは！こんにちは！ |
| 同じ単語の繰り返し | やばい やばい やばい やばい |
| 同じ文字・記号の連続 | ｗｗｗｗｗｗｗｗ / ！！！！！！！！ (声を伸ばす「きたああああ」は2倍の長さから) |
| 部分的な繰り返し | ナイスプレイ最高ナイスプレイ！ナイスプレイ最高ナイスプレイ… (同じ語句を何度も並べた長文) |
| 同じスタンプの繰り返し | Kappa ×5 |
| 異なるスタンプの大量投稿 | 6種類以上 |
| スタンプの大量投稿 | 10個以上 |
| 文章とスタンプの繰り返し | こんにちは Kappa こんにちは Kappa … |
| 同一ユーザーの連投 | 同じ人が30秒以内に同じ内容を3回 |
| AA(アスキーアート) | 点字・罫線などの絵、記号を組み合わせた長文 |

## NGワード・非表示ユーザー・非表示コメントの確認
- ポップアップの「NGワード」に登録した言葉を含むコメントを非表示にします(全角・半角、大文字・小文字は区別しません)。
- 「非表示にするユーザー」に登録したユーザー名か表示名のコメントをすべて非表示にします。
- 「非表示にしたコメント」で、開いているチャットの直近100件を確認でき、その一覧からユーザーを非表示に、コメントをNGワードに登録することもできます(メモリ上のみ。再読み込みや配信の切り替えで消えます)。

## Twitchでもブロック
「非表示にするユーザー」の「Twitchでもブロック」で、自分のTwitchアカウントのブロックに追加します。Client ID は `src/shared/twitch.ts`、Twitch開発者コンソールのリダイレクトURLには `https://<拡張機能ID>.chromiumapp.org/` を登録します。

## 言語
日本語と英語に対応しています。表示はChromeの表示言語に自動で合わせます(日本語以外は英語)。
文言は `_locales/ja/messages.json` と `_locales/en/messages.json`。キーの過不足はテスト(`tests/i18n.test.ts`)で検査されます。

## ストア登録
掲載文・権限の説明・プライバシーポリシー案・スクリーンショットは `store/` にあります(手順は `store/listing.md`)。
```sh
npm run package    # ストアにアップロードする chat-spam-hider-for-twitch-v<version>.zip を作る
```

## 開発
```sh
npm run watch      # 監視ビルド
npm test           # ユニットテスト(Vitest)
npm run typecheck
```
- TwitchのDOM依存は `src/content/selectors.ts` と `messageParser.ts` に集約。変更時はここを直す(調査メモ: `docs/dom-notes.md`)。
- 判定ロジックは `src/detectors/` にDOM非依存の純粋関数として機能ごとに分離。
- アイコンは `python3 scripts/make-icons.py` で再生成(紫と白の2色)。ストア用画像は `store/tools/make-assets.mjs`。
- コミットメッセージのプレフィックス: `feat:` / `fix:` / `refactor:` / `chore:`

## プライバシー
[PRIVACY.md](PRIVACY.md) を参照してください。
