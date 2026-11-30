import { describe, expect, it } from 'vitest';
import { UNITS } from '../../src/data';
import { uiText } from '../../src/i18n/strings';
import { buildFocusPractice, FOCUS_PRACTICE } from '../../src/lesson/buildLesson';
import { initialState, type ProgressState } from '../../src/state/ProgressContext';

/** Listening and speaking practice from the learner's learned words (the words tab). */

const ids = UNITS.flatMap((u) => u.items.map((i) => i.id));
const learned = (n: number, extra: (i: number) => object = () => ({})): ProgressState => {
  const base = initialState();
  const item = (i: number) => ({ learned: true, srsBox: 2, dueDate: '2026-12-01', reviews: 1, correct: 1, wrong: 0, pronScores: [], pronAvg: null, writingAttempts: 0, writingErrors: 0, exerciseErrors: 0, ...extra(i) });
  return { ...base, items: Object.fromEntries(ids.slice(0, n).map((id, i) => [id, item(i)])) as ProgressState['items'] };
};

describe('listening practice', () => {
  it('opens with four learned words and asks up to eight questions, one of them with pictures at most', () => {
    expect(buildFocusPractice(learned(3), 'listen')).toEqual([]);
    const few = buildFocusPractice(learned(5), 'listen');
    expect(few).toHaveLength(5);
    const steps = buildFocusPractice(learned(20), 'listen');
    expect(steps).toHaveLength(FOCUS_PRACTICE.listen);
    for (const s of steps) expect(['listen-meaning', 'listen-picture']).toContain(s.kind);
    expect(steps.filter((s) => s.kind === 'listen-picture').length).toBeLessThanOrEqual(1);
    expect(new Set(steps.map((s) => s.key)).size).toBe(steps.length);
  });
});

describe('speaking practice', () => {
  it('asks for five phrases from memory, those never said or said worst first', () => {
    expect(buildFocusPractice(learned(2), 'speak')).toEqual([]);
    // Words 0–5 were said with scores 90, 80, … 40; words 6–9 were never said.
    const state = learned(10, (i) => (i < 6 ? { pronScores: [90 - i * 10], pronAvg: 90 - i * 10 } : {}));
    const steps = buildFocusPractice(state, 'speak');
    expect(steps).toHaveLength(FOCUS_PRACTICE.speak);
    for (const s of steps) expect(s.kind).toBe('recall');
    const chosen = steps.map((s) => ('itemId' in s ? s.itemId : ''));
    expect(new Set(chosen.slice(0, 4))).toEqual(new Set(ids.slice(6, 10)));
    expect(chosen[4]).toBe(ids[5]);
  });

  it('has Polish and Montenegrin text', () => {
    expect(uiText('Listening practice', 'pl')).toBe('Ćwiczenie słuchania');
    expect(uiText('Speaking practice', 'cnr')).toBe('Vježba govora');
    expect(uiText('Say 5 phrases from memory', 'pl')).toBe('Powiedz z pamięci 5 zwrotów');
  });
});
