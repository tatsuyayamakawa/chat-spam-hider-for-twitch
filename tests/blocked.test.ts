// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { parseMessage } from '../src/content/messageParser';
import { detect } from '../src/detectors';
import { BlockedLog } from '../src/shared/blockedLog';
import { DEFAULT_SETTINGS, sanitizeSettings } from '../src/shared/settings';

const parse = (body: string) => {
  document.body.innerHTML = `<div class="chat-line__message" data-a-user="u">
    <span data-a-target="chat-line-message-body">${body}</span></div>`;
  return parseMessage(document.querySelector('.chat-line__message')!)!;
};
const text = (v: string) => `<span data-a-target="chat-message-text">${v}</span>`;
const withWords = (...ngWords: string[]) => ({ ...DEFAULT_SETTINGS, ngWords });

describe('NGワード', () => {
  it('短いコメントでも、全角半角・大文字小文字を区別せず隠す', () => {
    expect(detect(parse(text('ＮＧ')), withWords('ng'))).toBe('ngWord');
    expect(detect(parse(text('hello')), withWords('ng'))).toBeNull();
    expect(detect(parse(text('ng')), DEFAULT_SETTINGS)).toBeNull();
  });
  it('メンション・リンク・スタンプ名も対象にする', () => {
    const m = parse(`<div><span>@Someone</span></div>${text(' see ')}<a href="#">example.com</a>
      <img class="chat-line__message--emote" alt="Kappa" src="x">`);
    expect(m.body).toBe('@Someone see example.com Kappa');
    for (const w of ['someone', 'example.com', 'kappa']) expect(detect(m, withWords(w)), w).toBe('ngWord');
  });
  it('保存値は空文字・重複・型違いを除く', () => {
    expect(sanitizeSettings({ ngWords: [' abc ', 'ＡＢＣ', '', '  ', 5] }).ngWords).toEqual(['abc']);
    expect(sanitizeSettings({ ngWords: 'abc' }).ngWords).toEqual([]);
  });
});

describe('指定ユーザー', () => {
  it('ログイン名でも表示名でも隠し、部分一致では隠さない', () => {
    document.body.innerHTML = `<div class="chat-line__message" data-a-user="taro_1">
      <span class="chat-author__display-name">たろう (taro_1)</span>
      <span data-a-target="chat-line-message-body">${text('hi')}</span></div>`;
    const m = parseMessage(document.querySelector('.chat-line__message')!)!;
    const users = (...v: string[]) => ({ ...DEFAULT_SETTINGS, blockedUsers: sanitizeSettings({ blockedUsers: v }).blockedUsers });
    for (const u of ['@Taro_1', 'たろう']) expect(detect(m, users(u)), u).toBe('blockedUser');
    expect(detect(m, users('taro'))).toBeNull();
  });
});

describe('AA', () => {
  const on = (v: string) => detect(parse(text(v)), DEFAULT_SETTINGS);
  it('点字・ブロック・記号の組み合わせを隠す', () => {
    expect(on('⠀⠀⣠⣴⣶⣿⣿⣷⣶⣄⠀⠀⣾⣿⠟⠛⠻⣿⡆')).toBe('asciiArt');
    expect(on('░░░▓▓▓███▄▄▀▀░░░▓▓')).toBe('asciiArt');
    expect(on('／￣￣＼＿＿／｜・｀´・｜＼＿_／￣＼（　）＿／｜￣｜＼＿／￣￣＼')).toBe('asciiArt');
  });
  it('顔文字・通常の文・URLは隠さない', () => {
    for (const v of ['(´・ω・`)', 'ナイスプレイでした！次も頑張ってください、応援しています。', 'えっ、それって本当ですか？！（笑）…すごい！', '🎉🎊✨🎉🎊✨']) {
      expect(on(v), v).toBeNull();
    }
  });
});

describe('BlockedLog', () => {
  const item = (body: string) => ({ user: 'u', body, reason: 'ngWord' as const, at: 0 });
  it('新しい順に上限まで保持し、ページが変わると捨てる', () => {
    const log = new BlockedLog(2);
    for (const b of ['1', '2', '3']) log.add(item(b), '/a');
    expect(log.list('/a').map((i) => i.body)).toEqual(['3', '2']);
    expect(log.list('/b')).toEqual([]);
  });
});
