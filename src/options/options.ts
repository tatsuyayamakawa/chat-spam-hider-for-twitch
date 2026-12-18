import {
  loadSettings, matchPreset, PRESETS, resetSettings, saveSettings, THRESHOLD_RANGE, type PresetId,
  type Detectors, type Settings, type Thresholds,
} from '../shared/settings';

interface NumField { key: keyof Thresholds; label: string; unit: string }
interface Rule { key: keyof Detectors; title: string; desc: string; fields: NumField[] }

const RULES: Rule[] = [
  { key: 'repeatPhrase', title: '同じ文章の繰り返し', desc: '「こんにちは！こんにちは！こんにちは！」のように、文章全体が繰り返しのもの。',
    fields: [{ key: 'phraseRepeat', label: '繰り返し回数', unit: '回以上' }] },
  { key: 'repeatWord', title: '同じ単語の繰り返し', desc: '空白で区切られた同じ単語が多いもの。間に別の単語が挟まっていても対象。',
    fields: [{ key: 'wordRepeat', label: '繰り返し回数', unit: '回以上' }] },
  { key: 'repeatChar', title: '同じ文字・記号の連続', desc: '「ｗｗｗｗｗｗｗｗ」「！！！！！！！！」など、本文の大半が同じ文字のもの。「きたああああ」のように声を伸ばす表現は、指定の2倍の長さから対象にします。',
    fields: [{ key: 'charRun', label: '連続する文字数', unit: '文字以上' }] },
  { key: 'repeatDense', title: '部分的な繰り返し', desc: '「ふーくん頑張れふーくん♥ふーくん頑張れ…」のように、同じ語句を何度も並べた長いコメント。全体が同じ繰り返しでなくても、内容の重複が多ければ対象。',
    fields: [{ key: 'denseRatioPct', label: '重複の割合', unit: '%以上' }] },
  { key: 'emoteRepeat', title: '同じスタンプの繰り返し', desc: '同じスタンプ(エモート)が何度も入っているもの。',
    fields: [{ key: 'emoteRepeat', label: '同じスタンプの数', unit: '個以上' }] },
  { key: 'emoteVariety', title: '異なるスタンプの大量投稿', desc: '種類の違うスタンプを大量に並べたもの。',
    fields: [{ key: 'emoteVarietyKinds', label: 'スタンプの種類数', unit: '種類以上' }] },
  { key: 'emoteFlood', title: 'スタンプの大量投稿', desc: '1つのコメントに含まれるスタンプの総数が多いもの。',
    fields: [{ key: 'emoteMax', label: 'スタンプ数の上限', unit: '個以上' }] },
  { key: 'mixedRepeat', title: '文章とスタンプの繰り返し', desc: '「こんにちは Kappa こんにちは Kappa …」のように、並びごと繰り返しているもの。',
    fields: [{ key: 'mixedRepeat', label: '繰り返し回数', unit: '回以上' }] },
  { key: 'userBurst', title: '同一ユーザーの連投', desc: '同じ人が短時間に同じ内容を投稿したとき、規定回数目から非表示にします。',
    fields: [
      { key: 'userBurstCount', label: '同じ内容の投稿回数', unit: '回目から' },
      { key: 'userBurstWindowSec', label: '判定する時間', unit: '秒以内' },
    ] },
];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
let settings: Settings;
let statusTimer: number | undefined;

function flash(msg: string): void {
  const el = $('status');
  el.textContent = msg;
  clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => { el.textContent = ''; }, 2000);
}

async function persist(): Promise<void> {
  await saveSettings(settings);
  flash('保存しました');
}

function renderPreset(): void {
  const sel = $<HTMLSelectElement>('preset');
  sel.replaceChildren();
  for (const id of Object.keys(PRESETS) as PresetId[]) sel.append(new Option(PRESETS[id].label, id));
  const cur = matchPreset(settings.thresholds);
  if (cur === null) sel.append(new Option('カスタム(個別に調整済み)', 'custom'));
  sel.value = cur ?? 'custom';
}

function render(): void {
  renderPreset();
  $<HTMLInputElement>('enabled').checked = settings.enabled;
  document.body.classList.toggle('is-off', !settings.enabled);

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
      void persist();
    });
    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = rule.title;
    head.append(cb, title);

    const desc = document.createElement('p');
    desc.className = 'desc';
    desc.textContent = rule.desc;

    const fields = document.createElement('div');
    fields.className = 'fields';
    for (const f of rule.fields) {
      const { min, max } = THRESHOLD_RANGE[f.key];
      const wrap = document.createElement('label');
      wrap.className = 'field';
      const name = document.createElement('span');
      name.textContent = f.label;
      const input = document.createElement('input');
      input.type = 'number';
      input.min = String(min);
      input.max = String(max);
      input.step = '1';
      input.value = String(settings.thresholds[f.key]);
      input.title = `${min}〜${max}`;
      input.addEventListener('change', () => {
        const n = Math.round(Number(input.value));
        const v = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : settings.thresholds[f.key];
        input.value = String(v); // 範囲外・空欄は補正して表示を揃える
        settings.thresholds[f.key] = v;
        renderPreset();
        void persist();
      });
      const unit = document.createElement('span');
      unit.className = 'unit';
      unit.textContent = f.unit;
      wrap.append(name, input, unit);
      fields.append(wrap);
    }

    row.classList.toggle('off', !settings.detectors[rule.key]);
    row.append(head, desc, fields);
    list.append(row);
  }
}

async function init(): Promise<void> {
  // ツールバーアイコンのポップアップとして開かれたときは、コンパクト表示にする
  if (new URLSearchParams(location.search).has('popup')) document.body.classList.add('popup');
  settings = await loadSettings();
  render();
  $<HTMLInputElement>('enabled').addEventListener('change', (e) => {
    settings.enabled = (e.target as HTMLInputElement).checked;
    document.body.classList.toggle('is-off', !settings.enabled);
    void persist();
  });
  $<HTMLSelectElement>('preset').addEventListener('change', (e) => {
    const id = (e.target as HTMLSelectElement).value;
    if (id === 'custom') return;
    settings.thresholds = { ...PRESETS[id as PresetId].thresholds };
    render();
    void persist();
  });
  $('reset').addEventListener('click', async () => {
    if (!confirm('すべての設定を初期状態に戻します。よろしいですか?')) return;
    settings = await resetSettings();
    render();
    flash('初期化しました');
  });
}

void init();
