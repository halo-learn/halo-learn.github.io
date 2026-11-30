import { COURSE_INFO as C } from '../lib/course';
import { useRef, useState, useSyncExternalStore } from 'react';
import { Download, FileJson, Languages, Mic, MonitorDown, Moon, RotateCcw, Signal, Smartphone, SpellCheck, Target, Upload, UserRound, Vibrate, Volume2 } from 'lucide-react';
import { REVIEW_LANGS } from '../lib/review';
import { ReviewLink } from './Review';
import { ReminderCard } from './Progress';
import { CourseSwitch } from '../components/CourseSwitch';
import { ProfileFields } from '../components/ProfileFields';
import { VoiceSettings } from '../components/VoiceSettings';
import { haptic, hapticsSupported, setHapticsEnabled } from '../lib/haptics';
import { LOCALES, useLang } from '../i18n/LangContext';
import { useTheme, type ThemeChoice } from '../i18n/ThemeContext';
import { MicTest } from '../components/MicTest';
import { versionLabel } from '../lib/pwaUpdate';
import { CaptureModeSetting } from '../components/CaptureModeSetting';
import { isStandaloneBuild } from '../lib/env';

import { saveBackup } from '../lib/keepProgress';
import { canInstall, promptInstall, subscribeInstall } from '../lib/install';
import { useProgress } from '../state/ProgressContext';
import { StandaloneDownload } from '../components/StandaloneDownload';
import { LangSwitch } from '../components/TopBar';

