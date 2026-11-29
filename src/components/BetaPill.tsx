import { localize, type Lang } from '../i18n/LangContext';

/** Polish and Montenegrin texts – the courses and the interface – are not yet checked by a native speaker. */
export const isBeta = (id: string) => id === 'pl' || id === 'cnr';

/** "Beta" mark next to a course or interface that a native speaker has not checked yet. */
export function BetaPill({ lang, className = '' }: { lang: Lang; className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full bg-amber-100 px-1.5 py-px align-middle text-[11px] leading-4 font-bold text-amber-800 ${className}`}
      title={localize({ he: 'עוד לא נבדק בידי דובר ילידי', en: 'Not yet checked by a native speaker' }, lang)}
      data-testid="beta-pill"
    >
      {localize({ he: 'בטא', en: 'beta' }, lang)}
    </span>
  );
}
