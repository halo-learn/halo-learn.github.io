import { Check } from 'lucide-react';
import { localize, type Lang } from '../i18n/LangContext';
import { COURSE, COURSE_ORDER, COURSES, setCourse, type CourseId } from '../lib/course';
import { BetaPill, isBeta } from './BetaPill';

/** What each course honestly offers: survival phrases, not the whole language. */
const PROMISE: Record<CourseId, { he: string; en: string; pl?: string; cnr?: string }> = {
  pl: { he: 'כ-100 ביטויים לטיול ולשבועות הראשונים', en: 'About 100 phrases for a trip and your first weeks' },
  cnr: { he: 'כ-100 ביטויים לטיול ולשבועות הראשונים', en: 'About 100 phrases for a trip and your first weeks' },
  en: { he: 'אנגלית מדוברת ליום-יום ולנסיעות', en: 'Spoken English for every day and for travel', pl: 'Angielski na co dzień i w podróży', cnr: 'Engleski za svaki dan i za putovanja' },
  he: { he: 'מהאלף-בית ועד ביטויים לטיול', en: 'From the alphabet to phrases for a trip', pl: 'Od alfabetu do zwrotów na wyjazd', cnr: 'Od alfabeta do izraza za putovanje' },
};

/**
 * Choice of the language to learn. "cards" for the welcome screen and Settings, "pills" for the map.
 * Without onChange the switch takes effect at once (the page reloads into the chosen course).
 * Only courses taught in the interface language are offered (Polish and Montenegrin speakers learn English).
 */
export function CourseSwitch({
  lang,
  value = COURSE,
  onChange,
  variant = 'cards',
}: {
  lang: Lang;
  value?: CourseId;
  onChange?: (id: CourseId) => void;
  variant?: 'cards' | 'pills';
}) {
  const pick = (id: CourseId) => (onChange ? onChange(id) : setCourse(id));
  const ORDER = COURSE_ORDER.filter((id) => COURSES[id].uiLangs.includes(lang) || id === value);

  if (variant === 'pills') {
    return (
      <div className="inline-flex rounded-xl bg-slate-100 p-0.5 text-xs font-semibold ring-1 ring-slate-200/80" dir="ltr" role="group" aria-label={localize({ he: 'שפת לימוד', en: 'Course language', pl: 'Język kursu', cnr: 'Jezik kursa' }, lang)}>
        {ORDER.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => id !== value && pick(id)}
            aria-pressed={id === value}
            data-testid={`course-pill-${id}`}
            className={`relative flex items-center gap-1.5 rounded-[0.625rem] px-2.5 py-1.5 transition after:absolute after:inset-x-0 after:-inset-y-2 ${id === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <span className="h-2.5 w-3.5 shrink-0 rounded-[3px] ring-1 ring-black/10" style={{ background: COURSES[id].flag }} aria-hidden />
            {COURSES[id].name.native}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={localize({ he: 'מה תרצו ללמוד?', en: 'What would you like to learn?' }, lang)}>
      {ORDER.map((id) => {
        const c = COURSES[id];
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            data-testid={`course-${id}`}
            onClick={() => !on && pick(id)}
            className={`flex items-center gap-3 rounded-2xl p-3.5 text-start text-slate-900 transition ${on ? 'bg-brand-50 ring-2 ring-brand-600' : 'bg-white ring-1 ring-slate-200 hover:ring-slate-400'}`}
          >
            <span className="h-6 w-8 shrink-0 rounded-md ring-1 ring-black/10" style={{ background: COURSES[id].flag }} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="polish block text-lg leading-tight font-semibold" dir="ltr" lang={c.htmlLang}>
                  {c.name.native}
                </span>
                {isBeta(id) && <BetaPill lang={lang} />}
              </span>
              <span className="block text-xs text-slate-500">
                {localize(c.name, lang)} · {localize(PROMISE[id], lang)}
              </span>
            </span>
            {on && (
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-600 text-white">
                <Check className="size-4" strokeWidth={3} aria-hidden />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
