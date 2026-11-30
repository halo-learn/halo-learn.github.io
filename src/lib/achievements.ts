import type { ProgressState } from '../state/ProgressContext';

/**
 * Badges with levels, as in other language apps: each one counts something the learner has done in
 * this course (a streak, words, lessons, certificates…) and has a few levels. They are worked out from
 * the progress itself; only the levels already shown to the learner are stored (seenBadges), so a new
 * level can be celebrated once at the end of a lesson.
 */

export type BadgeId = 'streak' | 'words' | 'lessons' | 'perfect' | 'tests' | 'stories' | 'talk' | 'quests' | 'blitz';

export const BADGES: { id: BadgeId; tiers: number[] }[] = [
  { id: 'streak', tiers: [3, 7, 30, 100] },
  { id: 'words', tiers: [10, 50, 100, 250] },
  { id: 'lessons', tiers: [3, 10, 25, 50] },
  { id: 'perfect', tiers: [3, 10, 25] },
  { id: 'tests', tiers: [2, 4, 6] },
  { id: 'stories', tiers: [2, 4] },
  { id: 'talk', tiers: [2, 3] },
  { id: 'quests', tiers: [3, 10, 30, 100] },
  { id: 'blitz', tiers: [10, 20, 30] },
];

/** What a badge counts, from the progress. Lessons marked known by the placement test do not count. */
export function badgeValue(state: ProgressState, id: BadgeId): number {
  const lessons = Object.values(state.lessons).filter((l) => !l.placed);
  switch (id) {
    case 'streak':
      return Math.max(state.streak.best, state.streak.current);
    case 'words':
      return Object.values(state.items).filter((p) => p.learned).length;
    case 'lessons':
      return lessons.length;
    case 'perfect':
      return lessons.filter((l) => l.bestAccuracy >= 100).length;
    case 'tests':
      return Object.values(state.tests).filter((t) => t.passedAt).length;
    case 'stories':
      return Object.keys(state.stories).length;
    case 'talk':
      return Object.keys(state.dialogues).length;
    case 'quests':
      return state.questDays.length;
    case 'blitz':
      return state.blitz.best;
  }
}

export interface BadgeStatus {
  id: BadgeId;
  value: number;
  /** Levels reached, 0 to tiers.length. */
  level: number;
  tiers: number[];
  /** The count of the next level, or null when every level is reached. */
  next: number | null;
}

export function badgesOf(state: ProgressState): BadgeStatus[] {
  return BADGES.map(({ id, tiers }) => {
    const value = badgeValue(state, id);
    const level = tiers.filter((t) => value >= t).length;
    return { id, value, level, tiers, next: tiers[level] ?? null };
  });
}

/** Levels reached that the learner has not been shown yet. */
export function newBadges(state: ProgressState): BadgeStatus[] {
  return badgesOf(state).filter((b) => b.level > (state.seenBadges[b.id] ?? 0));
}
