import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { packMove } from '../../src/lib/move';
import { expectNoErrors, openApp, progress as readProgress } from './helpers';

/** Halo's own address: the old address forwards with the learner's progress, and the app saves it. */

const done = (ids: string[]) => ({ version: 2, lessons: Object.fromEntries(ids.map((id) => [id, { completedAt: '2026-11-20', bestAccuracy: 90 }])) });
const lessons = async (page: Parameters<typeof readProgress>[0]) => Object.keys((await readProgress(page))?.lessons ?? {}).sort();

test('the old address forwards with the progress, and the new one saves it', async ({ page }) => {
  const bridge = readFileSync('bridge/index.html', 'utf8');
  await page.route('https://hanan87.github.io/**', (r) => r.fulfill({ contentType: 'text/html', body: bridge }));
  await page.route('https://halo-learn.github.io/**', (r) => (r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: '<p>new</p>' }) : r.abort()));
  await page.addInitScript((p) => {
    if (location.hostname !== 'hanan87.github.io' || sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('polish-learn:lang', 'en');
    localStorage.setItem('polish-learn:progress:v1', JSON.stringify(p));
    localStorage.setItem('polish-learn:nakdan:v1', '{"cache":"stays behind"}');
  }, done(['u1-L1', 'u1-L2']));

  await page.goto('https://hanan87.github.io/learn/#/vocab');
  await page.waitForURL(/^https:\/\/halo-learn\.github\.io\/#move=z[\w-]+$/);
  const hash = new URL(page.url()).hash;

  // The second visit to the old address forwards without the data: it has already moved.
  await page.goto('https://hanan87.github.io/learn/#/map');
  await page.waitForURL('https://halo-learn.github.io/#/map');

  const errors = await openApp(page, { hash });
  await expect(page).toHaveURL(/#\/vocab$/);
  expect(await lessons(page)).toEqual(['u1-L1', 'u1-L2']);
  expect(await page.evaluate(() => [localStorage.getItem('polish-learn:lang'), localStorage.getItem('polish-learn:nakdan:v1')])).toEqual(['en', null]);
  expectNoErrors(errors);
});

test('arriving with different progress asks which to keep; "From the old address" brings it', async ({ page }) => {
  const packed = await packMove({ v: 1, to: '#/map', data: { 'polish-learn:lang': 'en', 'polish-learn:progress:v1': JSON.stringify(done(['u1-L1', 'u1-L2', 'u1-L3'])) } });
  const errors = await openApp(page, { lang: 'en', progress: done(['u1-L1']), hash: `#move=${packed}` });
  await expect(page.getByTestId('move-conflict')).toContainText('Which progress should we keep?');
  await expect(page.getByTestId('move-bring')).toContainText('Lessons completed: 3');
  await expect(page.getByTestId('move-keep')).toContainText('Lessons completed: 1');
  await page.getByTestId('move-bring').click();
  await expect(page).toHaveURL(/#\/map$/);
  await expect(page.getByTestId('map-stats')).toBeVisible();
  expect(await lessons(page)).toEqual(['u1-L1', 'u1-L2', 'u1-L3']);
  expectNoErrors(errors);
});

test('"What is here" keeps this address\'s progress (in Hebrew)', async ({ page }) => {
  const packed = await packMove({ v: 1, to: '#/vocab', data: { 'polish-learn:lang': 'he', 'polish-learn:progress:v1': JSON.stringify(done(['u1-L1', 'u1-L2'])) } });
  const errors = await openApp(page, { lang: 'he', progress: done(['u1-L3']), hash: `#move=${packed}` });
  await expect(page.getByRole('heading', { name: 'איזו התקדמות לשמור?' })).toBeVisible();
  await page.getByTestId('move-keep').click();
  await expect(page.getByTestId('map-stats')).toBeVisible();
  expect(await lessons(page)).toEqual(['u1-L3']);
  expectNoErrors(errors);
});

test('a damaged link just opens the app', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', progress: done(['u1-L1']), hash: '#move=zzz-not-real' });
  await expect(page.getByTestId('map-stats')).toBeVisible();
  await expect(page.getByTestId('move-conflict')).toHaveCount(0);
  expect(await lessons(page)).toEqual(['u1-L1']);
  expectNoErrors(errors);
});
