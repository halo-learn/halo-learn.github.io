import { COURSE_INFO as C } from './course';
import { addDays, todayKey } from './date';
import { downloadBlob } from './certificateImage';

/**
 * Keeping the learner's progress, which lives only on the phone: the backup file (and when it was last
 * saved), and the iPhone advice to add Halo to the Home Screen, since Safari clears a website's data
 * after a week without a visit. Snoozed reminders come back after a while.
 */

const LAST_BACKUP = 'polish-learn:last-backup';
const BACKUP_LATER = 'polish-learn:backup-later';
const HOME_SCREEN = 'polish-learn:home-screen';

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the reminder simply shows again.
  }
};

/** Saves the backup file and remembers the day. */
export function saveBackup(json: string): void {
  downloadBlob(new Blob([json], { type: 'application/json' }), `${C.name.en.toLowerCase()}-learn-backup-${todayKey()}.json`);
  write(LAST_BACKUP, todayKey());
}

export const lastBackup = (): string | null => read(LAST_BACKUP);

/** A backup is due when none was saved in the last 30 days and the reminder is not snoozed. */
export function backupDue(today = todayKey()): boolean {
  const last = read(LAST_BACKUP);
  const later = read(BACKUP_LATER);
  if (later && later > addDays(today, -30)) return false;
  return !last || last <= addDays(today, -30);
}

export const snoozeBackup = () => write(BACKUP_LATER, todayKey());

/** An iPhone or iPad (iPadOS reports itself as a Mac with a touch screen). */
export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** Opened from the Home Screen as an app, not in a browser tab. */
export function isInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** The Home Screen advice: on an iPhone in Safari, until done; "later" waits a week. */
export function homeScreenDue(today = todayKey()): boolean {
  if (!isIos() || isInstalled()) return false;
  const state = read(HOME_SCREEN);
  if (state === 'done') return false;
  return !state || state <= addDays(today, -7);
}

export const homeScreenDone = () => write(HOME_SCREEN, 'done');
export const homeScreenLater = () => write(HOME_SCREEN, todayKey());
