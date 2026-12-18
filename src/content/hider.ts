const CLASS = 'tsh-hidden';

/** DOMは削除せず、CSSクラス付与のみで隠す。理由はデバッグ用に属性へ残す。 */
export function hideRow(row: HTMLElement, reason: string): void {
  row.classList.add(CLASS);
  row.dataset.tshReason = reason;
}

export function showAll(): void {
  document.querySelectorAll<HTMLElement>(`.${CLASS}`).forEach((el) => {
    el.classList.remove(CLASS);
    delete el.dataset.tshReason;
  });
}
