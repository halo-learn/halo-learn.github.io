import { expect, test } from '@playwright/test';
import { expectNoErrors, openApp } from './helpers';

/** Pre-launch round: the Halo welcome, About and privacy, beta marks, the first map and lesson, keeping progress. */

const done = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, { completedAt: '2026-11-20', bestAccuracy: 90 }]));
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

test('the welcome screen says what Halo is, and About opens before choosing a language', async ({ page }) => {
  const errors = await openApp(page);
  await expect(page.getByRole('heading', { name: 'Halo' })).toBeVisible();
  await expect(page.getByTestId('welcome-trust')).toContainText('no account · no ads');
  // Polish and Montenegrin are marked beta, English and Hebrew are not.
  await expect(page.getByTestId('welcome-pl').getByTestId('beta-pill')).toBeVisible();
  await expect(page.getByTestId('welcome-cnr').getByTestId('beta-pill')).toBeVisible();
  await expect(page.getByTestId('welcome-en').getByTestId('beta-pill')).toHaveCount(0);

  await page.getByRole('link', { name: /About & privacy/ }).click();
  await expect(page).toHaveURL(/#\/about$/);
  const about = page.getByTestId('about');
  await expect(about.getByTestId('about-data')).toContainText('Gemini');
  await expect(about.getByTestId('about-feedback')).toHaveAttribute('href', 'https://github.com/halo-learn/halo-learn.github.io/issues');
  await about.getByRole('button', { name: /חזרה|Back/ }).click();
  await expect(page.getByTestId('welcome-trust')).toBeVisible();
  expectNoErrors(errors);
});

test('choosing the Polish course says it is beta before the first lesson', async ({ page }) => {
  const errors = await openApp(page);
  await page.getByRole('button', { name: /For English speakers/ }).click();
  await expect(page.getByTestId('course-pl')).toContainText('About 100 phrases for a trip and your first weeks');
  await expect(page.getByTestId('welcome-beta-note')).toBeVisible();
  await page.getByTestId('course-he').click();
  await expect(page.getByTestId('welcome-beta-note')).toHaveCount(0);
  expectNoErrors(errors);
});

test('the first map shows only the first lesson, and its learn card keeps the extras folded', async ({ page }) => {
  const errors = await openApp(page, { lang: 'he' });
  const first = page.getByTestId('first-lesson');
  await expect(first).toContainText('השיעור הראשון · בערך 3 דקות');
  await expect(page.getByTestId('map-stats')).toHaveCount(0);
  await expect(page.getByTestId('profile-prompt')).toHaveCount(0);
  await expect(page.getByTestId('keep-backup')).toHaveCount(0);
  await expect(page.getByTestId('topbar-course').getByTestId('beta-pill')).toBeVisible();

  await first.getByRole('button', { name: 'להתחיל' }).click();
  await expect(page).toHaveURL(/#\/lesson\/u1-L1$/);
  const more = page.getByTestId('learn-more');
  await expect(more).toBeVisible();
  await expect(more).not.toHaveAttribute('open');
  await expect(page.getByText('אמרו את זה בעצמכם')).toBeVisible();
  await more.getByText('איך הוגים את זה? טיפ ופירוק לחלקים').click();
  await expect(more).toHaveAttribute('open');
  expectNoErrors(errors);
});

test('after the first lesson the map shows the stats again', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', progress: { version: 2, lessons: done(['u1-L1']) } });
  await expect(page.getByTestId('map-stats')).toBeVisible();
  await expect(page.getByTestId('first-lesson')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Driving & walking mode/ })).toBeVisible();
  expectNoErrors(errors);
});

test('after three lessons the map suggests a backup once a month; "Not now" puts it off', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', progress: { version: 2, lessons: done(['u1-L1', 'u1-L2', 'u1-L3']) } });
  const card = page.getByTestId('keep-backup');
  await expect(card).toBeVisible();
  const download = page.waitForEvent('download');
  await card.getByRole('button', { name: 'Back up' }).click();
  expect((await download).suggestedFilename()).toMatch(/-learn-backup-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('map-stats')).toBeVisible();
  await expect(page.getByTestId('keep-backup')).toHaveCount(0);

  await page.evaluate(() => localStorage.removeItem('polish-learn:last-backup'));
  await page.reload();
  await page.getByTestId('keep-backup').getByRole('button', { name: 'Not now' }).click();
  await expect(page.getByTestId('keep-backup')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('map-stats')).toBeVisible();
  await expect(page.getByTestId('keep-backup')).toHaveCount(0);
  expectNoErrors(errors);
});

test('Settings links to About and privacy, and back', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', hash: '#/map/settings' });
  await page.getByTestId('settings-about').click();
  await expect(page).toHaveURL(/#\/about$/);
  await expect(page.getByRole('heading', { name: 'About and privacy' })).toBeVisible();
  await page.getByTestId('about').getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/#\/map\/settings$/);
  expectNoErrors(errors);
});

test.describe('on an iPhone in Safari', () => {
  test.use({ userAgent: IPHONE });

  test('the map explains how to add Halo to the Home Screen; "Done" hides it for good', async ({ page }) => {
    const errors = await openApp(page, { lang: 'en', progress: { version: 2, lessons: done(['u1-L1']) } });
    const card = page.getByTestId('keep-home-screen');
    await expect(card).toContainText('Add Halo to your Home Screen');
    await card.getByRole('button', { name: 'Done' }).click();
    await expect(card).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId('map-stats')).toBeVisible();
    await expect(page.getByTestId('keep-home-screen')).toHaveCount(0);
    expectNoErrors(errors);
  });
});
