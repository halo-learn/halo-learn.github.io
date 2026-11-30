import { BookOpen, BookOpenCheck, CheckCircle2, Ear, GraduationCap, ListChecks, MessagesSquare, Mic, Star, Zap, type LucideIcon } from 'lucide-react';
import { useLang } from '../i18n/LangContext';
import { QUEST_BONUS, QUEST_TARGET, questProgress, questsOf, type QuestKind } from '../lib/quests';
import { useProgress } from '../state/ProgressContext';

const QUEST_ICON: Record<QuestKind, LucideIcon> = {
  xp: Zap,
  lesson: GraduationCap,
  lessons: GraduationCap,
  perfect: Star,
  review: BookOpenCheck,
  speak: Mic,
  listen: Ear,
  story: BookOpen,
  talk: MessagesSquare,
};

/** Keeps "+20 XP" in reading order inside Hebrew text (a left-to-right isolate). */
const LTR = (text: string) => `\u2066${text}\u2069`;

/** The text of a quest (its target is part of the text, so each one is a fixed sentence). */
export function useQuestLabel() {
  const { tr } = useLang();
  return (kind: QuestKind): string => {
    switch (kind) {
      case 'xp':
        return tr('לצבור 40 XP', 'Earn 40 XP');
      case 'lesson':
        return tr('לסיים שיעור', 'Finish a lesson');
      case 'lessons':
        return tr('לסיים 2 שיעורים', 'Finish 2 lessons');
      case 'perfect':
        return tr('לסיים שיעור עם 90% ומעלה', 'Finish a lesson with 90% or more');
      case 'review':
        return tr('לחזור על 10 מילים', 'Review 10 words');
      case 'speak':
        return tr('לומר 5 ביטויים בהגייה טובה', 'Say 5 phrases well');
      case 'listen':
        return tr('לענות נכון על 8 שאלות שמיעה', 'Get 8 listening questions right');
      case 'story':
        return tr('לקרוא סיפור', 'Read a story');
      case 'talk':
        return tr('לסיים שיחה', 'Finish a conversation');
    }
  };
}

/** Today's three quests with their progress; on the map after the first lesson, and on the progress page. */
export function DailyQuests() {
  const { tr } = useLang();
  const { state } = useProgress();
  const label = useQuestLabel();
  const day = questsOf(state);

  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200/80" data-testid="daily-quests">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="flex items-center gap-1.5 font-bold text-slate-900">
          <ListChecks className="size-5 text-brand-600" aria-hidden /> {tr('משימות היום', 'Daily quests')}
        </h3>
        <span className="text-xs font-semibold text-slate-500">
          {day.done ? tr('משימות חדשות מחר', 'New quests tomorrow') : tr(`${LTR(`+${QUEST_BONUS} XP`)} כשמסיימים את שלושתן`, `+${QUEST_BONUS} XP when all three are done`)}
        </span>
      </div>
      <ul className="space-y-2.5">
        {day.kinds.map((kind) => {
          const value = questProgress(state, day, kind);
          const target = QUEST_TARGET[kind];
          const done = value >= target;
          const Icon = done ? CheckCircle2 : QUEST_ICON[kind];
          return (
            <li key={kind} className="flex items-center gap-3" data-testid={`quest-${kind}`} data-done={done}>
              <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${done ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-50 text-brand-700'}`}>
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-sm font-semibold ${done ? 'text-slate-500' : 'text-slate-800'}`}>{label(kind)}</span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                  <span className={`block h-full rounded-full transition-[width] duration-500 ${done ? 'bg-emerald-500' : 'bg-brand-500'}`} style={{ width: `${(value / target) * 100}%` }} />
                </span>
              </span>
              <span className="w-11 shrink-0 text-end text-xs font-bold text-slate-500 tabular-nums" dir="ltr">
                {value}/{target}
              </span>
            </li>
          );
        })}
      </ul>
      {day.done && (
        <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800" data-testid="quests-done">
          {tr(`כל המשימות של היום הושלמו! ${LTR(`+${QUEST_BONUS} XP`)}`, `All done for today! +${QUEST_BONUS} XP`)}
        </p>
      )}
    </section>
  );
}
