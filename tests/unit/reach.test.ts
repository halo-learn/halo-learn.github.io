import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { uiText } from '../../src/i18n/strings';
import { installDue } from '../../src/lib/install';

/** Reaching more learners: the shared-link preview, the app's Home Screen name and shortcuts, installing. */

describe('the shared link', () => {
  it('has a preview with a picture, at the new address', () => {
    const html = readFileSync('index.html', 'utf8');
    for (const tag of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) expect(html, tag).toContain(tag);
    expect(html).toContain('content="https://halo-learn.github.io/og.png"');
    expect(html).toContain('<meta name="apple-mobile-web-app-title" content="Halo" />');
    expect(existsSync('public/og.png')).toBe(true);
    // An old link shared in a chat shows the same preview.
    expect(readFileSync('bridge/index.html', 'utf8')).toContain('content="https://halo-learn.github.io/og.png"');
  });

  it('the installed app has shortcuts to its tabs, and the preview picture is not cached offline', () => {
    const config = readFileSync('vite.config.ts', 'utf8');
    for (const url of ['./#/say', './#/vocab', './#/talk']) expect(config).toContain(url);
    expect(config).toContain("'**/og.png'");
  });
});

describe('installing as an app', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is offered only when the browser offers it', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
    expect(installDue()).toBe(false);
  });

  it('has Polish and Montenegrin text', () => {
    expect(uiText('Install Halo', 'pl')).toBe('Zainstaluj Halo');
    expect(uiText('Install', 'cnr')).toBe('Instaliraj');
    expect(uiText('Install as an app', 'pl')).toBe('Zainstaluj jako aplikację');
  });
});
