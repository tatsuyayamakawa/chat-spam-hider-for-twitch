/** 設定。フェーズ5でChrome Storage連携を追加する。現状はデフォルト値のみ。 */
export interface Settings {
  enabled: boolean;
  detectors: {
    repeatPhrase: boolean; // 同じ文章の繰り返し(A-1/A-4)
    repeatWord: boolean; // 同じ単語の繰り返し(A-2)
    repeatChar: boolean; // 同じ文字・記号の連続(A-3)
    emoteRepeat: boolean; // 同じスタンプの繰り返し(B-1)
    emoteVariety: boolean; // 異なるスタンプの大量投稿(B-2)
    emoteFlood: boolean; // スタンプの大量投稿(B-3)
    mixedRepeat: boolean; // 文章とスタンプの繰り返し(A-5)
    userBurst: boolean; // 同一ユーザーの連投(C)
  };
  thresholds: {
    phraseRepeat: number; // 文章がN回以上繰り返されたら検知
    wordRepeat: number; // 同一単語がN回以上
    charRun: number; // 同一文字がN個以上連続
    emoteRepeat: number; // 同一スタンプがN回以上
    emoteVarietyKinds: number; // 異なるスタンプがN種類以上
    emoteMax: number; // コメント内のスタンプ総数がN個以上
    mixedRepeat: number; // 文章+スタンプの並びがN回以上繰り返し
    userBurstCount: number; // 同一ユーザーが同じ内容をN回以上投稿(N回目から非表示)
    userBurstWindowSec: number; // 連投とみなす時間窓(秒)
  };
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  detectors: {
    repeatPhrase: true, repeatWord: true, repeatChar: true,
    emoteRepeat: true, emoteVariety: true, emoteFlood: true, mixedRepeat: true, userBurst: true,
  },
  thresholds: {
    phraseRepeat: 3, wordRepeat: 4, charRun: 8,
    emoteRepeat: 5, emoteVarietyKinds: 6, emoteMax: 10, mixedRepeat: 3,
    userBurstCount: 3, userBurstWindowSec: 30,
  },
};
