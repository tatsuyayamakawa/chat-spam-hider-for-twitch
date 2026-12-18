// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { parseMessage } from '../src/content/messageParser';

// 実チャットから採取したDOM構造(2026-12-18)を簡略化したもの
const html = `
<div class="chat-line__message" data-a-user="SomeUser">
  <span data-a-target="chat-line-message-body">
    <span class="text-fragment" data-a-target="chat-message-text">こんにちは</span>
    <div class="InjectLayout"><button><div><img alt="BloodTrail" class="image--x chat-line__message--emote"
      src="https://static-cdn.jtvnw.net/emoticons/v2/69/default/light/1.0#e=0"></div></button></div>
    <span class="text-fragment" data-a-target="chat-message-text">こんにちは</span>
    <div class="InjectLayout"><button><div><img alt="jennazraelBunnycheer" class="image--x chat-line__message--emote"
      src="https://static-cdn.jtvnw.net/emoticons/v2/emotesv2_c99a6210614a4563b0144fd9af34f302/default/light/1.0#e=1"></div></button></div>
  </span>
</div>`;

it('文章とスタンプを順序どおりに取り出し、IDを抽出する', () => {
  document.body.innerHTML = html;
  const m = parseMessage(document.querySelector('.chat-line__message')!)!;
  expect(m.userKey).toBe('someuser');
  expect(m.tokens.map((t) => (t.kind === 'text' ? t.value : `E:${t.id}`))).toEqual([
    'こんにちは', 'E:69', 'こんにちは', 'E:emotesv2_c99a6210614a4563b0144fd9af34f302',
  ]);
  expect(m.text).toBe('こんにちはこんにちは');
});

it('バッジ画像はスタンプとして扱わない', () => {
  document.body.innerHTML = `<div class="chat-line__message" data-a-user="a">
    <img class="chat-badge" alt="badge" src="x"><span data-a-target="chat-line-message-body">
    <span data-a-target="chat-message-text">hi</span></span></div>`;
  expect(parseMessage(document.querySelector('.chat-line__message')!)!.emoteIds).toEqual([]);
});
