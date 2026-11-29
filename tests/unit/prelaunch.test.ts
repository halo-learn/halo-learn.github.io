import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isBeta } from '../../src/components/BetaPill';
import { localize } from '../../src/i18n/lang';
import { uiText } from '../../src/i18n/strings';
import { addDays, todayKey } from '../../src/lib/date';
import { backupDue, homeScreenDone, homeScreenDue, homeScreenLater, isIos, snoozeBackup } from '../../src/lib/keepProgress';
import { isSafeToReload } from '../../src/lib/safeReload';

/** Pre-launch round: deferred updates, keeping progress, beta labels and their Polish / Montenegrin text. */

describe('deferred update reload', () => {
  it('waits while a lesson, test, story, chat or role-play is open', () => {
    for (const hash of ['#/lesson/u1-L1', '#/lesson/test-u1', '#/placement', '#/chat/cafe', '#/story/s1', '#/blitz', '#/handsfree/map', '#/review/pl', '#/talk']) {
      expect(isSafeToReload(hash), hash).toBe(false);
    }
  });

  it('reloads on the map, the other tabs, sheets, About and the welcome screen', () => {
    for (const hash of ['', '#', '#/', '#/map', '#/map/settings', '#/vocab', '#/vocab/item/u1-01', '#/progress', '#/about']) {
      expect(isSafeToReload(hash), hash).toBe(true);
    }
  });
});

describe('keeping progress', () => {
  let store: Map<string, string>;
  const setDevice = (userAgent: string, standalone = false) => {
    vi.stubGlobal('navigator', { userAgent, platform: userAgent.includes('iPhone') ? 'iPhone' : 'Win32', maxTouchPoints: 5, standalone });
    vi.stubGlobal('window', { matchMedia: () => ({ matches: standalone }) });
  };

  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('asks for a backup when none was saved, then again 30 days after the last one', () => {
    const today = todayKey();
    expect(backupDue(today)).toBe(true);
    store.set('polish-learn:last-backup', addDays(today, -10));
    expect(backupDue(today)).toBe(false);
    store.set('polish-learn:last-backup', addDays(today, -30));
    expect(backupDue(today)).toBe(true);
  });

  it('"Not now" puts the backup reminder off for 30 days', () => {
    snoozeBackup();
    const today = todayKey();
    expect(backupDue(today)).toBe(false);
    expect(backupDue(addDays(today, 29))).toBe(false);
    expect(backupDue(addDays(today, 31))).toBe(true);
  });

  it('shows the Home Screen advice only on an iPhone in the browser', () => {
    setDevice('Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile');
    expect(isIos()).toBe(false);
    expect(homeScreenDue()).toBe(false);
    setDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1', true);
    expect(homeScreenDue()).toBe(false);
    setDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1');
    expect(homeScreenDue()).toBe(true);
  });

  it('"Later" brings the Home Screen advice back after a week, "Done" never', () => {
    setDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1');
    homeScreenLater();
    const today = todayKey();
    expect(homeScreenDue(today)).toBe(false);
    expect(homeScreenDue(addDays(today, 7))).toBe(true);
    homeScreenDone();
    expect(homeScreenDue(addDays(today, 60))).toBe(false);
  });
});

describe('beta labels and the new texts', () => {
  it('marks Polish and Montenegrin as beta, English and Hebrew not', () => {
    expect(['pl', 'cnr', 'en', 'he'].filter(isBeta)).toEqual(['pl', 'cnr']);
    expect(localize({ he: 'בטא', en: 'beta' }, 'pl')).toBe('beta');
  });

  it('has Polish and Montenegrin text for the new screens', () => {
    const lines: [string, string, string][] = [
      ['To the first lesson', 'Do pierwszej lekcji', 'Na prvu lekciju'],
      ['About and privacy', 'O aplikacji i prywatność', 'O aplikaciji i privatnost'],
      ['Your first lesson · about 3 minutes', 'Pierwsza lekcja · około 3 minut', 'Prva lekcija · oko 3 minuta'],
      ['Keep your progress safe', 'Zadbaj o swoje postępy', 'Sačuvajte svoj napredak'],
      ['Say it yourself', 'Teraz ty: powiedz to', 'Sada vi: recite to'],
      ['Later', 'Później', 'Kasnije'],
      ['Not now', 'Nie teraz', 'Ne sada'],
    ];
    for (const [en, pl, cnr] of lines) {
      expect(uiText(en, 'pl')).toBe(pl);
      expect(uiText(en, 'cnr')).toBe(cnr);
    }
  });
});
