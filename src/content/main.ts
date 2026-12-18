import { detect } from '../detectors';
import { UserHistory } from '../shared/history';
import { DEFAULT_SETTINGS, loadSettings, sanitizeSettings, STORAGE_KEY, type Settings } from '../shared/settings';
import { watchChat } from './chatWatcher';
import { hideRow, showAll } from './hider';
import { parseMessage } from './messageParser';

// 読み込み完了までは既定値で動き、完了後に差し替える(新着コメントにのみ適用)
let settings: Settings = DEFAULT_SETTINGS;
const history = new UserHistory();

loadSettings().then((s) => { settings = s; }).catch(() => { /* 既定値のまま */ });

// 設定画面での変更を即時反映する。全体OFFにしたときは非表示済みも元に戻す。
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !(STORAGE_KEY in changes)) return;
  settings = sanitizeSettings(changes[STORAGE_KEY].newValue);
  if (!settings.enabled) showAll();
});

watchChat(
  (msgEl, row) => {
    if (!settings.enabled) return;
    const parsed = parseMessage(msgEl);
    if (!parsed) return;
    const reason = detect(parsed, settings, history);
    if (reason) hideRow(row, reason);
  },
  () => history.clear(), // チャットの切り替え時は履歴を捨てる
);

// 時間窓を過ぎたユーザーの履歴を定期的に掃除する
setInterval(() => {
  history.sweep(Date.now(), settings.thresholds.userBurstWindowSec * 1000);
}, 30_000);
