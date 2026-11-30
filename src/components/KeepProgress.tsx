import { useState, useSyncExternalStore } from 'react';
import { Download, MonitorDown, Share, ShieldCheck } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { backupDue, homeScreenDone, homeScreenDue, homeScreenLater, saveBackup, snoozeBackup } from '../lib/keepProgress';
import { canInstall, installDue, installLater, promptInstall, subscribeInstall } from '../lib/install';
import { useProgress } from '../state/ProgressContext';

/**
 * Reminders on the map that keep the learner's progress safe: on an iPhone in Safari, add Halo to the
 * Home Screen (Safari clears a site's data after a week away); where the browser offers it (Android,
 * computers), install Halo as an app; everywhere, save a backup once a month after a few lessons.
 * Each can be put off.
 */
export function KeepProgress() {
  const { tr } = useLang();
  const { state, exportJson } = useProgress();
  const [, refresh] = useState(0);
  const lessons = Object.keys(state.lessons).length;
  const bump = () => refresh((n) => n + 1);
  const installable = useSyncExternalStore(subscribeInstall, canInstall, () => false);

  if (lessons > 0 && homeScreenDue()) {
    return (
      <section className="space-y-2.5 rounded-3xl bg-white p-4 shadow-sm ring-[1.5px] ring-emerald-200" data-testid="keep-home-screen">
        <p className="flex items-center gap-2.5 font-bold text-slate-900">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          {tr('שמרו על ההתקדמות', 'Keep your progress safe')}
        </p>
        <p className="text-sm leading-relaxed text-slate-700">
          {tr(
            'באייפון, Safari מוחק נתונים של אתר שלא נכנסו אליו שבוע. כשמוסיפים את Halo למסך הבית, ההתקדמות נשמרת והאפליקציה נפתחת כמו כל אפליקציה.',
            'On an iPhone, Safari deletes the data of a site you have not opened for a week. Add Halo to your Home Screen and your progress stays, and it opens like any app.',
          )}
        </p>
        <ol className="list-inside list-decimal space-y-0.5 text-sm text-slate-800">
          <li>
            {tr('לחצו על כפתור השיתוף', 'Tap the Share button')} <Share className="inline size-4 align-text-bottom text-brand-600" aria-hidden />
          </li>
          <li>{tr('בחרו "הוספה למסך הבית"', 'Choose "Add to Home Screen"')}</li>
          <li>{tr('לחצו "הוסף"', 'Tap "Add"')}</li>
        </ol>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => (homeScreenDone(), bump())} className="min-h-12 rounded-xl bg-emerald-600 font-bold text-white">
            {tr('עשיתי את זה', 'Done')}
          </button>
          <button type="button" onClick={() => (homeScreenLater(), bump())} className="min-h-12 rounded-xl bg-slate-50 font-semibold text-slate-700 ring-1 ring-slate-300">
            {tr('אחר כך', 'Later')}
          </button>
        </div>
      </section>
    );
  }

  if (lessons > 0 && installable && installDue()) {
    return (
      <section className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-slate-200/80" data-testid="keep-install">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <MonitorDown className="size-5" aria-hidden />
        </span>
        <p className="min-w-0 flex-1 basis-48 text-sm leading-relaxed text-slate-700">
          <strong className="block text-slate-900">{tr('להתקין את Halo', 'Install Halo')}</strong>
          {tr('היא תיפתח כמו אפליקציה, בלי שורת כתובת, וגם בלי אינטרנט.', 'It opens like an app, without the address bar, even without internet.')}
        </p>
        <span className="flex gap-1.5">
          <button type="button" onClick={() => void promptInstall().then(bump)} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-600 px-3 text-sm font-bold text-white">
            {tr('להתקין', 'Install')}
          </button>
          <button type="button" onClick={() => (installLater(), bump())} className="min-h-11 rounded-xl px-2.5 text-sm text-slate-500 hover:bg-slate-100">
            {tr('לא עכשיו', 'Not now')}
          </button>
        </span>
      </section>
    );
  }

  if (lessons >= 3 && backupDue()) {
    return (
      <section className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-slate-200/80" data-testid="keep-backup">
        <p className="min-w-0 flex-1 basis-52 text-sm leading-relaxed text-slate-700">
          {tr(
            'כדאי לגבות פעם בחודש. גיבוי הוא קובץ קטן שמחזיר את כל ההתקדמות, גם בטלפון חדש.',
            'Worth backing up once a month: a small file that brings all your progress back, even on a new phone.',
          )}
        </p>
        <span className="flex gap-1.5">
          <button type="button" onClick={() => (saveBackup(exportJson()), bump())} className="flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-50 px-3 text-sm font-bold text-brand-700">
            <Download className="size-4" aria-hidden /> {tr('לגבות', 'Back up')}
          </button>
          <button type="button" onClick={() => (snoozeBackup(), bump())} className="min-h-11 rounded-xl px-2.5 text-sm text-slate-500 hover:bg-slate-100">
            {tr('לא עכשיו', 'Not now')}
          </button>
        </span>
      </section>
    );
  }
  return null;
}
