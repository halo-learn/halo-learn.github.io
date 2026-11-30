import { expect, test } from '@playwright/test';
import { expectNoErrors, openApp, progress, runLesson } from './helpers';

/** Daily quests and badges: three goals a day on the map, counted by what the learner does, and badges with levels. */

const done = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completedAt: '2026-11-20', bestAccuracy: 90 }]));
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

test('the map shows today\'s quests; a lesson moves them on and shows a new badge once', async ({ page }) => {
  const errors = await openApp(page, {
    lang: 'en',
    progress: { version: 2, lessons: done(['u1-L2', 'u1-L3']), quests: { date: today(), kinds: ['lesson', 'listen', 'perfect'], counts: {}, done: false } },
  });
  const quests = page.getByTestId('daily-quests');
  await expect(quests).toContainText('Daily quests');
  await expect(quests).toContainText('+20 XP when all three are done');
  await expect(quests.getByTestId('quest-lesson')).toContainText('Finish a lesson');
  await expect(quests.getByTestId('quest-lesson')).toHaveAttribute('data-done', 'false');
  await expect(quests.getByTestId('quest-listen')).toContainText('0/8');

  await page.goto('/#/lesson/u1-L1');
  expect(await runLesson(page)).toBe(true);
  const end = page.getByTestId('lesson-complete');
  await expect(end.getByTestId('quest-lesson')).toHaveAttribute('data-done', 'true');
  await expect(end.getByTestId('new-badge-lessons')).toContainText('Lessons · Level 1');
  const p = await progress(page);
  expect(p.quests.counts.lesson).toBe(1);
  expect(p.seenBadges.lessons).toBe(1);
  expectNoErrors(errors);
});

test('all three done: the card says so, and the badges count the day', async ({ page }) => {
  const errors = await openApp(page, {
    lang: 'en',
    progress: {
      version: 2,
      lessons: done(['u1-L1']),
      quests: { date: today(), kinds: ['lesson', 'perfect', 'listen'], counts: { lesson: 1, perfect: 1, listen: 8 }, done: true },
      questDays: [today()],
      streak: { current: 3, best: 3, lastActiveDate: today() },
    },
  });
  await expect(page.getByTestId('quests-done')).toContainText('All done for today! +20 XP');
  await expect(page.getByTestId('daily-quests')).toContainText('New quests tomorrow');

  await page.getByTestId('open-progress').click();
  const badges = page.getByTestId('badges');
  await expect(badges).toContainText('Badges');
  await expect(badges.getByTestId('badge-quests')).toContainText('1/3');
  await expect(badges.getByTestId('badge-streak')).toHaveAttribute('data-level', '1');
  await expect(badges.getByTestId('badge-words')).toHaveAttribute('data-level', '0');
  expectNoErrors(errors);
});

test('quests and badges in Hebrew', async ({ page }) => {
  const errors = await openApp(page, { lang: 'he', progress: { version: 2, lessons: done(['u1-L1']) } });
  await expect(page.getByTestId('daily-quests')).toContainText('משימות היום');
  await page.getByTestId('open-progress').click();
  await expect(page.getByTestId('badges')).toContainText('תגים');
  expectNoErrors(errors);
});
