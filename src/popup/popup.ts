import {
  loadSettings, matchPreset, PRESETS, resetSettings, saveSettings, THRESHOLD_RANGE,
  type PresetId, type Settings,
} from '../shared/settings';
import { RULES } from './rules';

/** 表示言語はChromeの表示言語に従う(_locales/ja, _locales/en。該当なしは en)。 */
const t = (key: string): string => chrome.i18n.getMessage(key) || key;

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
  flash(t('saved'));
}

const PRESET_LABEL: Record<PresetId, string> = {
  loose: 'presetLoose', standard: 'presetStandard', strict: 'presetStrict',
};

function renderPreset(): void {
  const sel = $<HTMLSelectElement>('preset');
  sel.replaceChildren();
  for (const id of Object.keys(PRESETS) as PresetId[]) sel.append(new Option(t(PRESET_LABEL[id]), id));
  const cur = matchPreset(settings.thresholds);
  if (cur === null) sel.append(new Option(t('presetCustom'), 'custom'));
  sel.value = cur ?? 'custom';
}

function render(): void {
  renderPreset();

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

async function init(): Promise<void> {
  document.documentElement.lang = chrome.i18n.getUILanguage();
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n!);
  });
  settings = await loadSettings();
  render();
  $<HTMLSelectElement>('preset').addEventListener('change', (e) => {
    const id = (e.target as HTMLSelectElement).value;
    if (id === 'custom') return;
    settings.thresholds = { ...PRESETS[id as PresetId].thresholds };
    render();
    void persist();
  });
  $('reset').addEventListener('click', async () => {
    if (!confirm(t('resetConfirm'))) return;
    settings = await resetSettings();
    render();
    flash(t('resetDone'));
  });
}

void init();
