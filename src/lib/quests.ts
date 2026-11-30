import type { ProgressState } from '../state/ProgressContext';
import { STORIES } from '../data/stories';
import { todayKey } from './date';

/**
 * Daily quests, as in other language apps: three small goals each day, chosen from the learner's own
 * stage (no speaking quest before the learner has ever spoken, no review quest without words to
 * review). Finishing all three gives a bonus once a day, and the days are counted for a badge
 * (lib/achievements). The day's quests are fixed by its first counted activity, so they never change
 * in the middle of a day.
 */

export type QuestKind = 'xp' | 'lesson' | 'lessons' | 'perfect' | 'review' | 'speak' | 'listen' | 'story' | 'talk';

/** How much each quest asks for. */
export const QUEST_TARGET: Record<QuestKind, number> = {
  xp: 40,
  lesson: 1,
  lessons: 2,
  perfect: 1,
  review: 10,
  speak: 5,
  listen: 8,
  story: 1,
  talk: 1,
};

/** Accuracy of a lesson that counts for the "perfect" quest. */
export const PERFECT_ACCURACY = 90;
/** Bonus XP for finishing all three quests of the day. */
export const QUEST_BONUS = 20;

export interface QuestDay {
  date: string;
  kinds: QuestKind[];
  counts: Partial<Record<QuestKind, number>>;
  /** All three were finished and the bonus was given. */
  done: boolean;
}

/** A small stable number per day, so the same day gives the same quests. */
function daySeed(date: string): number {
  let h = 7;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** The quests a day would get, from what the learner can do now. */
export function pickQuests(state: ProgressState, date: string): QuestKind[] {
  const lessons = Object.keys(state.lessons).length;
  const learned = Object.values(state.items).filter((p) => p.learned).length;
  const pool: QuestKind[] = ['lessons', 'perfect', 'listen'];
  if (learned >= 10) pool.push('review');
  if ((state.skills.speak?.tries ?? 0) > 0) pool.push('speak');
  if (STORIES.length > 0 && lessons >= 2) pool.push('story');
  if (lessons >= 4) pool.push('talk');
  const seed = daySeed(date);
  const first: QuestKind = seed % 2 === 0 ? 'xp' : 'lesson';
  const rest = pool.filter((k) => !(first === 'lesson' && k === 'lessons'));
  const a = rest[seed % rest.length];
  const others = rest.filter((k) => k !== a);
  const b = others[Math.floor(seed / 7) % others.length];
  return [first, a, b];
}

/** Today's quests: the ones already fixed for today, or the ones today would get. */
export function questsOf(state: ProgressState, today = todayKey()): QuestDay {
  if (state.quests?.date === today) return state.quests;
  return { date: today, kinds: pickQuests(state, today), counts: {}, done: false };
}

/** How far a quest is: XP comes from the day's XP, the rest from the day's counts. */
export function questProgress(state: ProgressState, day: QuestDay, kind: QuestKind): number {
  const value = kind === 'xp' ? (state.days[day.date] ?? 0) : (day.counts[kind] ?? 0);
  return Math.min(value, QUEST_TARGET[kind]);
}

export const questDone = (state: ProgressState, day: QuestDay, kind: QuestKind) => questProgress(state, day, kind) >= QUEST_TARGET[kind];

/** What an action adds to the day's counts. */
export type QuestEvent =
  | { type: 'lesson'; accuracy: number }
  | { type: 'review'; correct: boolean }
  | { type: 'pronunciation'; ok: boolean }
  | { type: 'exercise'; skill: string; correct: boolean }
  | { type: 'story' }
  | { type: 'dialogue' };

export function questCounts(event: QuestEvent): Partial<Record<QuestKind, number>> {
  switch (event.type) {
    case 'lesson':
      return { lesson: 1, lessons: 1, perfect: event.accuracy >= PERFECT_ACCURACY ? 1 : 0 };
    case 'review':
      return event.correct ? { review: 1 } : {};
    case 'pronunciation':
      return event.ok ? { speak: 1 } : {};
    case 'exercise':
      return event.skill === 'listen' && event.correct ? { listen: 1 } : {};
    case 'story':
      return { story: 1 };
    case 'dialogue':
      return { talk: 1 };
  }
}

/** Adds an action's counts to today's quests (fixing them for the day from the state before it). */
export function countQuest(before: ProgressState, event: QuestEvent, today = todayKey()): QuestDay {
  const day = questsOf(before, today);
  const counts = { ...day.counts };
  for (const [k, n] of Object.entries(questCounts(event)) as [QuestKind, number][]) {
    if (n) counts[k] = (counts[k] ?? 0) + n;
  }
  return { ...day, counts };
}
