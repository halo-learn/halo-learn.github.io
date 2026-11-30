import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { badgesOf } from '../lib/achievements';
import { shareBlob } from '../lib/certificateImage';
import { COURSE_INFO as C } from '../lib/course';
import { progressPicture } from '../lib/progressImage';
import { LIVE_APP_URL } from '../lib/reminder';
import { useProgress } from '../state/ProgressContext';

/**
 * "Share my progress": a picture of the streak, words, lessons and badges with Halo's address, through
 * the phone's share sheet (or saved where files cannot be shared). Friends who see it can start too.
 */
export function ShareProgress() {
  const { tr, loc, lang } = useLang();
  const { state, activeStreak } = useProgress();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const share = async () => {
    setBusy(true);
    try {
      const words = Object.values(state.items).filter((p) => p.learned).length;
      const lessons = Object.values(state.lessons).filter((l) => !l.placed).length;
      const badges = badgesOf(state).reduce((n, b) => n + b.level, 0);
      const course = loc(C.titles);
      const blob = await progressPicture({
        dir: lang === 'he' ? 'rtl' : 'ltr',
        course,
        streak: activeStreak,
        streakLabel: tr('ימים ברצף', 'Days in a row'),
        stats: [
          { value: words, label: tr('מילים', 'Words') },
          { value: lessons, label: tr('שיעורים', 'Lessons') },
          { value: badges, label: tr('תגים', 'Badges') },
        ],
        tagline: tr('ללמוד שפה בחינם, בלי חשבון ובלי פרסומות', 'Learn a language for free, no account, no ads'),
        address: LIVE_APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      });
      if ((await shareBlob(blob, `halo-progress-${C.id}.jpg`, `Halo – ${course}`)) === 'saved') setSaved(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => void share()}
        disabled={busy}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-brand-50 px-4 font-bold text-brand-700 ring-1 ring-brand-200 transition active:scale-[0.99] disabled:opacity-60"
        data-testid="share-progress"
      >
        <Share2 className="size-5" aria-hidden /> {tr('לשתף את ההתקדמות', 'Share my progress')}
      </button>
      {saved && (
        <p className="text-center text-sm text-slate-600" role="status">
          {tr('התמונה נשמרה בהורדות.', 'The picture was saved to your downloads.')}
        </p>
      )}
    </div>
  );
}
