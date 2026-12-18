/** 設定。フェーズ5でChrome Storage連携を追加する。現状はデフォルト値のみ。 */
export interface Settings {
  enabled: boolean;
  detectors: {
    repeatPhrase: boolean; // 同じ文章の繰り返し(A-1/A-4)
    repeatWord: boolean; // 同じ単語の繰り返し(A-2)
    repeatChar: boolean; // 同じ文字・記号の連続(A-3)
  };
  thresholds: {
    phraseRepeat: number; // 文章がN回以上繰り返されたら検知
    wordRepeat: number; // 同一単語がN回以上
    charRun: number; // 同一文字がN個以上連続
  };
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  detectors: { repeatPhrase: true, repeatWord: true, repeatChar: true },
  thresholds: { phraseRepeat: 3, wordRepeat: 4, charRun: 8 },
};
