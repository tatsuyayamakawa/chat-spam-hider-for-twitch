import { normalize } from '../detectors/normalize';
import { GET_BLOCKED, type BlockedMessage } from '../shared/blockedLog';
import {
  cleanNgWords, cleanUsers, loadSettings, matchPreset, PRESETS, resetSettings, saveSettings, THRESHOLD_RANGE,
  type PresetId, type Settings,
} from '../shared/settings';
import {
  BLOCK_MESSAGE, DISCONNECT_MESSAGE, FORGET_MESSAGE, isLoginName, toState, TWITCH_KEY, type TwitchState,
} from '../shared/twitch';
import { RULES } from './rules';

/** 表示言語はChromeの表示言語に従う(_locales/ja, _locales/en。該当なしは en)。 */
const t = (key: string): string => chrome.i18n.getMessage(key) || key;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
let settings: Settings;
let twitch: TwitchState = { blocked: [] };
let statusTimer: number | undefined;

function flash(msg: string): void {
  const el = $('status');
  el.textContent = msg;
  clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => { el.textContent = ''; }, 2000);
}

async function persist(): Promise<void> {
  await saveSettings(settings);
  flash(t('saved'));
}

const PRESET_LABEL: Record<PresetId, string> = {
  loose: 'presetLoose', standard: 'presetStandard', strict: 'presetStrict',
};

/** 選択肢は一度だけ作る(作り直すとキーボード操作中のフォーカスが外れる)。 */
function renderPreset(): void {
  const box = $('preset');
  if (!box.firstChild) {
    for (const id of Object.keys(PRESETS) as PresetId[]) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'preset';
      input.value = id;
      const name = document.createElement('b');
      name.textContent = t(PRESET_LABEL[id]);
      const sub = document.createElement('small');
      sub.textContent = t(`${PRESET_LABEL[id]}Sub`);
      label.append(input, name, sub);
      box.append(label);
    }
  }
  const cur = matchPreset(settings.thresholds);
  box.querySelectorAll('input').forEach((input) => { input.checked = input.value === cur; });
  $('preset-custom').hidden = cur !== null;
}

function renderRulesCount(): void {
  const on = RULES.filter((r) => settings.detectors[r.key]).length;
  $('rules-count').textContent = `ON ${on} / ${RULES.length}`;
}

function render(): void {
  renderPreset();
  renderRulesCount();

  const list = $('rule-list');
  list.replaceChildren();
  for (const rule of RULES) {
    const row = document.createElement('div');
    row.className = 'rule';
    row.dataset.rule = rule.key;

    const head = document.createElement('label');
    head.className = 'switch-row';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = settings.detectors[rule.key];
    cb.addEventListener('change', () => {
      settings.detectors[rule.key] = cb.checked;
      row.classList.toggle('off', !cb.checked);
      renderRulesCount();
      void persist();
    });
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = t(`rule_${rule.key}_title`);
    head.append(cb, title);

    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = t(`rule_${rule.key}_desc`);

    const fields = document.createElement('div');
    fields.className = 'fields';
    for (const key of rule.fields) {
      const { min, max } = THRESHOLD_RANGE[key];
      const wrap = document.createElement('label');
      wrap.className = 'field';
      const name = document.createElement('span');
      name.textContent = t(`field_${key}_label`);
      const input = document.createElement('input');
      input.type = 'number';
      input.min = String(min);
      input.max = String(max);
      input.step = '1';
      input.value = String(settings.thresholds[key]);
      input.title = `${min}–${max}`;
      input.addEventListener('change', () => {
        const n = Math.round(Number(input.value));
        const v = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : settings.thresholds[key];
        input.value = String(v); // 範囲外・空欄は補正して表示を揃える
        settings.thresholds[key] = v;
        renderPreset();
        void persist();
      });
      const unit = document.createElement('span');
      unit.className = 'unit';
      unit.textContent = t(`field_${key}_unit`);
      wrap.append(name, input, unit);
      fields.append(wrap);
    }

    row.classList.toggle('off', !settings.detectors[rule.key]);
    row.append(head, desc, fields);
    list.append(row);
  }
}

let blockedItems: BlockedMessage[] | null = null;

/** 一覧の行に置く登録ボタン。登録済みなら押せない。 */
function quickAdd(labelKey: string, done: boolean, add: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'quick-add';
  button.disabled = done;
  button.textContent = t(done ? `${labelKey}Done` : labelKey);
  button.addEventListener('click', () => {
    add();
    renderLists();
    void persist();
  });
  return button;
}

/** 非表示コメントの一覧。各行から、投稿者を非表示ユーザーに、本文をNGワードに登録できる。 */
function renderBlocked(): void {
  const items = blockedItems;
  $('blocked-message').textContent =
    items === null ? t('blockedUnavailable') : items.length === 0 ? t('blockedEmpty') : '';
  const added = new Set(settings.blockedUsers.map((u) => u.toLowerCase()));
  const words = new Set(settings.ngWords.map(normalize));
  const list = $('blocked-list');
  list.replaceChildren();
  for (const item of items ?? []) {
    const li = document.createElement('li');
    const meta = document.createElement('div');
    meta.className = 'meta';
    const who = document.createElement('span');
    who.textContent = `${item.user} · ${new Date(item.at).toLocaleTimeString()}`;
    const reason = document.createElement('span');
    reason.textContent = t(`rule_${item.reason}_title`);
    meta.append(who, reason);
    const body = document.createElement('div');
    body.textContent = item.body;

    const actions = document.createElement('div');
    actions.className = 'actions';
    // コメントは長さの上限で切り詰めて登録する(部分一致なので、そのまま一致する)
    const word = cleanNgWords([item.body])[0];
    actions.append(
      quickAdd('userQuickAdd', added.has(item.user), () => {
        settings.blockedUsers = cleanUsers([...settings.blockedUsers, item.user]);
      }),
      quickAdd('wordQuickAdd', word === undefined || words.has(normalize(word)), () => {
        settings.ngWords = cleanNgWords([...settings.ngWords, item.body]);
      }),
    );
    li.append(meta, body, actions);
    list.append(li);
  }
}

