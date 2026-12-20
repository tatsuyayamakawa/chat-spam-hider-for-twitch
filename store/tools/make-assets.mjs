/**
 * Chromeウェブストア掲載用の画像を生成する。
 *   スクリーンショット 1280x800 (store/screenshots/{ja,en}/)
 *   プロモ画像        小 440x280 / マーキー 1400x560 (store/promo/)
 *
 * 実行: node store/tools/make-assets.mjs   (事前に npm run build)
 * 必要: playwright(プロジェクトの依存ではない。`npm i playwright && npx playwright install chromium` 済みの環境で実行)
 *
 * 「消えた後」のチャットは、ビルド済みの実際の content.js を架空のチャット欄に注入して撮影している
 * (見た目だけの加工ではない)。ユーザー名・コメントはすべて架空。Twitchのロゴ・エモート画像は使わない。
 */
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync, realpathSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const DIST = realpathSync(join(ROOT, 'dist'));
const contentJs = readFileSync(join(DIST, 'content.js'), 'utf8');
const contentCss = readFileSync(join(DIST, 'content.css'), 'utf8');
const msgs = (lang) => JSON.parse(readFileSync(join(ROOT, '_locales', lang, 'messages.json'), 'utf8'));
const APP = msgs('en').appName.message; // 拡張機能の名前(翻訳ファイルが唯一の出どころ)
const iconB64 = readFileSync(join(ROOT, 'icons/icon128.png')).toString('base64');

const PURPLE = '#7c3aed';
// Playwright同梱以外のChromiumを使う場合は CHROMIUM_PATH で指定する
const BROWSER = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chromium' };
const extId = (p) => [...createHash('sha256').update(p).digest('hex').slice(0, 32)].map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');

// ---------- 架空のエモート(SVG) ----------
const EMOTES = {
  LOL: { id: '9001', bg: '#fbbf24', mouth: 'M10 21 Q16 28 22 21' },
  Heart: { id: '9002', bg: '#f472b6', mouth: 'M11 22 Q16 25 21 22' },
  Wow: { id: '9003', bg: '#34d399', mouth: 'M14 21 h4 v4 h-4 z' },
  Cool: { id: '9004', bg: '#60a5fa', mouth: 'M10 22 Q16 26 22 22' },
  Fire: { id: '9005', bg: '#fb923c', mouth: 'M10 23 Q16 20 22 23' },
  Star: { id: '9006', bg: '#a78bfa', mouth: 'M10 21 Q16 27 22 21' },
};
const emoteSvg = (e) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="${e.bg}"/><circle cx="11" cy="13" r="2" fill="#1f1b29"/><circle cx="21" cy="13" r="2" fill="#1f1b29"/><path d="${e.mouth}" stroke="#1f1b29" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const emoteById = Object.fromEntries(Object.entries(EMOTES).map(([n, e]) => [e.id, e]));

// ---------- 架空のチャット ----------
const t = (v) => ({ t: v });
const e = (n, k = 1) => Array.from({ length: k }, () => ({ e: n }));
const CHAT = {
  ja: [
    ['mika', '#f472b6', [t('こんばんは！今日も楽しみ')]],
    ['kuro', '#60a5fa', [t('ｗｗｗｗｗｗｗｗｗｗｗｗ')]],
    ['ren', '#34d399', [t('今のプレイうまい！')]],
    ['aoi', '#fbbf24', [t('ナイスプレイ最高ナイスプレイ！ナイスプレイ最高ナイスプレイ！ナイスプレイ最高！')]],
    ['sora', '#a78bfa', [t('初見です、よろしくお願いします')]],
    ['hana', '#fb923c', e('LOL', 7)],
    ['yuu', '#22d3ee', [t('BGMなんて曲ですか？')]],
    ['dai', '#f87171', [t('こんにちは '), ...e('Heart'), t(' こんにちは '), ...e('Heart'), t(' こんにちは '), ...e('Heart')]],
    ['rio', '#4ade80', [t('それ知らなかった、勉強になる')]],
    ['tomo', '#c084fc', [t('やばい やばい やばい やばい やばい')]],
    ['saki', '#38bdf8', [t('次の対戦も応援してます！')]],
  ],
  en: [
    ['mika', '#f472b6', [t('Hello everyone! Excited for today')]],
    ['kuro', '#60a5fa', [t('!!!!!!!!!!!!!!')]],
    ['ren', '#34d399', [t('That play was so clean!')]],
    ['aoi', '#fbbf24', [t('Nice play! Great stream! Great stream! Nice play! Nice play! Great stream! Nice play! Great stream!')]],
    ['sora', '#a78bfa', [t('First time here, hi all')]],
    ['hana', '#fb923c', e('LOL', 7)],
    ['yuu', '#22d3ee', [t('What song is this?')]],
    ['dai', '#f87171', [t('Hello '), ...e('Heart'), t(' Hello '), ...e('Heart'), t(' Hello '), ...e('Heart')]],
    ['rio', '#4ade80', [t('I did not know that, learned something')]],
    ['tomo', '#c084fc', [t('wow wow wow wow wow')]],
    ['saki', '#38bdf8', [t('Cheering for the next match!')]],
  ],
};
const EXPECT_HIDDEN = 5;