/** Settings: language, daily goal, standalone download, JSON backup/restore and reset. */
export function Settings() {
  const { tr, lang } = useLang();
  const theme = useTheme();
  const { state, setDailyGoal, setProfile, setHaptics, exportJson, importJson, resetAll } = useProgress();
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const installable = useSyncExternalStore(subscribeInstall, canInstall, () => false);

  const backup = () => {
    saveBackup(exportJson());
    setMessage({ ok: true, text: tr('קובץ הגיבוי נוצר. העבירו אותו למכשיר השני ושחזרו משם.', 'Backup file created. Move it to your other device and restore it there.') });
  };

  const restore = async (file: File) => {
    const text = await file.text();
    const ok = importJson(text);
    setMessage(
      ok
        ? { ok: true, text: tr('ההתקדמות שוחזרה בהצלחה!', 'Progress restored successfully!') }
        : { ok: false, text: tr('הקובץ אינו גיבוי תקין של האפליקציה.', 'This file is not a valid backup of the app.') },
    );
  };

  const card = 'space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200';
  const btn = 'flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold active:scale-[0.98]';

  return (
    <div className="space-y-4 pt-2">
      <div>
        <h2 className="text-xl font-black">{tr('הגדרות', 'Settings')}</h2>
        <p className="text-xs text-slate-500" data-testid="app-version">
          {tr('גרסה', 'Version')} {versionLabel(LOCALES[lang])}
        </p>
        <a href="#/about" className="inline-flex min-h-9 items-center text-sm font-semibold text-brand-700 underline underline-offset-2" data-testid="settings-about">
          {tr('אודות ופרטיות', 'About and privacy')}
        </a>
        <p className="text-xs text-slate-500" data-testid="picture-credit">
          <a href={`${import.meta.env.BASE_URL}pictures/LICENSE`} target="_blank" rel="noreferrer" className="underline underline-offset-2">
            {tr('תמונות: Microsoft Fluent Emoji, ברישיון MIT', 'Pictures: Microsoft Fluent Emoji, MIT licence')}
          </a>
        </p>
      </div>

      <section className={card} data-testid="course-settings">
        <h3 className="flex items-center gap-2 font-bold">
          <Languages className="size-5 text-brand-600" /> {tr('שפת לימוד', 'Language to learn')}
        </h3>
        <CourseSwitch lang={lang} />
        <p className="text-xs text-slate-500">
          {tr('לכל שפה התקדמות משלה – אפשר לעבור ביניהן בכל רגע בלי לאבד כלום.', 'Each language keeps its own progress – switch any time without losing anything.')}
        </p>
      </section>

      {installable && (
        <section className={card} data-testid="install-settings">
          <h3 className="flex items-center gap-2 font-bold">
            <MonitorDown className="size-5 text-brand-600" /> {tr('התקנה כאפליקציה', 'Install as an app')}
          </h3>
          <p className="text-sm text-slate-600">
            {tr('Halo תיפתח כמו אפליקציה, בלי שורת כתובת, וגם בלי אינטרנט.', 'Halo opens like an app, without the address bar, even without internet.')}
          </p>
          <button type="button" onClick={() => void promptInstall()} className={`${btn} w-full bg-brand-600 text-white`}>
            {tr('להתקין', 'Install')}
          </button>
        </section>
      )}

      {C.id === 'en' && (
        <section className={card} data-testid="placement-settings">
          <h3 className="flex items-center gap-2 font-bold">
            <Signal className="size-5 text-brand-600" /> {tr('מבחן רמה', 'Placement test')}
          </h3>
          <p className="text-sm text-slate-600">
            {tr('מוצא מאיפה להתחיל בקורס. יחידות שכבר יודעים מסומנות כגמורות.', 'Finds where to start in the course. Units you already know are marked as done.')}
          </p>
          <a href="#/placement" className={`${btn} bg-brand-50 text-brand-700 ring-1 ring-brand-200`}>
            {tr('למבחן הרמה', 'Take the placement test')}
          </a>
        </section>
      )}

      {C.uiLangs.length > 1 && (
      <section className={card}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-bold">{tr('שפת ממשק ולימוד', 'Interface & learning language')}</p>
            <p className="text-xs text-slate-500">
              {C.uiLangs.includes('en')
                ? tr('עברית: תרגומים, תעתיק מנוקד וטיפים בעברית. English: translations, respelling and tips in English.', 'עברית: Hebrew translations, vocalized transcription and tips. English: English translations, respelling and tips.')
                : tr({
                    he: 'עברית: תרגומים, תעתיק מנוקד וטיפים בעברית. PL / CNR: הכל בפולנית או במונטנגרית, עם תעתיק באותיות לטיניות.',
                    en: 'HE: Hebrew translations, vocalized transcription and tips. PL / CNR: everything in Polish or Montenegrin, with a Latin respelling.',
                    pl: 'PL: interfejs, tłumaczenia, zapis wymowy i wskazówki po polsku. HE / CNR: to samo po hebrajsku lub czarnogórsku.',
                    cnr: 'CNR: interfejs, prevodi, zapis izgovora i savjeti na crnogorskom. HE / PL: isto na hebrejskom ili poljskom.',
                  })}
            </p>
          </div>
          <LangSwitch />
        </div>
      </section>
      )}

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <UserRound className="size-4 text-brand-600" /> {tr('הפרופיל שלי', 'My profile')}
        </p>
        <ProfileFields lang={lang} profile={state.profile} onChange={setProfile} />
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <Volume2 className="size-4 text-brand-600" /> {tr('קול המורה', 'Teacher voice')}
        </p>
        <VoiceSettings />
      </section>

      <section className={card}>
        <label className="flex items-center justify-between gap-3">
          <span>
            <span className="flex items-center gap-1.5 font-bold">
              <Vibrate className="size-4 text-violet-600" /> {tr('רטט (Haptics)', 'Vibration (haptics)')}
            </span>
            <span className="block text-xs text-slate-500">
              {hapticsSupported()
                ? tr(`רטט עדין בהקשה על המקלדת ה${C.name.he}, בתחילת הקלטה ובתשובה נכונה או שגויה.`, `A gentle buzz on ${C.name.en} keyboard taps, when recording starts and on right or wrong answers.`)
                : tr('המכשיר או הדפדפן הזה לא תומכים ברטט (למשל iPhone).', 'This device or browser does not support vibration (e.g. iPhone).')}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={state.prefs.haptics}
            onChange={(e) => {
              setHaptics(e.target.checked);
              if (e.target.checked) {
                setHapticsEnabled(true);
                haptic('success');
              }
            }}
            aria-label={tr('רטט', 'Vibration')}
            className="size-6 shrink-0 accent-violet-600"
          />
        </label>
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <Moon className="size-4 text-indigo-600" /> {tr('ערכת צבעים', 'Color theme')}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['light', tr('בהיר', 'Light')],
              ['dark', tr('כהה', 'Dark')],
              ['system', tr('לפי המכשיר', 'Device')],
            ] as [ThemeChoice, string][]
          ).map(([c, label]) => (
            <button
              key={c}
              type="button"
              onClick={() => theme.setChoice(c)}
              aria-pressed={theme.choice === c}
              className={`rounded-xl py-2.5 text-sm font-bold ring-1 ${theme.choice === c ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-slate-50 ring-slate-200'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <Mic className="size-4 text-brand-600" /> {tr('בדיקת מיקרופון', 'Microphone test')}
        </p>
        <MicTest />
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <Mic className="size-4 text-indigo-600" /> {tr('מצב הקלטה', 'Capture mode')}
        </p>
        <CaptureModeSetting />
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <Target className="size-4 text-emerald-600" /> {tr('יעד יומי', 'Daily goal')}
        </p>
        <div className="grid grid-cols-4 gap-2" dir="ltr">
          {[20, 50, 100, 150].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setDailyGoal(g)}
              className={`rounded-xl py-2.5 text-sm font-bold ring-1 ${state.dailyGoal === g ? 'bg-emerald-600 text-white ring-emerald-600' : 'bg-slate-50 ring-slate-200'}`}
            >
              {g} XP
            </button>
          ))}
        </div>
      </section>

      <ReminderCard />

      {!isStandaloneBuild && (
        <section className={card}>
          <p className="flex items-center gap-1.5 font-bold">
            <Smartphone className="size-4 text-brand-600" /> {tr('אפליקציה עצמאית', 'Standalone app')}
          </p>
          <p className="text-sm text-slate-600">
            {tr(
              'קובץ index.html יחיד שכולל את כל האפליקציה (React, Tailwind, פונטים ואייקון). פתחו אותו ב-Chrome או ב-Safari – המיקרופון וההקלטה יעבדו במלואם. אפשר גם להתקין את האתר כאפליקציה: בתפריט הדפדפן בחרו "הוסף למסך הבית".',
              'A single index.html file containing the whole app (React, Tailwind, fonts and icon). Open it in Chrome or Safari and the microphone and recording work fully. You can also install the site as an app: choose "Add to Home Screen" in the browser menu.',
            )}
          </p>
          <StandaloneDownload variant="inline" />
        </section>
      )}

      <section className={card} data-testid="review-settings">
        <p className="flex items-center gap-1.5 font-bold">
          <SpellCheck className="size-4 text-brand-600" /> {tr('בדיקה על ידי דובר ילידי', 'Native-speaker review')}
        </p>
        <p className="text-sm text-slate-600">
          {tr(
            'שלחו את הקישור למי שפולנית או מונטנגרית היא שפת האם שלו. הוא מסמן כל טקסט כנכון או מציע תיקון, ושולח לכם את ההערות בהודעה.',
            'Send the link to a native Polish or Montenegrin speaker. They mark each text as correct or suggest a fix, and send you their notes in a message.',
          )}
        </p>
        {REVIEW_LANGS.map((l) => (
          <ReviewLink key={l} lang={l} t={tr} />
        ))}
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold">
          <FileJson className="size-4 text-sky-600" /> {tr('גיבוי ושחזור התקדמות', 'Backup & restore progress')}
        </p>
        <p className="text-sm text-slate-600">
          {tr(
            'שמרו את כל ההתקדמות (XP, רצף, היסטוריית מילים וצלילים, המילון האישי) לקובץ JSON, ושחזרו אותו בטלפון או במחשב אחר.',
            'Save all progress (XP, streak, word and sound history, personal dictionary) to a JSON file and restore it on another phone or computer.',
          )}
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={backup} className={`${btn} bg-sky-600 text-white`}>
            <Download className="size-4" /> {tr('הורד קובץ גיבוי', 'Download backup')}
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className={`${btn} bg-sky-50 text-sky-800 ring-1 ring-sky-200`}>
            <Upload className="size-4" /> {tr('שחזר מקובץ', 'Restore from file')}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) restore(f);
            e.target.value = '';
          }}
        />
        {message && <p className={`rounded-xl p-2.5 text-sm ${message.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>{message.text}</p>}
      </section>

      <section className={card}>
        <p className="flex items-center gap-1.5 font-bold text-rose-700">
          <RotateCcw className="size-4" /> {tr('איפוס התקדמות', 'Reset progress')}
        </p>
        {confirmReset ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                resetAll();
                setConfirmReset(false);
                setMessage({ ok: true, text: tr('ההתקדמות אופסה.', 'Progress was reset.') });
              }}
              className={`${btn} bg-rose-600 text-white`}
            >
              {tr('כן, למחוק הכל', 'Yes, erase everything')}
            </button>
            <button type="button" onClick={() => setConfirmReset(false)} className={`${btn} bg-slate-100`}>
              {tr('ביטול', 'Cancel')}
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmReset(true)} className={`${btn} w-full bg-rose-50 text-rose-700 ring-1 ring-rose-200`}>
            {tr('אפס את כל ההתקדמות', 'Reset all progress')}
          </button>
        )}
      </section>
    </div>
  );
}
