# Twitch Spam Hider

Twitchチャットの連投・スパムコメントを、**自分のブラウザ上だけで**非表示にするChrome拡張(Manifest V3)。
AI・外部APIは使わず、すべてブラウザ内のJavaScriptで判定します。

## 使い方
```sh
npm install
npm run build        # dist/ に出力
```
Chromeで `chrome://extensions` → デベロッパーモードをON → 「パッケージ化されていない拡張機能を読み込む」で `dist/` を選択。
設定は拡張機能の「オプション」から変更できます(変更は開いているTwitchに即時反映)。

## 検知ルール
| ルール | 例 |
|---|---|
| 同じ文章の繰り返し | こんにちは！こんにちは！こんにちは！ |
| 同じ単語の繰り返し | やばい やばい やばい やばい |
| 同じ文字・記号の連続 | ｗｗｗｗｗｗｗｗ / ！！！！！！！！ (声を伸ばす「きたああああ」は2倍の長さから) |
| 同じスタンプの繰り返し | Kappa ×5 |
| 異なるスタンプの大量投稿 | 6種類以上 |
| スタンプの大量投稿 | 10個以上 |
| 文章とスタンプの繰り返し | こんにちは Kappa こんにちは Kappa … |
| 同一ユーザーの連投 | 同じ人が30秒以内に同じ内容を3回 |

## 開発
```sh
npm run watch      # 監視ビルド
npm test           # ユニットテスト(Vitest)
npm run typecheck
```
- TwitchのDOM依存は `src/content/selectors.ts` と `messageParser.ts` に集約。変更時はここを直す(調査メモ: `docs/dom-notes.md`)。
- 判定ロジックは `src/detectors/` にDOM非依存の純粋関数として機能ごとに分離。
- コミットメッセージのプレフィックス: `feat:` / `fix:` / `refactor:` / `chore:`
