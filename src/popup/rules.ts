import type { Detectors, Thresholds } from '../shared/settings';

/** 画面に出す検知ルールの定義。文言は _locales の rule_<key>_title / _desc、field_<key>_label / _unit。 */
export interface Rule {
  key: keyof Detectors;
  fields: (keyof Thresholds)[];
}

export const RULES: Rule[] = [
  { key: 'repeatPhrase', fields: ['phraseRepeat'] },
  { key: 'repeatWord', fields: ['wordRepeat'] },
  { key: 'repeatChar', fields: ['charRun'] },
  { key: 'repeatDense', fields: ['denseRatioPct'] },
  { key: 'emoteRepeat', fields: ['emoteRepeat'] },
  { key: 'emoteVariety', fields: ['emoteVarietyKinds'] },
  { key: 'emoteFlood', fields: ['emoteMax'] },
  { key: 'mixedRepeat', fields: ['mixedRepeat'] },
  { key: 'userBurst', fields: ['userBurstCount', 'userBurstWindowSec'] },
  { key: 'asciiArt', fields: ['aaChars'] },
];

/** popup.html の data-i18n で使う固定キー、およびコードから直接参照するキー。 */
export const STATIC_KEYS = [
  'pageTitle', 'rulesTitle', 'reloadHint', 'reloadButton', 'reloadDone', 'presetLooseSub', 'presetStandardSub', 'presetStrictSub', 'presetLabel', 'presetDesc',
  'presetLoose', 'presetStandard', 'presetStrict', 'presetCustom',
  'resetButton', 'resetConfirm', 'saved', 'resetDone',
  'ngTitle', 'ngDesc', 'ngAdd', 'ngRemove', 'rule_ngWord_title',
  'userTitle', 'twitchBlock', 'twitchBlocked', 'twitchDisconnect', 'twitchDisconnectConfirm', 'twitchLinked', 'twitchUnblockGuide',
  'twitchResult_ok', 'twitchResult_cancelled', 'twitchResult_notFound', 'twitchResult_failed', 'userQuickAdd', 'userQuickAddDone', 'wordQuickAdd', 'wordQuickAddDone', 'userDesc', 'rule_blockedUser_title',
  'blockedTitle', 'blockedDesc', 'blockedEmpty', 'blockedUnavailable',
] as const;

/** コードが参照する全メッセージキー(ja/en の整合性テストに使う)。 */
export function allMessageKeys(): string[] {
  const keys: string[] = [...STATIC_KEYS];
  for (const r of RULES) {
    keys.push(`rule_${r.key}_title`, `rule_${r.key}_desc`);
    for (const f of r.fields) keys.push(`field_${f}_label`, `field_${f}_unit`);
  }
  return keys;
}