const chatHtml = () => `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#0e0e10;font:14px/1.5 -apple-system,"Hiragino Sans",system-ui,sans-serif;color:#efeff1}
#chat{width:500px;background:#18181b;border-radius:10px;overflow:hidden}
.head{padding:10px 14px;font-weight:600;font-size:13px;letter-spacing:.04em;border-bottom:1px solid #2f2f35;color:#adadb8;text-transform:uppercase}
[role=log]{padding:8px 0 10px}
.row{padding:4px 14px}
.name{font-weight:700;margin-right:6px}
.emo{display:inline-block;vertical-align:middle;width:26px;height:26px;margin:0 1px}
.emo img{width:26px;height:26px;display:block}
.tsh-hidden{display:none !important}
</style>
<div id="chat"><div class="head">CHAT</div><div role="log" class="chat-scrollable-area__message-container" id="log"></div></div>`;

async function renderChat(ctx, lang, withExt) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: 560, height: 700 });
  await page.route('**/emoticons/**', (route) => {
    const id = route.request().url().match(/emoticons\/v2\/([^/]+)\//)[1];
    route.fulfill({ contentType: 'image/svg+xml', body: emoteSvg(emoteById[id]) });
  });
  await page.setContent(chatHtml());
  if (withExt) {
    // 拡張機能の外(通常ページ)なので、chrome.storage の最小スタブを用意する(設定は既定値で動く)
    await page.evaluate(() => {
      window.chrome = { storage: { local: { get: async () => ({}), set: async () => {}, remove: async () => {} }, onChanged: { addListener() {} } }, runtime: { onMessage: { addListener() {} } } };
    });
    await page.addStyleTag({ content: contentCss });
    await page.evaluate(contentJs);
  }
  await page.evaluate(async ({ rows }) => {
    const log = document.getElementById('log');
    for (const [user, color, parts] of rows) {
      const row = document.createElement('div');
      row.className = 'row';
      const msg = document.createElement('div');
      msg.className = 'chat-line__message';
      msg.setAttribute('data-a-user', user);
      msg.innerHTML = `<span class="chat-author__display-name name" style="color:${color}">${user}</span>`;
      const body = document.createElement('span');
      body.setAttribute('data-a-target', 'chat-line-message-body');
      for (const p of parts) {
        if (p.t !== undefined) {
          const s = document.createElement('span');
          s.className = 'text-fragment'; s.setAttribute('data-a-target', 'chat-message-text'); s.textContent = p.t;
          body.append(s);
        } else {
          const w = document.createElement('div'); w.className = 'emo';
          const id = ({ LOL: '9001', Heart: '9002', Wow: '9003', Cool: '9004', Fire: '9005', Star: '9006' })[p.e];
          w.innerHTML = `<button style="all:unset"><div><img class="chat-line__message--emote" alt="${p.e}" src="https://static-cdn.example/emoticons/v2/${id}/default/dark/1.0"></div></button>`;
          body.append(w);
        }
      }
      msg.append(body); row.append(msg); log.append(row);
      await new Promise((r) => setTimeout(r, 30));
    }
  }, { rows: CHAT[lang] });
  await page.waitForTimeout(300);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))));
  const hidden = await page.evaluate(() => document.querySelectorAll('.tsh-hidden').length);
  const buf = await page.locator('#chat').screenshot({ type: 'png' });
  await page.close();
  return { buf, hidden };
}

