import { describe, expect, it, vi } from 'vitest';
import { blockUser, type Deps } from '../src/shared/twitch';

const res = (status: number, body: unknown = {}) =>
  ({ ok: status < 300, status, json: async () => body }) as Response;
const found = res(200, { data: [{ id: '42' }] });

function deps(responses: Response[], authorize: Deps['authorize'] = async () => 'https://x.chromiumapp.org/#access_token=new&state=s') {
  const fetch = vi.fn(async () => responses.shift()!);
  return { fetch, redirectUrl: 'https://x.chromiumapp.org/', authorize: vi.fn(authorize), random: () => 's' };
}

describe('blockUser', () => {
  it('ユーザーIDを引いてブロックする', async () => {
    const d = deps([found, res(204)]);
    expect(await blockUser('Bob', 'old', d)).toEqual({ result: 'ok', token: 'old' });
    expect(d.authorize).not.toHaveBeenCalled();
    expect(d.fetch.mock.calls.map((c: unknown[]) => c[0])).toEqual([
      'https://api.twitch.tv/helix/users?login=bob',
      'https://api.twitch.tv/helix/users/blocks?target_user_id=42',
    ]);
  });
  it('未連携なら認可し、失効していたら一度だけ認可し直す', async () => {
    expect(await blockUser('bob', undefined, deps([found, res(204)]))).toEqual({ result: 'ok', token: 'new' });
    const d = deps([res(401), found, res(204)]);
    expect(await blockUser('bob', 'old', d)).toEqual({ result: 'ok', token: 'new' });
    expect(await blockUser('bob', undefined, deps([res(401)]))).toEqual({ result: 'failed' });
  });
  it('認可の中止・stateの不一致ではAPIを呼ばない', async () => {
    for (const authorize of [async () => { throw new Error('closed'); }, async () => 'https://x.chromiumapp.org/#access_token=new&state=bad']) {
      const d = deps([], authorize);
      expect(await blockUser('bob', undefined, d)).toEqual({ result: 'cancelled' });
      expect(d.fetch).not.toHaveBeenCalled();
    }
  });
  it('存在しない・使えない名前、APIエラー', async () => {
    expect((await blockUser('bob', 't', deps([res(200, { data: [] })]))).result).toBe('notFound');
    expect((await blockUser('たろう', 't', deps([]))).result).toBe('notFound');
    expect((await blockUser('bob', 't', deps([found, res(500)]))).result).toBe('failed');
  });
});
