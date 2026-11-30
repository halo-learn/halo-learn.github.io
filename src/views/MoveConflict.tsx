import { ArrowDownToLine, Smartphone } from 'lucide-react';
import logoUrl from '../assets/logo.svg';
import { useLang } from '../i18n/LangContext';

/**
 * Shown once, when the learner arrives from the old address with progress and this address already
 * has different progress of its own: which one to keep. The other one is replaced.
 */
export function MoveConflict({ incoming, here, onBring, onKeep }: { incoming: number; here: number; onBring: () => void; onKeep: () => void }) {
  const { tr } = useLang();
  const choice = 'flex min-h-16 w-full items-center gap-3 rounded-2xl p-4 text-start';
  return (
    <main className="pt-safe grid min-h-dvh place-items-center bg-slate-50 px-4 py-8" data-testid="move-conflict">
      <div className="w-full max-w-md space-y-4">
        <img src={logoUrl} alt="" className="size-14 rounded-2xl" />
        <h1 className="text-2xl font-black text-slate-900">{tr('איזו התקדמות לשמור?', 'Which progress should we keep?')}</h1>
        <p className="leading-relaxed text-slate-700">
          {tr(
            'ל-Halo יש כתובת חדשה. יש התקדמות גם בכתובת הישנה וגם כאן, והן שונות. נשמור רק את מה שתבחרו.',
            'Halo has a new address. There is progress both at the old address and here, and they differ. We will keep only the one you choose.',
          )}
        </p>
        <button type="button" onClick={onBring} className={`${choice} bg-brand-600 text-white shadow-sm`} data-testid="move-bring">
          <ArrowDownToLine className="size-6 shrink-0" aria-hidden />
          <span>
            <span className="block font-bold">{tr('מהכתובת הישנה', 'From the old address')}</span>
            <span className="block text-sm opacity-90">
              {tr('שיעורים שהושלמו', 'Lessons completed')}: {incoming}
            </span>
          </span>
        </button>
        <button type="button" onClick={onKeep} className={`${choice} bg-white text-slate-900 ring-1 ring-slate-300`} data-testid="move-keep">
          <Smartphone className="size-6 shrink-0 text-brand-600" aria-hidden />
          <span>
            <span className="block font-bold">{tr('מה שיש כאן', 'What is here')}</span>
            <span className="block text-sm text-slate-600">
              {tr('שיעורים שהושלמו', 'Lessons completed')}: {here}
            </span>
          </span>
        </button>
      </div>
    </main>
  );
}
