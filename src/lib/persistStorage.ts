/**
 * Asks the browser to keep the app's storage (the learner's progress) instead of clearing it when space
 * runs low, or, in Safari, after seven days without a visit. Asked once a session, after the first
 * finished lesson: Firefox shows a question, which should not greet a first-time visitor.
 */
let asked = false;

export async function protectStorage(): Promise<boolean | null> {
  if (asked || typeof navigator === 'undefined' || !navigator.storage?.persist) return null;
  asked = true;
  try {
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return null;
  }
}