// ---------- 画面テンプレート ----------
const BASE_CSS = `
*{box-sizing:border-box}body{margin:0;width:1280px;height:800px;overflow:hidden;background:#f4f2f8;color:#1f1b29;font-family:-apple-system,"Hiragino Sans","Yu Gothic UI",system-ui,sans-serif}
.wrap{padding:44px 64px;height:100%;display:flex;flex-direction:column}
h1{margin:0;font-size:46px;line-height:1.25;letter-spacing:-.01em}
.sub{margin:10px 0 0;font-size:22px;color:#5b5470}
.accent{color:${PURPLE}}
.brand{display:flex;align-items:center;gap:12px;font-weight:700;font-size:20px;color:#5b5470;margin-bottom:18px}
.brand img{width:36px;height:36px}
`;
const img = (buf) => `data:image/png;base64,${buf.toString('base64')}`;

const TEXT = {
  ja: {
    h1: 'チャットのスパム・連投を<span class="accent">自動で非表示</span>',
    sub: 'あなたの画面だけで隠すので、配信者や他の視聴者には影響しません。',
    off: 'そのままのチャット', on: `${APP} を使うと`,
    hiddenBadge: (n) => `${n}件を非表示`,
    rulesH: '10種類のスパムを検知', rulesSub: '繰り返し・連投・スタンプの大量投稿まで、ルールごとにON/OFFと数値を調整できます。',
    hide: '非表示',
    settingsH: '感度を選ぶだけ。<br>細かい調整もできます。',
    settingsB: ['「ゆるめ / 標準 / 強め」をワンタッチで切り替え', 'ルールごとにON/OFFと回数・時間を設定', '変更は自動で保存され、開いているチャットにすぐ反映'],
    privH: 'あなたのブラウザの中だけで動作',
    priv: [
      ['コメントは送信しない', '判定はすべてブラウザ内で完結。コメントや設定を外部サーバーに送りません。'],
      ['隠すだけ、消さない', '自分の画面で非表示にするだけ。Twitchのチャット自体は変更しません。'],
      ['軽量・高速', '1コメントの判定は数マイクロ秒。コメントが大量に流れる配信でも快適です。'],
      ['日本語 / English', 'Chromeの表示言語に合わせて、日本語と英語で表示します。'],
    ],
    tagline: 'Twitchチャットの連投・スパムを\n自動で非表示',
    blockH: '見たくない言葉や<br>ユーザーも非表示',
    blockB: ['NGワードを含むコメントを非表示', '指定したユーザーのコメントを非表示', '隠したコメントを確認し、そのまま登録も'],
    ngWords: ['ネタバレ', '宣伝'], users: ['promo_bot'],
    hidden: [['nana', 'この後の展開ネタバレするね', 'ngWord'], ['promo_bot', 'フォロワー増やしませんか？', 'blockedUser'], ['kuro', 'ｗｗｗｗｗｗｗｗｗｗｗｗ', 'repeatChar']],
    ex: {
      repeatPhrase: ['こんにちは！こんにちは！こんにちは！'], repeatWord: ['やばい やばい やばい やばい'], repeatChar: ['ｗｗｗｗｗｗｗｗ'],
      repeatDense: ['ナイスプレイ最高ナイスプレイ！ナイスプレイ最高…'], emoteRepeat: [{ e: 'LOL', k: 6 }], emoteVariety: [{ e: 'LOL' }, { e: 'Heart' }, { e: 'Wow' }, { e: 'Cool' }, { e: 'Fire' }, { e: 'Star' }],
      emoteFlood: [{ e: 'Star', k: 12 }], mixedRepeat: ['こんにちは ', { e: 'Heart' }, ' こんにちは ', { e: 'Heart' }, ' こんにちは ', { e: 'Heart' }], userBurst: ['同じ人が30秒以内に\n同じコメントを3回'],
      asciiArt: ['⣠⣴⣶⣦⣄<br>⣿⣿⣿⣿⣿<br>⠙⠿⣿⠿⠋'],
    },
  },
  en: {
    h1: 'Automatically hide chat <span class="accent">spam and repeats</span>',
    sub: 'Hidden on your screen only. The streamer and other viewers are unaffected.',
    off: 'Chat as it is', on: `With ${APP}`,
    hiddenBadge: (n) => `${n} hidden`,
    rulesH: 'Catches 10 kinds of spam', rulesSub: 'From repeated text to emote floods and repeat posters. Switch each rule on or off and tune its numbers.',
    hide: 'Hidden',
    settingsH: 'Pick a sensitivity.<br>Fine-tune if you like.',
    settingsB: ['Switch Loose / Standard / Strict in one click', 'Turn each rule on or off and set counts and time', 'Changes save automatically and apply to the open chat right away'],
    privH: 'Runs entirely inside your browser',
    priv: [
      ['Comments stay local', 'All detection happens locally. No comments or settings are sent to any server.'],
      ['Hides, never deletes', 'Comments are only hidden on your screen. The Twitch chat itself is not changed.'],
      ['Light and fast', 'Checking one comment takes a few microseconds, even in very busy chats.'],
      ['日本語 / English', 'Follows your Chrome display language, in Japanese or English.'],
    ],
    tagline: 'Automatically hide spam and\nrepeated comments in Twitch chat',
    blockH: 'Block words<br>and users too',
    blockB: ['Hide comments containing your blocked words', 'Hide every comment from chosen users', 'Review hidden comments and block from there'],
    ngWords: ['spoiler', 'giveaway'], users: ['promo_bot'],
    hidden: [['nana', 'Spoiler: the final boss is...', 'ngWord'], ['promo_bot', 'Want more followers?', 'blockedUser'], ['kuro', '!!!!!!!!!!!!!!', 'repeatChar']],
    ex: {
      repeatPhrase: ['Hello! Hello! Hello!'], repeatWord: ['wow wow wow wow wow'], repeatChar: ['!!!!!!!!!!!!'],
      repeatDense: ['Nice play! Great stream! Nice play! Great stream!…'], emoteRepeat: [{ e: 'LOL', k: 6 }], emoteVariety: [{ e: 'LOL' }, { e: 'Heart' }, { e: 'Wow' }, { e: 'Cool' }, { e: 'Fire' }, { e: 'Star' }],
      emoteFlood: [{ e: 'Star', k: 12 }], mixedRepeat: ['Hello ', { e: 'Heart' }, ' Hello ', { e: 'Heart' }, ' Hello ', { e: 'Heart' }], userBurst: ['The same person posts the\nsame comment 3 times in 30 s'],
      asciiArt: ['⣠⣴⣶⣦⣄<br>⣿⣿⣿⣿⣿<br>⠙⠿⣿⠿⠋'],
    },
  },
};
const emoImg = (n, s = 28) => `<img style="width:${s}px;height:${s}px;vertical-align:middle;margin:0 1px" src="data:image/svg+xml;base64,${Buffer.from(emoteSvg(EMOTES[n])).toString('base64')}">`;
const exHtml = (parts) => parts.map((p) => (typeof p === 'string' ? p.replace(/\n/g, '<br>') : emoImg(p.e, p.k && p.k > 6 ? 22 : 28).repeat(p.k ?? 1))).join('');

