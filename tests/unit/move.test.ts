import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { uiText } from '../../src/i18n/strings';
import { lessonsIn, moveInHash, packMove, planMove, unpackMove } from '../../src/lib/move';

/** Halo's own address: the learner's data travels from the old address in the link, and is saved here. */

const progress = (ids: string[]) => JSON.stringify({ version: 2, lessons: Object.fromEntries(ids.map((id) => [id, { completedAt: '2026-11-20', bestAccuracy: 90 }])) });
const base64url = (text: string) => Buffer.from(text).toString('base64url');

describe('the link that carries the progress', () => {
  it('packs and unpacks every entry, compressed', async () => {
    const data = { 'polish-learn:lang': 'he', 'polish-learn:progress:v1': progress(['u1-L1', 'u1-L2']), 'polish-learn:say-history:pl': '["dzień dobry"]' };
    const packed = await packMove({ v: 1, to: '#/vocab', data });
    expect(packed.startsWith('z')).toBe(true);
    expect(packed).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(await unpackMove(packed)).toEqual({ v: 1, to: '#/vocab', data });
  });

  it('reads the uncompressed form too', async () => {
    const packed = 'j' + base64url(JSON.stringify({ v: 1, to: '#/map', data: { 'polish-learn:lang': 'en' } }));
    expect(await unpackMove(packed)).toEqual({ v: 1, to: '#/map', data: { 'polish-learn:lang': 'en' } });
  });

  it('keeps only the app\'s own text entries, and a plain screen address', async () => {
    const raw = { v: 1, to: 'https://example.com/', data: { 'polish-learn:lang': 'pl', 'other-site': 'x', 'polish-learn:nakdan:v1': '{}', 'polish-learn:moved': '2026', 'polish-learn:theme': 5 } };
    expect(await unpackMove('j' + base64url(JSON.stringify(raw)))).toEqual({ v: 1, to: '#/', data: { 'polish-learn:lang': 'pl' } });
  });

  it('turns a damaged link into nothing', async () => {
    for (const packed of ['zzz-not-real', 'jnot base64!', 'x' + base64url('{}'), 'j' + base64url('{"v":2,"data":{}}'), '']) {
      expect(await unpackMove(packed), packed).toBeNull();
    }
  });

  it('finds the packed data only in a "#move=" address', () => {
    expect(moveInHash('#move=zAbC')).toBe('zAbC');
    expect(moveInHash('#/map')).toBeNull();
    expect(moveInHash('')).toBeNull();
  });

  it('the bridge page at the old address packs the data the same way', () => {
    const bridge = readFileSync('bridge/index.html', 'utf8');
    expect(bridge).toContain("new CompressionStream('deflate')");
    expect(bridge).toContain("'#move=' + packed");
    expect(bridge).toContain("['polish-learn:nakdan:v1', 'polish-learn:moved']");
    expect(bridge).toContain('JSON.stringify({ v: 1, to, data })');
  });
});

describe('saving the moved progress', () => {
  it('counts lessons across all courses', () => {
    expect(lessonsIn({ 'polish-learn:progress:v1': progress(['u1-L1']), 'polish-learn:progress:he:v1': progress(['h0-L1', 'h0-L2']), 'polish-learn:lang': 'he' })).toBe(3);
    expect(lessonsIn({ 'polish-learn:progress:v1': 'not json' })).toBe(0);
  });

  it('saves without asking when this address has no lessons, and asks when it has different ones', () => {
    const old = { 'polish-learn:lang': 'he', 'polish-learn:progress:v1': progress(['u1-L1', 'u1-L2']) };
    expect(planMove(old, {})).toBe('save');
    expect(planMove(old, { 'polish-learn:lang': 'en', 'polish-learn:progress:v1': progress([]) })).toBe('save');
    expect(planMove(old, { ...old, 'polish-learn:theme': 'dark' })).toBe('same');
    expect(planMove(old, { 'polish-learn:progress:v1': progress(['u1-L1']) })).toBe('ask');
  });

  it('has Polish and Montenegrin text for the question', () => {
    expect(uiText('Which progress should we keep?', 'pl')).toBe('Które postępy zachować?');
    expect(uiText('From the old address', 'cnr')).toBe('Sa stare adrese');
    expect(uiText('Lessons completed', 'pl')).toBe('Ukończone lekcje');
  });
});
