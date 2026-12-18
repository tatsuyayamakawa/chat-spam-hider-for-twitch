import type { ParsedMessage, Token } from '../detectors/types';
import { SEL } from './selectors';

const EMOTE_ID_RE = /\/emoticons\/v2\/([^/]+)\//;

/** コメント要素(.chat-line__message)をParsedMessageへ変換。通常コメント以外はnull。 */
export function parseMessage(el: Element): ParsedMessage | null {
  const user = el.getAttribute(SEL.userAttr);
  const body = el.querySelector(SEL.messageBody);
  if (!user || !body) return null;

  const tokens: Token[] = [];
  const emoteIds: string[] = [];
  let text = '';

  const walk = (node: Element) => {
    for (const child of Array.from(node.children)) {
      if (child.matches(SEL.textFragment)) {
        const v = child.textContent ?? '';
        tokens.push({ kind: 'text', value: v });
        text += v;
        continue;
      }
      const img = child.matches(SEL.emoteImg) ? child : child.querySelector(SEL.emoteImg);
      if (img) {
        const name = img.getAttribute('alt') ?? '';
        const m = EMOTE_ID_RE.exec(img.getAttribute('src') ?? '');
        // 公式以外(7TV/BTTV等)でIDが取れない場合は名前で代用する
        const id = m ? m[1] : `name:${name}`;
        tokens.push({ kind: 'emote', id, name });
        emoteIds.push(id);
        continue;
      }
      walk(child);
    }
  };
  walk(body);

  return { userKey: user.toLowerCase(), tokens, text, emoteIds, receivedAt: Date.now() };
}