const heroHtml = (L, offBuf, onBuf, hidden) => `<style>${BASE_CSS}
.panels{display:flex;gap:40px;margin-top:26px;align-items:flex-start}
.panel{flex:1}
.label{font-size:19px;font-weight:700;margin-bottom:10px;display:flex;align-items:center;gap:10px}
.label.on{color:${PURPLE}}
.badge{background:${PURPLE};color:#fff;border-radius:999px;font-size:15px;padding:2px 12px;font-weight:600}
.panel img.shot{width:100%;display:block;border-radius:10px;box-shadow:0 6px 24px rgba(31,27,41,.18)}
.arrow{align-self:center;font-size:44px;color:${PURPLE};margin-top:40px}
</style><div class="wrap">
<div class="brand"><img src="data:image/png;base64,${iconB64}">${APP}</div>
<h1>${L.h1}</h1><p class="sub">${L.sub}</p>
<div class="panels">
 <div class="panel"><div class="label">${L.off}</div><img class="shot" src="${img(offBuf)}"></div>
 <div class="arrow">→</div>
 <div class="panel"><div class="label on">${L.on}<span class="badge">${L.hiddenBadge(hidden)}</span></div><img class="shot" src="${img(onBuf)}"></div>
</div></div>`;

const RULE_ORDER = ['repeatPhrase', 'repeatWord', 'repeatChar', 'repeatDense', 'emoteRepeat', 'emoteVariety', 'emoteFlood', 'mixedRepeat', 'userBurst', 'asciiArt'];
const rulesHtml = (L, m) => `<style>${BASE_CSS}
.grid{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-top:28px}
.card{background:#fff;border:1px solid #e3deec;border-radius:14px;padding:14px;height:250px;display:flex;flex-direction:column}
.card .top{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin-bottom:10px;height:100px}
.card .t{font-weight:700;font-size:17px;line-height:1.35}
.tag{flex:none;font-size:12px;font-weight:700;background:${PURPLE};color:#fff;border-radius:999px;padding:1px 10px}
.ex{flex:1;display:flex;align-items:center;font-size:17px;line-height:1.5;color:#3b3550;background:#f7f5fb;border-radius:10px;padding:8px 10px;overflow:hidden}
.ex>div{width:100%}
h1{font-size:40px}.sub{font-size:20px}
</style><div class="wrap">
<div class="brand"><img src="data:image/png;base64,${iconB64}">${APP}</div>
<h1>${L.rulesH}</h1><p class="sub">${L.rulesSub}</p>
<div class="grid">${RULE_ORDER.map((k) => `<div class="card"><div class="top"><span class="tag">${L.hide}</span><div class="t">${m[`rule_${k}_title`].message}</div></div><div class="ex"><div>${exHtml(L.ex[k])}</div></div></div>`).join('')}</div></div>`;

