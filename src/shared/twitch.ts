/** Twitchアカウントでのブロック。Client ID は公開される値(秘密鍵は使わない)。 */
export const CLIENT_ID = 'giuf02swbimrerb3fbpjbe5uoybexw';
const SCOPE = 'user:manage:blocked_users';

export const TWITCH_KEY = 'tshTwitch';
export const BLOCK_MESSAGE = 'tshTwitchBlock';
export const DISCONNECT_MESSAGE = 'tshTwitchDisconnect';
export const FORGET_MESSAGE = 'tshTwitchForget';

export interface TwitchState {
  token?: string;
  /** この拡張機能からTwitchでブロックしたログイン名 */
  blocked: string[];
  /** 直近の結果。認可画面でポップアップが閉じても、開き直せば表示できる */
  last?: { user: string; result: BlockResult };
}

export type BlockResult = 'ok' | 'cancelled' | 'notFound' | 'failed';

export const toState = (raw: unknown): TwitchState => {
  const s = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<TwitchState>;
  return { ...s, blocked: Array.isArray(s.blocked) ? s.blocked : [] };
};

/** APIに渡せるログイン名か(日本語の表示名などは不可)。 */
export const isLoginName = (name: string): boolean => /^[a-z0-9_]{1,25}$/i.test(name);

export interface Deps {
  fetch: typeof fetch;
  redirectUrl: string;
  /** 認可画面を開き、リダイレクト先のURLを返す。閉じられたら例外かundefined */
  authorize: (url: string) => Promise<string | undefined>;
  random: () => string;
}

async function requestToken(deps: Deps): Promise<string | null> {
  const state = deps.random();
  const query = new URLSearchParams({
    client_id: CLIENT_ID, redirect_uri: deps.redirectUrl, response_type: 'token', scope: SCOPE, state,
  });
  try {
    const redirected = await deps.authorize(`https://id.twitch.tv/oauth2/authorize?${query}`);
    if (!redirected) return null;
    const params = new URLSearchParams(new URL(redirected).hash.slice(1));
    return params.get('state') === state ? params.get('access_token') : null;
  } catch {
    return null;
  }
}

/** login をブロックする。トークンが無い・失効している場合は認可を求める。 */
export async function blockUser(
  login: string, token: string | undefined, deps: Deps,
): Promise<{ result: BlockResult; token?: string }> {
  if (!isLoginName(login)) return { result: 'notFound', token };
  let current = token;
  let fresh = false;
  for (;;) {
    if (!current) {
      current = (await requestToken(deps)) ?? undefined;
      fresh = true;
      if (!current) return { result: 'cancelled' };
    }
    const headers = { 'Client-Id': CLIENT_ID, Authorization: `Bearer ${current}` };
    try {
      let res = await deps.fetch(`https://api.twitch.tv/helix/users?login=${encodeURIComponent(login.toLowerCase())}`, { headers });
      if (res.ok) {
        const id = ((await res.json()) as { data?: { id: string }[] }).data?.[0]?.id;
        if (!id) return { result: 'notFound', token: current };
        res = await deps.fetch(`https://api.twitch.tv/helix/users/blocks?target_user_id=${encodeURIComponent(id)}`, { method: 'PUT', headers });
        if (res.ok) return { result: 'ok', token: current };
      }
      if (res.status !== 401) return { result: 'failed', token: current };
      if (fresh) return { result: 'failed' };
      current = undefined; // 失効: 認可し直して一度だけ再試行
    } catch {
      return { result: 'failed', token: current };
    }
  }
}
