import { detect } from '../detectors';
import { BlockedLog, GET_BLOCKED } from '../shared/blockedLog';
import { UserHistory } from '../shared/history';
import { DEFAULT_SETTINGS, loadSettings, sanitizeSettings, STORAGE_KEY, type Settings } from '../shared/settings';
import { watchChat } from './chatWatcher';
import { hideRow } from './hider';
import { parseMessage } from './messageParser';
import { SEL } from './selectors';

// 読み込み完了までは既定値で動き、完了後に差し替える(新着コメントにのみ適用)
let settings: Settings = DEFAULT_SETTINGS;
const history = new UserHistory();
const blocked = new BlockedLog();

loadSettings().then((s) => { settings = s; }).catch(() => { /* 既定値のまま */ });

// ポップアップでの変更を即時反映する(新着コメントから適用)。
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !(STORAGE_KEY in changes)) return;
  settings = sanitizeSettings(changes[STORAGE_KEY].newValue);
});

watchChat(
  (msgEl, row) => {
    const parsed = parseMessage(msgEl);
    if (!parsed) return;
    const reason = detect(parsed, settings, history);
    if (!reason) return;
    hideRow(row, reason);
    blocked.add(
      { user: parsed.userKey, body: parsed.body ?? parsed.text, reason, at: parsed.receivedAt },
      location.pathname,
    );
  },
  () => { // チャットの切り替え時は履歴を捨てる
    history.clear();
    blocked.clear();
  },
);

// ポップアップからの一覧の問い合わせ。全フレームに届くので、チャットがあるフレームだけが応答する。
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== GET_BLOCKED || !document.querySelector(SEL.container)) return;
  sendResponse(blocked.list(location.pathname));
});

// 時間窓を過ぎたユーザーの履歴を定期的に掃除する
setInterval(() => {
  history.sweep(Date.now(), settings.thresholds.userBurstWindowSec * 1000);
}, 30_000);
