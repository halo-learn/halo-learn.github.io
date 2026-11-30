import { addDays, todayKey } from './date';

/**
 * Installing Halo as an app where the browser offers it (Chrome and Edge on Android and computers):
 * the browser's own install event is kept and shown later from the app's own card and Settings, after
 * the first lesson, instead of the browser's banner during the first minute. iPhones have no such
 * event; they get the Home Screen advice instead (lib/keepProgress).
 */

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const LATER = 'polish-learn:install-later';
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

export function initInstallPrompt(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    offer = e as InstallEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    offer = null;
    notify();
  });
}

export const canInstall = (): boolean => offer !== null;

export function subscribeInstall(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Shows the browser's install dialog; true when the learner accepted. */
export async function promptInstall(): Promise<boolean> {
  const e = offer;
  if (!e) return false;
  offer = null;
  notify();
  await e.prompt();
  return (await e.userChoice).outcome === 'accepted';
}

/** The map's install card: while the browser offers it, unless put off in the last 30 days. */
export function installDue(today = todayKey()): boolean {
  if (!canInstall()) return false;
  let later: string | null = null;
  try {
    later = localStorage.getItem(LATER);
  } catch {
    // Storage blocked: the card simply shows.
  }
  return !later || later <= addDays(today, -30);
}

export function installLater(): void {
  try {
    localStorage.setItem(LATER, todayKey());
  } catch {
    // Storage blocked: the card shows again next time.
  }
}
