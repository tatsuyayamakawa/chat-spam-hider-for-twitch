import { detect } from '../detectors';
import { DEFAULT_SETTINGS } from '../shared/settings';
import { watchChat } from './chatWatcher';
import { hideRow } from './hider';
import { parseMessage } from './messageParser';

const settings = DEFAULT_SETTINGS; // フェーズ5でstorage連携に置換

watchChat((msgEl, row) => {
  const parsed = parseMessage(msgEl);
  if (!parsed) return;
  const reason = detect(parsed, settings);
  if (reason) hideRow(row, reason);
});
