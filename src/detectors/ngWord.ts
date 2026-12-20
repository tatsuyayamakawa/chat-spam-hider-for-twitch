import { normalize } from './normalize';

/** 全角半角・大文字小文字を区別せず、いずれかのNGワードを含むか。 */
export function containsNgWord(body: string, words: string[]): boolean {
  if (words.length === 0) return false;
  const target = normalize(body);
  return words.some((w) => {
    const key = normalize(w);
    return key !== '' && target.includes(key);
  });
}
