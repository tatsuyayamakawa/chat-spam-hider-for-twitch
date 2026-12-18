import { watchChat } from './chatWatcher';
import { parseMessage } from './messageParser';

// フェーズ1: 新着コメントのパース結果をconsoleに出力して検証する(判定・非表示は次フェーズ)
const DEBUG = true;

watchChat((msgEl) => {
  const parsed = parseMessage(msgEl);
  if (DEBUG && parsed) console.debug('[tsh]', parsed.userKey, parsed.tokens);
});
