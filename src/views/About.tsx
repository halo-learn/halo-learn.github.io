import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Heart, Lock, MessageSquareWarning, Send } from 'lucide-react';
import logoUrl from '../assets/logo.svg';
import { LOCALES, useLang } from '../i18n/LangContext';
import { versionLabel } from '../lib/pwaUpdate';

/** Where people report a mistake or suggest something: the project's public issue page. */
export const FEEDBACK_URL = 'https://github.com/halo-learn/halo-learn.github.io/issues';

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5 rounded-2xl bg-white p-4 ring-1 ring-slate-200/80">
      <h2 className="flex items-center gap-2 font-bold text-slate-900">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * About and privacy: what Halo is, that it is free with no account or ads, what stays on the phone and
 * what leaves it (speech recognition, the natural voice, translation, vowel marks, the conversation
 * partner), where to report a mistake, and the licences. Reachable before choosing a language.
 */
export function About({ onBack }: { onBack: () => void }) {
  const { tr, lang } = useLang();
  const Back = lang === 'he' ? ArrowRight : ArrowLeft;
  const p = 'text-sm leading-relaxed text-slate-700';

  return (
    <main className="pt-safe min-h-dvh bg-slate-50" data-testid="about">
      <div className="mx-auto max-w-2xl space-y-3 px-4 py-4 pb-12">
        <button type="button" onClick={onBack} className="flex min-h-11 items-center gap-1.5 rounded-xl px-2 font-semibold text-brand-700 hover:bg-white">
          <Back className="size-5" aria-hidden /> {tr('חזרה', 'Back')}
        </button>
        <div className="flex items-center gap-3">
          <img src={logoUrl} alt="" className="size-12 rounded-2xl" />
          <div>
            <h1 className="text-2xl font-black text-slate-900">{tr('אודות ופרטיות', 'About and privacy')}</h1>
            <p className="text-sm text-slate-500" dir="ltr">
              Halo · {versionLabel(LOCALES[lang])}
            </p>
          </div>
        </div>

        <Section icon={<Heart className="size-5 text-rose-500" aria-hidden />} title={tr('חינם לתמיד', 'Free for good')}>
          <p className={p}>
            {tr(
              'בלי חשבון, בלי פרסומות ובלי תשלום. Halo נבנתה על ידי לומד אחד שרצה ללמוד שפות בלי מנוי, ונפתחה לכולם.',
              'No account, no ads and no payment. Halo was built by one learner who wanted to learn languages without a subscription, and is open to everyone.',
            )}
          </p>
        </Section>

        <Section icon={<Lock className="size-5 text-emerald-600" aria-hidden />} title={tr('מה נשמר, ואיפה', 'What is kept, and where')}>
          <p className={p}>
            {tr(
              'ההתקדמות, המילים שלכם וההגדרות נשמרים רק בטלפון הזה. אין לנו עותק שלהם. כדי לא לאבד אותם: הגדרות ← הורד קובץ גיבוי.',
              'Your progress, your words and your settings are kept only on this phone. We have no copy. To keep them safe: Settings → Download backup.',
            )}
          </p>
        </Section>

        <Section icon={<Send className="size-5 text-brand-600" aria-hidden />} title={tr('מה יוצא מהטלפון, ולאן', 'What leaves your phone, and where to')}>
          <ul className="space-y-2" data-testid="about-data">
            <li className={p}>
              <strong>{tr('כשמדברים:', 'When you speak:')}</strong>{' '}
              {tr('הדפדפן שולח את הקול ל-Google (ב-Chrome) או ל-Apple (ב-Safari) כדי לזהות את המילים.', 'your browser sends your voice to Google (in Chrome) or Apple (in Safari) to recognize the words.')}
            </li>
            <li className={p}>
              <strong>{tr('קול טבעי:', 'Natural voice:')}</strong>{' '}
              {tr('משפט בלי הקלטה מוכנה נשלח לשרת הקול של Halo, שמקריא אותו בקולות של Microsoft.', "a sentence with no ready recording goes to Halo's voice server, which reads it in Microsoft's voices.")}
            </li>
            <li className={p}>
              <strong>{tr('"איך אומרים?":', '"How do I say…?":')}</strong>{' '}
              {tr('הטקסט שהקלדתם נשלח לתרגום ב-MyMemory. בקורס העברית, מילים בלי ניקוד נשלחות ל-Dicta.', 'the text you type is sent to MyMemory for translation. In the Hebrew course, words without vowel marks go to Dicta.')}
            </li>
            <li className={p}>
              <strong>{tr('שיחה חופשית (18+):', 'Free conversation (18+):')}</strong>{' '}
              {tr('השיחה נשלחת ל-Google Gemini. Google עשויה להשתמש בה ולקרוא אותה, ולכן לא כדאי לכתוב בה פרטים אישיים. השם שלכם לא נשלח.', 'the conversation is sent to Google Gemini. Google may use and read it, so avoid personal details. Your name is not sent.')}
            </li>
          </ul>
        </Section>

        <Section icon={<MessageSquareWarning className="size-5 text-amber-600" aria-hidden />} title={tr('מצאתם טעות? יש רעיון?', 'Found a mistake? Have an idea?')}>
          <p className={p}>
            {tr(
              'את הטקסטים בפולנית ובמונטנגרית עוד לא בדק דובר ילידי, ולכן הם מסומנים "בטא". כל תיקון עוזר.',
              'The Polish and Montenegrin texts are not yet checked by a native speaker, so they are marked "beta". Every correction helps.',
            )}
          </p>
          <a href={FEEDBACK_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-brand-700 underline underline-offset-2" data-testid="about-feedback">
            {tr('לכתוב לנו (בעמוד הפרויקט ב-GitHub)', "Write to us (on the project's GitHub page)")}
          </a>
        </Section>

        <p className="px-1 text-xs leading-relaxed text-slate-500">
          {tr('תמונות: Microsoft Fluent Emoji, רישיון MIT · קולות: Microsoft Edge · ניקוד: Dicta · תרגום: MyMemory', 'Pictures: Microsoft Fluent Emoji, MIT licence · Voices: Microsoft Edge · Vowel marks: Dicta · Translation: MyMemory')}
        </p>
      </div>
    </main>
  );
}
