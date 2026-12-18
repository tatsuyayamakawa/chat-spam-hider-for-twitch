import { detect } from '../detectors';
import { UserHistory } from '../shared/history';
import { DEFAULT_SETTINGS } from '../shared/settings';
import { watchChat } from './chatWatcher';
import { hideRow } from './hider';
import { parseMessage } from './messageParser';

const settings = DEFAULT_SETTINGS; // フェーズ5でstorage連携に置換
const history = new UserHistory();

watchChat(
  (msgEl, row) => {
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
