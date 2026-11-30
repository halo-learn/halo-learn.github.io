import { describe, expect, it } from 'vitest';
import { uiText } from '../../src/i18n/strings';
import { badgesOf, badgeValue, newBadges } from '../../src/lib/achievements';
import { todayKey } from '../../src/lib/date';
import { pickQuests, QUEST_BONUS, questProgress, questsOf, type QuestKind } from '../../src/lib/quests';
import { initialState, migrate, reducer, type ProgressState } from '../../src/state/ProgressContext';

/** Daily quests and badges: chosen from the learner's stage, counted from what they do, rewarded once a day. */

const withQuests = (state: ProgressState, kinds: QuestKind[]): ProgressState => ({ ...state, quests: { date: todayKey(), kinds, counts: {}, done: false } });
const learnedItems = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`x${i}`, { ...initialState().items, learned: true } as never]));

describe('daily quests', () => {
  it('gives the same three different quests all day, starting with XP or a lesson', () => {
    const state = initialState();
    for (const date of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']) {
      const kinds = pickQuests(state, date);
      expect(kinds).toEqual(pickQuests(state, date));
      expect(new Set(kinds).size).toBe(3);
      expect(['xp', 'lesson']).toContain(kinds[0]);
    }
  });

  it('asks only for what the learner can do yet', () => {
    const beginner = initialState();
    const days = Array.from({ length: 40 }, (_, i) => `2026-12-${String((i % 28) + 1).padStart(2, '0')}-${i}`);
    const asked = new Set(days.flatMap((d) => pickQuests(beginner, d)));
    for (const k of ['speak', 'review', 'story', 'talk']) expect(asked.has(k as QuestKind), k).toBe(false);

    const advanced: ProgressState = {
      ...beginner,
      items: learnedItems(12),
      skills: { speak: { tries: 3, ok: 2 } },
      lessons: Object.fromEntries(['u1-L1', 'u1-L2', 'u1-L3', 'u1-L4'].map((id) => [id, { completedAt: '2026-11-20', bestAccuracy: 90 }])),
    };
    const later = new Set(days.flatMap((d) => pickQuests(advanced, d)));
    for (const k of ['speak', 'review', 'story', 'talk']) expect(later.has(k as QuestKind), k).toBe(true);
  });

  it('counts lessons, perfect lessons, reviews, speaking and listening', () => {
    let s = withQuests(initialState(), ['lessons', 'perfect', 'review']);
    s = reducer(s, { type: 'lesson', id: 'u1-L1', accuracy: 80 });
    s = reducer(s, { type: 'review', id: 'u1-01', correct: true });
    s = reducer(s, { type: 'review', id: 'u1-02', correct: false });
    s = reducer(s, { type: 'pronunciation', id: 'u1-01', text: 'kawa', score: 95, failedWords: [] });
    s = reducer(s, { type: 'exercise', id: 'u1-01', text: 'kawa', correct: true, skill: 'listen' });
    expect(s.quests?.counts).toEqual({ lesson: 1, lessons: 1, review: 1, speak: 1, listen: 1 });
    expect(questProgress(s, questsOf(s), 'perfect')).toBe(0);
    s = reducer(s, { type: 'lesson', id: 'u1-L2', accuracy: 95 });
    expect(questProgress(s, questsOf(s), 'perfect')).toBe(1);
    expect(questProgress(s, questsOf(s), 'lessons')).toBe(2);
  });

  it('fixes the day\'s quests at the first activity, even when the learner moves on during the day', () => {
    let s = initialState();
    s = reducer(s, { type: 'lesson', id: 'u1-L1', accuracy: 90 });
    const kinds = s.quests!.kinds;
    expect(s.quests!.date).toBe(todayKey());
    s = { ...s, items: learnedItems(20), skills: { speak: { tries: 5, ok: 5 } } };
    s = reducer(s, { type: 'lesson', id: 'u1-L2', accuracy: 90 });
    expect(questsOf(s).kinds).toEqual(kinds);
  });

  it('gives the bonus once when all three are done, and counts the day', () => {
    let s = withQuests(initialState(), ['lesson', 'perfect', 'xp']);
    const before = s.xp;
    s = reducer(s, { type: 'lesson', id: 'u1-L1', accuracy: 100 });
    // A lesson is 30 XP: the XP quest (40) is not done yet.
    expect(s.quests?.done).toBe(false);
    s = reducer(s, { type: 'award', amount: 10 });
    expect(s.quests?.done).toBe(true);
    expect(s.questDays).toEqual([todayKey()]);
    expect(s.xp).toBe(before + 30 + 10 + QUEST_BONUS);
    s = reducer(s, { type: 'lesson', id: 'u1-L2', accuracy: 100 });
    expect(s.questDays).toEqual([todayKey()]);
    expect(s.xp).toBe(before + 30 + 10 + QUEST_BONUS + 30);
  });

  it('keeps quests and badges through a backup', () => {
    const s = { ...withQuests(initialState(), ['xp', 'listen', 'perfect']), questDays: ['2026-11-30'], seenBadges: { lessons: 1 } };
    const back = migrate(JSON.parse(JSON.stringify(s)))!;
    expect(back.quests).toEqual(s.quests);
    expect(back.questDays).toEqual(['2026-11-30']);
    expect(back.seenBadges).toEqual({ lessons: 1 });
    const old = migrate({ version: 2, xp: 10, lessons: {} })!;
    expect(old.quests).toBeNull();
    expect(old.questDays).toEqual([]);
    expect(old.seenBadges).toEqual({});
  });
});

