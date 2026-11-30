import { expect, test, type Page } from '@playwright/test';
import { expectNoErrors, openApp } from './helpers';

/** Reaching more learners: answering from the keyboard on a computer, and installing Halo as an app. */

const done = (ids: string[]) => ({ version: 2, lessons: Object.fromEntries(ids.map((id) => [id, { completedAt: '2026-11-20', bestAccuracy: 90 }])) });

/** Fires the browser's install offer, as Chrome does when the app can be installed. */
async function offerInstall(page: Page) {
  await page.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true }) as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
    e.prompt = async () => {
      (window as unknown as { prompted: boolean }).prompted = true;
    };
    e.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(e);
  });
}

test('on a computer, number keys answer and Enter continues', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-speech', 'the keyboard is for computers');
  const errors = await openApp(page, { lang: 'en', hash: '#/lesson/u1-L2', progress: done(['u1-L1']) });
  const choices = page.locator('[data-choice]');
  // Learn cards first: Enter is "Got it, continue".
  for (let i = 0; i < 20 && !(await choices.first().isVisible()); i++) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }
  await expect(choices.first()).toBeVisible();
  // With a mouse, each answer shows its number (a CSS counter).
  expect(await choices.first().evaluate((el) => getComputedStyle(el, '::after').content)).toBe('counter(choice)');

  await page.keyboard.press('2');
  const next = page.getByRole('button', { name: /^(Continue|Finish)/ });
  await expect(next).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(next).toHaveCount(0);
  expectNoErrors(errors);
});

test('where the browser offers it, the map and Settings offer to install Halo', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en', progress: done(['u1-L1']) });
  await expect(page.getByTestId('map-stats')).toBeVisible();
  await expect(page.getByTestId('keep-install')).toHaveCount(0);

  await offerInstall(page);
  const card = page.getByTestId('keep-install');
  await expect(card).toContainText('Install Halo');
  await card.getByRole('button', { name: 'Install' }).click();
  expect(await page.evaluate(() => (window as unknown as { prompted?: boolean }).prompted)).toBe(true);
  await expect(card).toHaveCount(0);

  // "Not now" puts the card off; Settings still offers it.
  await offerInstall(page);
  await card.getByRole('button', { name: 'Not now' }).click();
  await expect(card).toHaveCount(0);
  await page.goto('/#/map/settings');
  await offerInstall(page);
  await expect(page.getByTestId('install-settings')).toContainText('Install as an app');
  await expect(page.getByTestId('keep-install')).toHaveCount(0);
  expectNoErrors(errors);
});

test('before the first lesson the install card waits', async ({ page }) => {
  const errors = await openApp(page, { lang: 'en' });
  await expect(page.getByTestId('first-lesson')).toBeVisible();
  await offerInstall(page);
  await expect(page.getByTestId('keep-install')).toHaveCount(0);
  expectNoErrors(errors);
});