const settingsHtml = (L, popBuf, h = L.settingsH, bullets = L.settingsB) => `<style>${BASE_CSS}
.cols{display:flex;gap:64px;align-items:center;height:100%}
.pop{width:440px;flex:none;border-radius:14px;box-shadow:0 10px 40px rgba(31,27,41,.28);overflow:hidden;border:1px solid #d9d2e8}
.pop img{display:block;width:440px}
h1{font-size:50px}
ul{list-style:none;padding:0;margin:34px 0 0;display:flex;flex-direction:column;gap:22px}
li{font-size:25px;line-height:1.45;padding-left:46px;position:relative}
li:before{content:"✓";position:absolute;left:0;top:0;width:32px;height:32px;border-radius:50%;background:${PURPLE};color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center}
</style><div class="wrap" style="padding:40px 72px"><div class="cols">
<div class="pop"><img src="${img(popBuf)}"></div>
<div><div class="brand"><img src="data:image/png;base64,${iconB64}">${APP}</div><h1>${h}</h1><ul>${bullets.map((b) => `<li>${b}</li>`).join('')}</ul></div>
</div></div>`;

const privHtml = (L) => `<style>${BASE_CSS}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px;margin-top:34px}
.card{background:#fff;border:1px solid #e3deec;border-radius:16px;padding:26px 30px;height:210px}
.card b{display:block;font-size:28px;margin-bottom:10px;color:${PURPLE}}
.card span{font-size:21px;line-height:1.55;color:#3b3550}
h1{font-size:46px}
</style><div class="wrap">
<div class="brand"><img src="data:image/png;base64,${iconB64}">${APP}</div>
<h1>${L.privH}</h1>
<div class="grid">${L.priv.map(([a, b]) => `<div class="card"><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>`;

const tileHtml = (L, w, h, chatBuf) => `<style>*{box-sizing:border-box}body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:linear-gradient(135deg,#5b21b6,${PURPLE} 60%,#8b5cf6);color:#fff;font-family:-apple-system,"Hiragino Sans",system-ui,sans-serif;position:relative}
.in{position:absolute;left:${w > 600 ? 90 : 28}px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;gap:${w > 600 ? 22 : 12}px}
.in img.ic{width:${w > 600 ? 120 : 72}px;height:${w > 600 ? 120 : 72}px;border-radius:50%;background:#fff;padding:0}
.n{font-size:${w > 600 ? 54 : 30}px;font-weight:800;letter-spacing:-.01em}
.tg{font-size:${w > 600 ? 30 : 17}px;line-height:1.45;opacity:.95;white-space:pre-line}
.chat{position:absolute;right:70px;top:50%;transform:translateY(-50%) rotate(2deg);width:420px;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.4)}</style>
<div class="in"><img class="ic" src="data:image/png;base64,${iconB64}"><div class="n">${APP.replace(' for ', '<br>for ')}</div><div class="tg">${L.tagline}</div></div>
${chatBuf ? `<img class="chat" src="${img(chatBuf)}">` : ''}`;

// ---------- 実行 ----------
async function shoot(ctx, html, w, h, path) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(html);
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))));
  // JPEG(アルファなし)で出力。ストアは24bit PNG/JPEGを要求する
  await p.screenshot({ path, type: 'jpeg', quality: 95 });
  await p.close();
}

async function popupShot(lang, demo) {
  // 実際のポップアップを拡張として読み込んで撮影する。英語は日本語の文言を除いたコピーを使う
  // (このMacのシステム言語が日本語だと、Chromeが拡張の文言に日本語を選んでしまうため)
  let ext = DIST;
  const tmp = mkdtempSync(join(tmpdir(), 'tsh-ext-'));
  if (lang === 'en') { ext = join(tmp, 'ext'); cpSync(DIST, ext, { recursive: true }); rmSync(join(ext, '_locales/ja'), { recursive: true }); ext = realpathSync(ext); }
  const c = await chromium.launchPersistentContext(join(tmp, 'p'), { ...BROWSER, headless: true, args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`], viewport: { width: 1280, height: 900 } });
  const pg = await c.newPage();
  await pg.setViewportSize({ width: 440, height: 720 });
  if (demo) {
    // 架空の登録内容と非表示コメントを、実際のポップアップに表示させる
    await pg.addInitScript(({ ngWords, users, hidden }) => {
      const at = new Date(2026, 0, 1, 21, 15).getTime();
      chrome.tabs.query = async () => [{ id: 1 }];
      chrome.tabs.sendMessage = async () => hidden.map(([user, body, reason]) => ({ user, body, reason, at }));
      chrome.storage.local.get = async () => ({ tshSettings: { ngWords, blockedUsers: users } });
    }, demo);
  }
  await pg.goto(`chrome-extension://${extId(ext)}/popup.html`);
  await pg.waitForSelector('.rule', { state: 'attached' });
  if (demo) {
    await pg.click('#blocked summary');
    await pg.waitForSelector('#blocked-list li');
  } else {
    // 感度と検知ルールが写る位置まで送る
    await pg.click('#rules summary');
    await pg.evaluate(() => window.scrollTo(0, document.getElementById('preset-card').offsetTop - 10));
  }
  await pg.bringToFront();
  await pg.waitForTimeout(300);
  const buf = await pg.screenshot({ type: 'png' });
  await c.close();
  return buf;
}

