import {
  BLOCK_MESSAGE, blockUser, CLIENT_ID, DISCONNECT_MESSAGE, FORGET_MESSAGE, toState, TWITCH_KEY, type TwitchState,
} from '../shared/twitch';

const load = async (): Promise<TwitchState> => toState((await chrome.storage.local.get(TWITCH_KEY))[TWITCH_KEY]);
const save = (s: TwitchState) => chrome.storage.local.set({ [TWITCH_KEY]: s });

async function block(user: string): Promise<void> {
  const state = await load();
  const { result, token } = await blockUser(user, state.token, {
    fetch: (input, init) => fetch(input, init),
    redirectUrl: chrome.identity.getRedirectURL(),
    authorize: (url) => chrome.identity.launchWebAuthFlow({ url, interactive: true }),
    random: () => crypto.randomUUID(),
  });
  const blocked = result === 'ok' ? [...new Set([...state.blocked, user])] : state.blocked;
  await save({ token, blocked, last: { user, result } });
}

async function disconnect(): Promise<void> {
  const { token } = await load();
  await chrome.storage.local.remove(TWITCH_KEY);
  if (!token) return;
  try {
    await fetch('https://id.twitch.tv/oauth2/revoke', {
      method: 'POST', body: new URLSearchParams({ client_id: CLIENT_ID, token }),
    });
  } catch { /* 端末のトークンは削除済み */ }
}

async function forget(user: string): Promise<void> {
  const state = await load();
  if (!state.blocked.includes(user)) return;
  await save({ ...state, blocked: state.blocked.filter((u) => u !== user), last: undefined });
}

// 保存が競合しないよう、要求は順番に処理する
let queue: Promise<void> = Promise.resolve();

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // コンテンツスクリプト(ページ側)からの要求は受けない
  if (sender.url?.startsWith(chrome.runtime.getURL('')) !== true) return;
  const task =
    msg?.type === BLOCK_MESSAGE && typeof msg.user === 'string' ? () => block(msg.user)
    : msg?.type === DISCONNECT_MESSAGE ? disconnect
    : msg?.type === FORGET_MESSAGE && typeof msg.user === 'string' ? () => forget(msg.user)
    : null;
  if (!task) return;
  queue = queue.then(task).catch(() => {}).then(() => sendResponse(true));
  return true;
});
