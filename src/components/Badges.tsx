import { Award, BookOpen, BookText, Flame, GraduationCap, ListChecks, MessagesSquare, Star, Zap, type LucideIcon } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { badgesOf, type BadgeId, type BadgeStatus } from '../lib/achievements';
import { useProgress } from '../state/ProgressContext';

export const BADGE_ICON: Record<BadgeId, LucideIcon> = {
  streak: Flame,
  words: BookOpen,
  lessons: GraduationCap,
  perfect: Star,
  tests: Award,
  stories: BookText,
  talk: MessagesSquare,
  quests: ListChecks,
  blitz: Zap,
};

/** Earned badge colors (icon on a soft tile); never rose, which is kept for mistakes. */
export const BADGE_TONE: Record<BadgeId, string> = {
  streak: 'bg-orange-50 text-orange-600 ring-orange-200',
  words: 'bg-emerald-50 text-emerald-600 ring-emerald-200',
  lessons: 'bg-brand-50 text-brand-700 ring-brand-200',
  perfect: 'bg-amber-50 text-amber-600 ring-amber-200',
  tests: 'bg-violet-50 text-violet-600 ring-violet-200',
  stories: 'bg-sky-50 text-sky-700 ring-sky-200',
  talk: 'bg-teal-50 text-teal-700 ring-teal-200',
  quests: 'bg-indigo-50 text-indigo-600 ring-indigo-200',
  blitz: 'bg-yellow-50 text-yellow-700 ring-yellow-200',
};

/** A badge's name and what it counts (no numbers in the text, so every language reads naturally). */
export function useBadgeText() {
  const { tr } = useLang();
  return (id: BadgeId): { title: string; counts: string } => {
    switch (id) {
      case 'streak':
        return { title: tr('רצף', 'Streak'), counts: tr('ימים ברצף', 'Days in a row') };
      case 'words':
        return { title: tr('מילים', 'Words'), counts: tr('מילים שנלמדו', 'Words learned') };
      case 'lessons':
        return { title: tr('שיעורים', 'Lessons'), counts: tr('שיעורים שהושלמו', 'Lessons finished') };
      case 'perfect':
        return { title: tr('מושלם', 'Perfect'), counts: tr('שיעורים בלי טעויות', 'Lessons with no mistakes') };
      case 'tests':
        return { title: tr('תעודות', 'Certificates'), counts: tr('מבחני יחידה שעברתם', 'Unit tests passed') };
      case 'stories':
        return { title: tr('סיפורים', 'Stories'), counts: tr('סיפורים שנקראו', 'Stories read') };
      case 'talk':
        return { title: tr('שיחות', 'Conversations'), counts: tr('שיחות סימולציה שהושלמו', 'Roleplays finished') };
      case 'quests':
        return { title: tr('משימות יומיות', 'Daily quests'), counts: tr('ימים עם כל המשימות', 'Days with all quests done') };
      case 'blitz':
        return { title: tr('אתגר מהירות', 'Speed Blitz'), counts: tr('השיא באתגר המהירות', 'Best Speed Blitz score') };
    }
  };
}

/** One badge: its icon (grey until the first level), name, level dots and the count toward the next level. */
export function BadgeTile({ badge }: { badge: BadgeStatus }) {
  const { tr } = useLang();
  const text = useBadgeText()(badge.id);
  const Icon = BADGE_ICON[badge.id];
  const earned = badge.level > 0;
  return (
    <li className="flex flex-col items-center gap-1.5 rounded-2xl bg-slate-50 p-3 text-center" data-testid={`badge-${badge.id}`} data-level={badge.level}>
      <span className={`grid size-12 place-items-center rounded-2xl ring-1 ${earned ? BADGE_TONE[badge.id] : 'bg-white text-slate-400 ring-slate-200'}`}>
        <Icon className="size-6" aria-hidden />
      </span>
      <span className="text-sm leading-tight font-bold text-slate-900">{text.title}</span>
      <span className="flex gap-1" role="img" aria-label={tr(`דרגה ${badge.level} מתוך ${badge.tiers.length}`, `Level ${badge.level} of ${badge.tiers.length}`)}>
        {badge.tiers.map((t, i) => (
          <span key={t} className={`size-1.5 rounded-full ${i < badge.level ? 'bg-amber-500' : 'bg-slate-300'}`} />
        ))}
      </span>
      <span className="text-xs leading-snug text-slate-500">
        {text.counts}:{' '}
        <span className="font-bold text-slate-700 tabular-nums" dir="ltr">
          {badge.next === null ? badge.value : `${badge.value}/${badge.next}`}
        </span>
      </span>
    </li>
  );
}

/** All badges, on the progress page. */
export function BadgesCard() {
  const { tr } = useLang();
  const { state } = useProgress();
  const badges = badgesOf(state);
  const earned = badges.reduce((n, b) => n + b.level, 0);
  const total = badges.reduce((n, b) => n + b.tiers.length, 0);
  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200" data-testid="badges">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-base font-bold text-slate-900">
          <Award className="size-4 text-amber-600" aria-hidden /> {tr('תגים', 'Badges')}
        </h3>
        <span className="text-xs font-semibold text-slate-500 tabular-nums" dir="ltr">
          {earned}/{total}
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-2">
        {badges.map((b) => (
          <BadgeTile key={b.id} badge={b} />
        ))}
      </ul>
    </section>
  );
}