const browser = await chromium.launch({ ...BROWSER, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const out = (...p) => join(ROOT, 'store', ...p);
for (const lang of ['ja', 'en']) {
  const L = TEXT[lang], m = msgs(lang);
  const off = await renderChat(ctx, lang, false);
  const on = await renderChat(ctx, lang, true);
  if (on.hidden !== EXPECT_HIDDEN) throw new Error(`[${lang}] 実際に隠れた件数が想定(${EXPECT_HIDDEN})と違う: ${on.hidden}`);
  const pop = await popupShot(lang);
  const demo = await popupShot(lang, { ngWords: L.ngWords, users: L.users, hidden: L.hidden });
  await shoot(ctx, heroHtml(L, off.buf, on.buf, on.hidden), 1280, 800, out('screenshots', lang, '01-hide-spam.jpg'));
  await shoot(ctx, rulesHtml(L, m), 1280, 800, out('screenshots', lang, '02-detection-rules.jpg'));
  await shoot(ctx, settingsHtml(L, pop), 1280, 800, out('screenshots', lang, '03-settings.jpg'));
  await shoot(ctx, privHtml(L), 1280, 800, out('screenshots', lang, '04-private-and-light.jpg'));
  await shoot(ctx, settingsHtml(L, demo, L.blockH, L.blockB), 1280, 800, out('screenshots', lang, '05-block-and-review.jpg'));
  await shoot(ctx, tileHtml(L, 440, 280, null), 440, 280, out('promo', `small-tile-${lang}.jpg`));
  await shoot(ctx, tileHtml(L, 1400, 560, on.buf), 1400, 560, out('promo', `marquee-${lang}.jpg`));
  console.log(lang, 'OK 隠れた件数:', on.hidden);
}
await browser.close();
