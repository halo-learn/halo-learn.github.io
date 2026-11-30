import { useState } from 'react';
import logoUrl from '../assets/logo.svg';
import { CourseSwitch } from '../components/CourseSwitch';
import { ProfileFields } from '../components/ProfileFields';
import { localize, useLang, type Lang } from '../i18n/LangContext';
import { COURSE, COURSE_ORDER, COURSES, setCourse, type CourseId } from '../lib/course';
import { useProgress } from '../state/ProgressContext';
import { BetaPill, isBeta } from '../components/BetaPill';

/** Each course's first lesson: a new learner goes straight into it after the welcome. */
const FIRST_LESSON: Record<CourseId, string> = { pl: 'u1-L1', cnr: 'm1-L1', en: 'e1-L1', he: 'h0-L1' };

/**
 * First-run screen.
 * Step 1: choose the interface and learning language: Hebrew, English, Polish or Montenegrin.
 * Step 2: the language to learn (Polish or Montenegrin for Hebrew / English speakers, English for
 *         Hebrew, Polish and Montenegrin speakers, Hebrew for English, Polish and Montenegrin
 *         speakers), then speaker gender and (optional) first name, so
 *         gendered phrases match the learner.
 * Everything is saved only at the end, because saving the language closes the welcome screen; a
 * course other than the loaded one reloads the page into it (the profile carries over).
 */
export function Welcome() {
  const { setLang } = useLang();
  const { state, setProfile } = useProgress();
  const [chosen, setChosen] = useState<Lang | null>(null);
  const [course, setCourseChoice] = useState<CourseId>(COURSE);

  const options: { lang: Lang; title: string; sub: string; dir: 'rtl' | 'ltr' }[] = [
    { lang: 'he', title: 'לדוברי עברית', sub: 'ללמוד פולנית, מונטנגרית או אנגלית', dir: 'rtl' },
    { lang: 'en', title: 'For English speakers', sub: 'Learn Polish, Montenegrin or Hebrew', dir: 'ltr' },
    { lang: 'pl', title: 'Dla mówiących po polsku', sub: 'Ucz się angielskiego lub hebrajskiego', dir: 'ltr' },
    { lang: 'cnr', title: 'Za govornike crnogorskog', sub: 'Učite engleski ili hebrejski', dir: 'ltr' },
  ];

  /** Polish and Montenegrin speakers learn English: a course not taught in the chosen language is swapped for one that is. */
  const choose = (l: Lang) => {
    setChosen(l);
    if (!COURSES[course].uiLangs.includes(l)) setCourseChoice(COURSE_ORDER.find((id) => COURSES[id].uiLangs.includes(l)) ?? course);
  };

  // A new learner goes straight into the first lesson; leaving it shows the map.
  const start = (l: Lang) => {
    setCourse(course, false);
    if (course !== COURSE || !Object.keys(state.lessons).length) location.hash = `#/lesson/${FIRST_LESSON[course]}`;
    setLang(l);
    if (course !== COURSE) location.reload();
  };

  if (chosen) {
    const t = (he: string, en: string) => localize({ he, en }, chosen);
    return (
      <div dir={chosen === 'he' ? 'rtl' : 'ltr'} className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-slate-50 px-6 py-10">
        <img src={logoUrl} alt="" className="size-16 rounded-2xl shadow" />
        <div className="text-center">
          <p className="font-serif text-3xl font-semibold text-slate-900">{t('נעים להכיר!', 'Nice to meet you!')}</p>
          <p className="polish text-slate-500" dir={COURSES[course].dir} lang={COURSES[course].htmlLang}>
            {COURSES[course].niceToMeet}
          </p>
        </div>
        <div className="w-full max-w-md space-y-2">
          <p className="text-sm font-bold text-slate-800">{t('מה תרצו ללמוד?', 'What would you like to learn?')}</p>
          <CourseSwitch lang={chosen} value={course} onChange={setCourseChoice} />
          {(isBeta(course) || isBeta(chosen)) && (
            <p className="text-xs leading-relaxed text-slate-500" data-testid="welcome-beta-note">
              {t(
                'בטא: את הטקסטים בפולנית ובמונטנגרית עוד לא בדק דובר ילידי. מצאתם טעות? ספרו לנו דרך "אודות".',
                'Beta: the Polish and Montenegrin texts are not yet checked by a native speaker. Found a mistake? Tell us through "About".',
              )}
            </p>
          )}
        </div>
        <div className="w-full max-w-md rounded-2xl bg-white p-5 ring-1 ring-slate-200">
          <ProfileFields lang={chosen} profile={state.profile} onChange={setProfile} course={COURSES[course]} />
        </div>
        <div className="grid w-full max-w-md gap-2">
          <button
            type="button"
            onClick={() => start(chosen)}
            className="btn-primary py-4 text-base"
          >
            {t('לשיעור הראשון', 'To the first lesson')}
          </button>
          <button type="button" onClick={() => setChosen(null)} className="text-sm text-slate-500 underline">
            {t('חזרה לבחירת שפה', 'Back to language choice')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-slate-50 px-6 py-10 text-center">
      <img src={logoUrl} alt="" className="size-20 rounded-3xl shadow-lg" />
      <div className="space-y-1">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900" dir="ltr" lang="en">
          Halo
        </h1>
        <p className="text-slate-700" dir="rtl" lang="he">
          פולנית, מונטנגרית, אנגלית ועברית – מאפס
        </p>
        <p className="text-sm text-slate-500" dir="ltr" lang="en">
          Polish, Montenegrin, English and Hebrew – from zero
        </p>
      </div>
      <p className="w-full max-w-md rounded-2xl bg-white px-3 py-2.5 text-sm leading-relaxed text-slate-700 ring-1 ring-slate-200" data-testid="welcome-trust">
        <span dir="rtl" lang="he" className="block">חינם · בלי חשבון · בלי פרסומות · ההתקדמות נשמרת רק בטלפון שלכם</span>
        <span dir="ltr" lang="en" className="block text-slate-500">Free · no account · no ads · your progress stays on your phone</span>
        <a href="#/about" className="mt-1 inline-block min-h-8 font-semibold text-brand-700 underline underline-offset-2">
          אודות ופרטיות · About &amp; privacy
        </a>
      </p>
      <div className="grid w-full max-w-md gap-3">
        {options.map((o) => (
          <button
            key={o.lang}
            type="button"
            dir={o.dir}
            onClick={() => choose(o.lang)}
            data-testid={`welcome-${o.lang}`}
            className="rounded-2xl bg-white p-5 text-start ring-1 ring-slate-200 transition hover:ring-slate-900 active:scale-[0.99]"
          >
            <span className="flex items-center gap-2 text-xl font-bold text-slate-900">
              {o.title}
              {isBeta(o.lang) && <BetaPill lang={o.lang} />}
            </span>
            <span className="mt-0.5 block text-sm text-slate-500">{o.sub}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
