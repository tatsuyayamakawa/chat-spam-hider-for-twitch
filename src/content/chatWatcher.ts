import { SEL } from './selectors';

type Handler = (messageEl: Element, rowEl: HTMLElement) => void;

/**
 * チャットコンテナを待ち受け、新着コメントだけをhandlerへ渡す。
 * SPA遷移でコンテナが差し替わったら自動で張り直す。
 */
export function watchChat(handler: Handler, onReset?: () => void): () => void {
  let container: Element | null = null;
  let chatObserver: MutationObserver | null = null;
  const seen = new WeakSet<Element>();

  const handleRow = (row: Element) => {
    if (!(row instanceof HTMLElement) || seen.has(row)) return;
    seen.add(row);
    const msg = row.matches(SEL.message) ? row : row.querySelector(SEL.message);
    if (msg) handler(msg, row);
  };

  const attach = (el: Element) => {
    if (container) onReset?.(); // 別のチャットに切り替わった
    chatObserver?.disconnect();
    container = el;
    chatObserver = new MutationObserver((records) => {
      for (const r of records) r.addedNodes.forEach((n) => n.nodeType === 1 && handleRow(n as Element));
    });
    chatObserver.observe(el, { childList: true });
  };

  // コンテナの出現・差し替え検知。コールバックはquerySelector1回のみで軽量。
  const rootObserver = new MutationObserver(() => {
    const el = document.querySelector(SEL.container);
    if (el && el !== container) attach(el);
    else if (!el && container) {
      chatObserver?.disconnect();
      container = null;
      onReset?.();
    }
  });
  rootObserver.observe(document.body, { childList: true, subtree: true });
  const first = document.querySelector(SEL.container);
  if (first) attach(first);

  return () => {
    rootObserver.disconnect();
    chatObserver?.disconnect();
  };
}
