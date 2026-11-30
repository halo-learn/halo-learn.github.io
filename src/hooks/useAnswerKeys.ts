import { useEffect, useRef, type RefObject } from 'react';

/** True while the learner is typing: digits and Enter then belong to the text field. */
function typing(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
}

/**
 * Answering from the keyboard on a computer, as in other language apps: 1–9 picks the nth answer
 * (a button marked data-choice) and Enter presses the step's main button (the first button in
 * StepAction, when it is enabled). `onEnter` runs first and returns true when it handled the key.
 * The number badges on the answers come from index.css, only where there is a mouse.
 */
export function useAnswerKeys(scope?: RefObject<HTMLElement | null>, onEnter?: () => boolean) {
  const enter = useRef(onEnter);
  enter.current = onEnter;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.repeat || typing(e.target)) return;
      const root: ParentNode | null = scope ? scope.current : document;
      if (!root) return;
      if (/^[1-9]$/.test(e.key)) {
        const choice = root.querySelectorAll<HTMLButtonElement>('[data-choice]')[Number(e.key) - 1];
        if (choice && !choice.disabled) {
          e.preventDefault();
          choice.click();
        }
        return;
      }
      if (e.key !== 'Enter') return;
      // A focused button or link already answers Enter by itself.
      if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
      if (enter.current?.()) {
        e.preventDefault();
        return;
      }
      const main = root.querySelector<HTMLButtonElement>('[data-testid=step-action] button');
      if (main && !main.disabled) {
        e.preventDefault();
        main.click();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scope]);
}
