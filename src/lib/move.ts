/**
 * Moving the learner's data from the old address (hanan87.github.io/learn) to Halo's own address.
 *
 * Progress lives in localStorage, which belongs to a single origin, so the old address (now a small
 * bridge page, bridge/index.html) packs every "polish-learn:" entry into the link it forwards to:
 * https://halo-learn.github.io/#move=<packed>. This side unpacks it and saves it, and asks first
 * when this address already holds different progress of its own. bridge/index.html packs the data
 * exactly as packMove() does.
 */

export const NEW_HOME = 'https://halo-learn.github.io/';
export const MOVE_PREFIX = '#move=';
const KEY_PREFIX = 'polish-learn:';
/** Not carried over: a re-fetchable cache that would only lengthen the link, and the bridge's own note. */
export const LEFT_BEHIND = new Set(['polish-learn:nakdan:v1', 'polish-learn:moved']);

export interface Move {
  v: 1;
  /** The screen the learner was headed to, as a hash route ("#/map"). */
  to: string;
  data: Record<string, string>;
}

function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const s = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

async function through(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  const out = new Blob([bytes]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** "z" + deflate + base64url, or "j" + base64url of the plain JSON where the browser cannot compress. */
export async function packMove(move: Move): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(move));
  try {
    return 'z' + toBase64Url(await through(json, new CompressionStream('deflate')));
  } catch {
    return 'j' + toBase64Url(json);
  }
}

/** The move in a link, keeping only "polish-learn:" text entries; null when the link is damaged. */
export async function unpackMove(packed: string): Promise<Move | null> {
  try {
    let bytes = fromBase64Url(packed.slice(1));
    if (packed[0] === 'z') bytes = await through(bytes, new DecompressionStream('deflate'));
    else if (packed[0] !== 'j') return null;
    const raw = JSON.parse(new TextDecoder().decode(bytes));
    if (raw?.v !== 1 || !raw.data || typeof raw.data !== 'object') return null;
    const data: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw.data)) {
      if (k.startsWith(KEY_PREFIX) && !LEFT_BEHIND.has(k) && typeof v === 'string') data[k] = v;
    }
    const to = typeof raw.to === 'string' && /^#\/[^#]*$/.test(raw.to) ? raw.to : '#/';
    return { v: 1, to, data };
  } catch {
    return null;
  }
}

/** The packed move in a "#move=…" address, or null for any other address. */
export function moveInHash(hash: string): string | null {
  return hash.startsWith(MOVE_PREFIX) ? hash.slice(MOVE_PREFIX.length) : null;
}

/** Every "polish-learn:" entry this address already holds. */
export function storedHere(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(KEY_PREFIX)) out[k] = localStorage.getItem(k) ?? '';
    }
  } catch {
    // Storage blocked: nothing here.
  }
  return out;
}

/** Lessons finished across all courses. */
export function lessonsIn(data: Record<string, string>): number {
  let n = 0;
  for (const [k, v] of Object.entries(data)) {
    if (!k.startsWith('polish-learn:progress')) continue;
    try {
      n += Object.keys(JSON.parse(v)?.lessons ?? {}).length;
    } catch {
      // A damaged entry counts as no lessons.
    }
  }
  return n;
}

/**
 * What to do with a move: nothing when this address already has the same data, save it when this
 * address has no lessons of its own, otherwise ask which progress to keep.
 */
export function planMove(incoming: Record<string, string>, here: Record<string, string>): 'same' | 'save' | 'ask' {
  if (Object.entries(incoming).every(([k, v]) => here[k] === v)) return 'same';
  return lessonsIn(here) > 0 ? 'ask' : 'save';
}

/** Replaces everything this address holds with the moved data. */
export function saveMove(data: Record<string, string>): void {
  for (const k of Object.keys(storedHere())) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
}
