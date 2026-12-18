import { describe, expect, it } from 'vitest';
import { detect } from '../src/detectors';
import type { ParsedMessage, Token } from '../src/detectors/types';
import { UserHistory } from '../src/shared/history';
import { DEFAULT_SETTINGS } from '../src/shared/settings';

const msg = (user: string, text: string, at: number, emote?: string): ParsedMessage => {
  const tokens: Token[] = [{ kind: 'text', value: text }];
  if (emote) tokens.push({ kind: 'emote', id: emote, name: emote });
  return { userKey: user, tokens, text, emoteIds: emote ? [emote] : [], receivedAt: at };
};
const S = DEFAULT_SETTINGS; // 3回 / 30秒
const sec = (n: number) => n * 1000;

describe('同一ユーザーの連投', () => {
  it('3回目から非表示(1,2回目は残る)', () => {
    const h = new UserHistory();
    expect(detect(msg('a', 'おはよう', sec(0)), S, h)).toBeNull();
    expect(detect(msg('a', 'おはよう', sec(5)), S, h)).toBeNull();
    expect(detect(msg('a', 'おはよう', sec(10)), S, h)).toBe('userBurst');
    expect(detect(msg('a', 'おはよう', sec(11)), S, h)).toBe('userBurst');
  });
  it('時間窓を過ぎた投稿は数えない', () => {
    const h = new UserHistory();
    detect(msg('a', 'おはよう', sec(0)), S, h);
    detect(msg('a', 'おはよう', sec(10)), S, h);
    expect(detect(msg('a', 'おはよう', sec(45)), S, h)).toBeNull(); // 0秒の分は窓外
  });
  it('別ユーザーとは合算しない', () => {
    const h = new UserHistory();
    detect(msg('a', 'おはよう', sec(0)), S, h);
    detect(msg('b', 'おはよう', sec(1)), S, h);
    expect(detect(msg('c', 'おはよう', sec(2)), S, h)).toBeNull();
  });
  it('内容が違えば連投ではない', () => {
    const h = new UserHistory();
    detect(msg('a', 'おはよう', sec(0)), S, h);
    detect(msg('a', 'こんにちは', sec(1)), S, h);
    expect(detect(msg('a', 'こんばんは', sec(2)), S, h)).toBeNull();
  });
  it('全角半角・大文字小文字・空白の違いは同じ内容とみなす', () => {
    const h = new UserHistory();
    detect(msg('a', 'ＨＥＬＬＯ world', sec(0)), S, h);
    detect(msg('a', 'hello  WORLD', sec(1)), S, h);
    expect(detect(msg('a', 'Hello World', sec(2)), S, h)).toBe('userBurst');
  });
  it('スタンプ付きも内容(文章+スタンプID)で比較する', () => {
    const h = new UserHistory();
    detect(msg('a', 'やった', sec(0), '25'), S, h);
    detect(msg('a', 'やった', sec(1), '25'), S, h);
    expect(detect(msg('a', 'やった', sec(2), '25'), S, h)).toBe('userBurst');
    const h2 = new UserHistory();
    detect(msg('a', 'やった', sec(0), '25'), S, h2);
    detect(msg('a', 'やった', sec(1), '26'), S, h2);
    expect(detect(msg('a', 'やった', sec(2), '27'), S, h2)).toBeNull();
  });
  it('他の理由で隠すコメントも履歴には記録される', () => {
    const h = new UserHistory();
    detect(msg('a', 'ｗｗｗｗｗｗｗｗｗ', sec(0)), S, h);
    detect(msg('a', 'ｗｗｗｗｗｗｗｗｗ', sec(1)), S, h);
    expect(detect(msg('a', 'ｗｗｗｗｗｗｗｗｗ', sec(2)), S, h)).toBe('repeatChar'); // 理由は先に当たった方
    expect(detect(msg('a', 'ｗｗｗｗｗｗｗｗｗ', sec(3)), { ...S, detectors: { ...S.detectors, repeatChar: false } }, h)).toBe('userBurst');
  });
  it('OFFなら検知しない / 履歴なしでも落ちない', () => {
    const h = new UserHistory();
    const off = { ...S, detectors: { ...S.detectors, userBurst: false } };
    for (let i = 0; i < 5; i++) expect(detect(msg('a', 'おはよう', sec(i)), off, h)).toBeNull();
    expect(detect(msg('a', 'おはよう', sec(9)), S)).toBeNull();
  });
  it('回数と時間窓を設定で変えられる', () => {
    const h = new UserHistory();
    const s = { ...S, thresholds: { ...S.thresholds, userBurstCount: 2, userBurstWindowSec: 5 } };
    detect(msg('a', 'おはよう', sec(0)), s, h);
    expect(detect(msg('a', 'おはよう', sec(4)), s, h)).toBe('userBurst');
    const h2 = new UserHistory();
    detect(msg('a', 'おはよう', sec(0)), s, h2);
    expect(detect(msg('a', 'おはよう', sec(6)), s, h2)).toBeNull();
  });
});

describe('UserHistoryのメモリ管理', () => {
  it('sweepで古いユーザーだけ消える', () => {
    const h = new UserHistory();
    h.record('old', 'x', 0, 30000);
    h.record('new', 'x', 50000, 30000);
    h.sweep(60000, 30000);
    expect(h.size).toBe(1);
  });
  it('ユーザー数が上限を超えたら最も古い更新のユーザーから捨てる', () => {
    const h = new UserHistory(3);
    for (const u of ['a', 'b', 'c']) h.record(u, 'x', 0, 30000);
    h.record('a', 'x', 1, 30000); // aを更新 → 最古はb
    h.record('d', 'x', 2, 30000);
    expect(h.size).toBe(3);
    expect(h.record('b', 'x', 3, 30000)).toBe(1); // bは消えていたので履歴なし
    expect(h.record('a', 'x', 4, 30000)).toBe(3); // aは残っている(0,1,4)
  });
  it('ユーザーごとの保持件数に上限がある', () => {
    const h = new UserHistory(10, 5);
    let n = 0;
    for (let i = 0; i < 50; i++) n = h.record('a', 'x', i, 1e9);
    expect(n).toBe(5);
  });
  it('clearで空になる', () => {
    const h = new UserHistory();
    h.record('a', 'x', 0, 1000);
    h.clear();
    expect(h.size).toBe(0);
  });
});