/** 自分のTwitchアカウントでもブロックするボタン。 */
function twitchButton(user: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  const done = twitch.blocked.includes(user);
  button.className = done ? 'twitch-state done' : 'twitch-state';
  button.textContent = t(done ? 'twitchBlocked' : 'twitchBlock');
  button.addEventListener('click', async () => {
    // 解除はTwitch側でしかできないので案内し、解除済みならここから再ブロックできるようにする
    if (done && !confirm(t('twitchUnblockGuide'))) return;
    button.disabled = true;
    try {
      await chrome.runtime.sendMessage({ type: BLOCK_MESSAGE, user });
    } finally {
      renderLists(); // 結果が前回と同じだと保存の変更通知が来ないので、必ず描き直す
    }
  });
  return button;
}

function renderTwitch(): void {
  const { last, token } = twitch;
  $('twitch-message').textContent =
    last ? `${last.user}: ${t(`twitchResult_${last.result}`)}` : '';
  $('twitch-link').hidden = !token;
}

async function initTwitch(): Promise<void> {
  twitch = toState((await chrome.storage.local.get(TWITCH_KEY))[TWITCH_KEY]);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !(TWITCH_KEY in changes)) return;
    twitch = toState(changes[TWITCH_KEY].newValue);
    renderTwitch();
    renderLists();
  });
  $('twitch-disconnect').addEventListener('click', () => {
    if (confirm(t('twitchDisconnectConfirm'))) void chrome.runtime.sendMessage({ type: DISCONNECT_MESSAGE });
  });
  renderTwitch();
}

/** 語句・ユーザーの登録欄。一覧の描画と追加・削除をまとめて扱う。 */
const LISTS = [
  { prefix: 'ng', key: 'ngWords', clean: cleanNgWords },
  { prefix: 'user', key: 'blockedUsers', clean: cleanUsers },
] as const;

function renderLists(): void {
  renderBlocked(); // ボタンの「登録済み」表示を合わせる
  for (const { prefix, key } of LISTS) {
    const list = $(`${prefix}-list`);
    list.replaceChildren();
    for (const value of settings[key]) {
      const li = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = value;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `${t('ngRemove')}: ${value}`);
      remove.addEventListener('click', () => {
        settings[key] = settings[key].filter((v) => v !== value);
        // 「ブロック済み」の記録も消す(Twitchで解除した後、登録し直せば再びブロックできる)
        if (key === 'blockedUsers') void chrome.runtime.sendMessage({ type: FORGET_MESSAGE, user: value.toLowerCase() });
        renderLists();
        void persist();
      });
      li.append(label);
      if (key === 'blockedUsers' && isLoginName(value)) li.append(twitchButton(value.toLowerCase()));
      li.append(remove);
      list.append(li);
    }
  }
}

/** 開いているタブのチャットから一覧を取得する。チャットが無ければnull。 */
async function fetchBlocked(): Promise<BlockedMessage[] | null> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id === undefined) return null;
    const res = await chrome.tabs.sendMessage(tab.id, { type: GET_BLOCKED });
    return Array.isArray(res) ? res : null;
  } catch {
    return null; // 対象外のページ、または未読み込み
  }
}

let blockedShown: string | undefined;

async function refreshBlocked(): Promise<void> {
  // 操作中に行がずれて別のユーザーを登録しないよう、ポインタが一覧上にある間は更新を止める
  if ($('blocked-list').matches(':hover')) return;
  const items = await fetchBlocked();
  const json = JSON.stringify(items);
  if (json === blockedShown) return; // 変化がなければ描き直さない(スクロール位置を保つ)
  blockedShown = json;
  blockedItems = items;
  renderBlocked();
}

/** 開いているタブを再読み込みする(拡張機能の更新直後などに、非表示が効くようにする)。 */
async function reloadTab(): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id === undefined) return;
  const button = $<HTMLButtonElement>('reload');
  button.disabled = true;
  button.textContent = t('reloadDone');
  await chrome.tabs.reload(tab.id);
  setTimeout(() => {
    button.disabled = false;
    button.textContent = t('reloadButton');
  }, 2000);
}

async function init(): Promise<void> {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n!);
  });
  settings = await loadSettings();
  await initTwitch();
  render();
  renderLists();
  for (const { prefix, key, clean } of LISTS) {
    $(`${prefix}-form`).addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $<HTMLInputElement>(`${prefix}-input`);
      if (!input.value.trim()) return;
      settings[key] = clean([...settings[key], input.value]);
      input.value = '';
      renderLists();
      void persist();
    });
  }
  void refreshBlocked();
  setInterval(() => void refreshBlocked(), 2000);
  $('preset').addEventListener('change', (e) => {
    const id = (e.target as HTMLInputElement).value as PresetId;
    settings.thresholds = { ...PRESETS[id].thresholds };
    render();
    void persist();
  });
  $('reload').addEventListener('click', () => void reloadTab());
  $('reset').addEventListener('click', async () => {
    if (!confirm(t('resetConfirm'))) return;
    settings = await resetSettings();
    render();
    renderLists();
    flash(t('resetDone'));
  });
}

void init();