describe('badges', () => {
  it('reach levels from the progress, without lessons the placement test marked known', () => {
    const s: ProgressState = {
      ...initialState(),
      streak: { current: 4, best: 8, lastActiveDate: todayKey() },
      lessons: {
        'u1-L1': { completedAt: '2026-11-20', bestAccuracy: 100 },
        'u1-L2': { completedAt: '2026-11-20', bestAccuracy: 100 },
        'u1-L3': { completedAt: '2026-11-21', bestAccuracy: 85 },
        'u2-L1': { completedAt: '2026-11-21', bestAccuracy: 100, placed: true },
      },
      blitz: { best: 21, plays: 4 },
    };
    expect(badgeValue(s, 'streak')).toBe(8);
    expect(badgeValue(s, 'lessons')).toBe(3);
    expect(badgeValue(s, 'perfect')).toBe(2);
    const byId = Object.fromEntries(badgesOf(s).map((b) => [b.id, b]));
    expect(byId.streak).toMatchObject({ level: 2, next: 30 });
    expect(byId.lessons).toMatchObject({ level: 1, next: 10 });
    expect(byId.blitz).toMatchObject({ level: 2, next: 30 });
    expect(byId.words).toMatchObject({ level: 0, next: 10 });
  });

  it('a new level shows once, then it is marked as seen', () => {
    let s: ProgressState = { ...initialState(), streak: { current: 3, best: 3, lastActiveDate: todayKey() } };
    expect(newBadges(s).map((b) => [b.id, b.level])).toEqual([['streak', 1]]);
    s = reducer(s, { type: 'seenBadges', levels: { streak: 1 } });
    expect(newBadges(s)).toEqual([]);
  });

  it('has Polish and Montenegrin text', () => {
    expect(uiText('Daily quests', 'pl')).toBe('Zadania dnia');
    expect(uiText('Finish a lesson', 'cnr')).toBe('Završite lekciju');
    expect(uiText('Badges', 'pl')).toBe('Odznaki');
    expect(uiText('Words learned', 'cnr')).toBe('Naučene riječi');
    expect(uiText(`All done for today! +${QUEST_BONUS} XP`, 'pl')).toBe(`Wszystko na dziś zrobione! +${QUEST_BONUS} XP`);
  });
});
