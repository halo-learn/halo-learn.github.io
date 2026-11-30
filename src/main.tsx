import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-sans-hebrew/400.css';
import '@fontsource/ibm-plex-sans-hebrew/500.css';
import '@fontsource/ibm-plex-sans-hebrew/600.css';
import '@fontsource/ibm-plex-sans-hebrew/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './index.css';
import { App } from './App';
import { LangProvider } from './i18n/LangContext';
import { ThemeProvider } from './i18n/ThemeContext';
import { ProgressProvider } from './state/ProgressContext';
import { MicProvider } from './state/MicContext';
import { initPwaUpdates } from './lib/pwaUpdate';
import { initInstallPrompt } from './lib/install';
import { loadManifest } from './lib/voiceClips';
import { COURSE } from './lib/course';
import { lessonsIn, moveInHash, planMove, saveMove, storedHere, unpackMove } from './lib/move';
import { MoveConflict } from './views/MoveConflict';

const root = createRoot(document.getElementById('root')!);

function start() {
  initPwaUpdates();
  initInstallPrompt();
  // Styles that depend on the course (Hebrew course text reads right to left, index.css).
  document.documentElement.dataset.course = COURSE;
  // Natural-voice clip index; until it arrives (or if it is missing) the device voice is used.
  void loadManifest();

  root.render(
    <StrictMode>
      <ThemeProvider>
        <LangProvider>
          <ProgressProvider>
            <MicProvider>
              <App />
            </MicProvider>
          </ProgressProvider>
        </LangProvider>
      </ThemeProvider>
    </StrictMode>,
  );
}

/**
 * Arriving from the old address with the learner's data in the link (lib/move): save it, or ask
 * which progress to keep, then load the app afresh so every part reads the saved data.
 */
async function receiveMove(packed: string) {
  const open = (to: string) => {
    history.replaceState(null, '', to);
    location.reload();
  };
  const move = await unpackMove(packed);
  if (!move) return open('#/');
  const here = storedHere();
  const plan = planMove(move.data, here);
  if (plan === 'same') return open(move.to);
  if (plan === 'save') {
    saveMove(move.data);
    return open(move.to);
  }
  root.render(
    <StrictMode>
      <ThemeProvider>
        <LangProvider>
          <MoveConflict
            incoming={lessonsIn(move.data)}
            here={lessonsIn(here)}
            onBring={() => {
              saveMove(move.data);
              open(move.to);
            }}
            onKeep={() => open('#/')}
          />
        </LangProvider>
      </ThemeProvider>
    </StrictMode>,
  );
}

const packed = moveInHash(location.hash);
if (packed) void receiveMove(packed);
else start();
