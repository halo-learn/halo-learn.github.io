/** Screens where a reload would lose work in progress: a lesson or test, a story, a chat or role-play, the review notes… */
const BUSY_SCREENS = new Set(['lesson', 'placement', 'chat', 'story', 'blitz', 'handsfree', 'review', 'talk']);

/** True when the app can reload without losing anything: the learner is on a tab, a sheet or the welcome screen. */
export function isSafeToReload(hash: string): boolean {
  const screen = hash.replace(/^#\/?/, '').split('/')[0];
  return !BUSY_SCREENS.has(screen);
}
