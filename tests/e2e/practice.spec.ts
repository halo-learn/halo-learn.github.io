import { expect, test } from '@playwright/test';
import { expectNoErrors, openApp, progress, runLesson } from './helpers';

/** Listening and speaking practice from the learned words, on the words tab. */

const item = { learned: true, srsBox: 2, dueDate: '2026-12-30', reviews: 1, correct: 1, wrong: 0, pronScores: [], pronAvg: null, writingAttempts: 0, writingErrors: 0, exerciseErrors: 0 };
const learned = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`u1-0${i + 1}`, item]));
const lessons = { 'u1-L1': { completedAt: '2026-11-20', bestAccuracy: 90 } };

test('listening practice: eight questions from the learned words, then XP', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', hash: '#/vocab', progress: { version: 2, lessons, items: learned(6) } });
  await page.getByTestId('practice-listen').click();
  await expect(page).toHaveURL(/#\/lesson\/practice-listen$/);
  await expect(page.locator('header')).toContainText('Listening practice');
  const before = (await progress(page)).xp;
  expect(await runLesson(page)).toBe(true);
  await expect(page.getByText('Session complete!')).toBeVisible();
  expect((await progress(page)).xp).toBeGreaterThan(before);
  expectNoErrors(errors);
});

test('speaking practice opens on its own screen; both wait for the first lesson', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', hash: '#/vocab', progress: { version: 2, lessons, items: learned(4) } });
  await page.getByTestId('practice-speak').click();
  await expect(page).toHaveURL(/#\/lesson\/practice-speak$/);
  await expect(page.locator('header')).toContainText('Speaking practice');
  await expect(page.getByRole('button', { name: "Can't speak right now" })).toBeVisible();
  expectNoErrors(errors);
});

test('without learned words the practice buttons are closed', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', hash: '#/vocab' });
  await expect(page.getByTestId('practice-listen')).toBeDisabled();
  await expect(page.getByTestId('practice-speak')).toContainText('Opens after the first lesson');
  expectNoErrors(errors);
});

test('a listening quest on the map opens the listening practice', async ({ page }) => {
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const errors = await openApp(page, {
    lang: 'en',
    progress: { version: 2, lessons, items: learned(6), quests: { date: today, kinds: ['xp', 'listen', 'perfect'], counts: {}, done: false } },
  });
  await expect(page.getByTestId('quest-go-perfect')).toHaveCount(0);
  await page.getByTestId('quest-go-listen').click();
  await expect(page).toHaveURL(/#\/lesson\/practice-listen$/);
  await expect(page.locator('header')).toContainText('Listening practice');
  expectNoErrors(errors);
});

test('the progress page shares a picture of the progress (saved where sharing files is not possible)', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: () => false, configurable: true }));
  const errors = await openApp(page, { lang: 'en', hash: '#/map/progress', progress: { version: 2, lessons, items: learned(6) } });
  const download = page.waitForEvent('download');
  await page.getByTestId('share-progress').click();
  expect((await download).suggestedFilename()).toBe('halo-progress-pl.jpg');
  await expect(page.getByText('The picture was saved to your downloads.')).toBeVisible();
  expectNoErrors(errors);
});
