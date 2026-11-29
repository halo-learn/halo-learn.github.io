import { CheckCircle2, ChevronDown, Globe2, Lightbulb, Mic, PlusCircle } from 'lucide-react';
import { itemText, type LearningItem } from '../data/types';
import { useLang } from '../i18n/LangContext';
import { useProgress } from '../state/ProgressContext';
import { FormalityBadge } from './FormalityBadge';
import { ItemPicture } from './ItemPicture';
import { pictureOf } from '../data/pictures';
import { GenderNote } from './GenderNote';
import { ItemStats } from './ItemStats';
import { Phonetic } from './Phonetic';
import { PolishSyllables } from './PolishSyllables';
import { PronunciationPractice } from './PronunciationPractice';
import { SpeakControls } from './SpeakControls';

interface Props {
  item: LearningItem;
  showPractice?: boolean;
  showLearnButton?: boolean;
  /**
   * The learn card in a lesson: the word, its sound and meaning, listening and saying it. The tip, the
   * cultural note and the end-to-start playback wait under "How do you say it?", so a first card is not
   * six new ideas at once.
   */
  calm?: boolean;
}

/** Full presentation of one learning item: text, stress, transcription, tips, audio and pronunciation practice. */
export function ItemDetail({ item, showPractice = true, showLearnButton = true, calm = false }: Props) {
  const { isLearned, markLearned, state } = useProgress();
  const { tr, lang } = useLang();
  const text = itemText(item, lang);
  const learned = isLearned(item.id);
  const best = state.items[item.id]?.bestPronunciation;

  return (
    <div className="space-y-5">
      <div className="space-y-2 pt-2 text-center">
        {pictureOf(item.id) && (
          <div className="mx-auto mb-3 grid size-32 place-items-center rounded-[28px] bg-white shadow-sm ring-1 ring-slate-200/80">
            <ItemPicture itemId={item.id} className="size-24" />
          </div>
        )}
        {!(calm && item.formality === 'neutral') && (
          <div className="flex justify-center">
            <FormalityBadge formality={item.formality} />
          </div>
        )}
        <PolishSyllables notation={item.syllablesPolish} size="xl" />
        <Phonetic he={item.phoneticHebrew} en={item.phoneticEnglish} size="lg" />
        <p className="text-lg font-medium text-slate-600">{text.meaning}</p>
      </div>

      <GenderNote item={item} />

      <SpeakControls text={item.polish} backchainingSteps={item.backchainingSteps} showChain={!calm} />

      {calm ? (
        <details className="group rounded-2xl bg-white ring-1 ring-slate-200/80" data-testid="learn-more">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 font-semibold text-slate-700 [&::-webkit-details-marker]:hidden">
            {tr('איך הוגים את זה? טיפ ופירוק לחלקים', 'How do you say it? A tip and step by step')}
            <ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180" aria-hidden />
          </summary>
          <div className="space-y-3 px-4 pb-4">
            <Tip text={text.tip} />
            {text.note && <Note text={text.note} />}
            <SpeakControls text={item.polish} backchainingSteps={item.backchainingSteps} compact chainOnly />
          </div>
        </details>
      ) : (
        <>
          <Tip text={text.tip} />
          {text.note && <Note text={text.note} />}
        </>
      )}

      {learned && <ItemStats itemId={item.id} />}

      {showPractice && (
        <section className="space-y-3">
          <h3 className="flex items-center gap-1.5 text-base font-bold text-slate-800">
            <Mic className="size-4" aria-hidden /> {calm ? tr('אמרו את זה בעצמכם', 'Say it yourself') : tr('תרגול הגייה', 'Pronunciation practice')}
            {best != null && <span className="ms-auto text-xs font-medium text-slate-500">{tr('שיא', 'Best')}: {best}%</span>}
          </h3>
          <PronunciationPractice target={item.polish} itemId={item.id} articulationTip={text.tip} backchainingSteps={item.backchainingSteps} />
        </section>
      )}

      {showLearnButton && (
        <button
          type="button"
          disabled={learned}
          onClick={() => markLearned(item.id)}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-bold transition active:scale-[0.98] ${
            learned ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-emerald-600 text-white shadow-md hover:bg-emerald-700'
          }`}
        >
          {learned ? <CheckCircle2 className="size-5" /> : <PlusCircle className="size-5" />}
          {learned ? tr('נלמד – נמצא במאגר החזרה', 'Learned – in your review deck') : tr('סמן כנלמד והוסף לחזרה (+10 XP)', 'Mark as learned & add to review (+10 XP)')}
        </button>
      )}
    </div>
  );
}

function Tip({ text }: { text: string }) {
  const { tr } = useLang();
  return (
    <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
      <p className="mb-1 flex items-center gap-1.5 text-sm font-bold text-amber-800">
        <Lightbulb className="size-4" aria-hidden />
        {tr('מיקום הלשון והשפתיים', 'Tongue & lip position')}
      </p>
      <p className="text-sm leading-relaxed text-amber-950">{text}</p>
    </div>
  );
}

function Note({ text }: { text: string }) {
  const { tr } = useLang();
  return (
    <div className="rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-200">
      <p className="mb-1 flex items-center gap-1.5 text-sm font-bold text-sky-800">
        <Globe2 className="size-4" aria-hidden />
        {tr('הקשר תרבותי', 'Cultural note')}
      </p>
      <p className="text-sm leading-relaxed text-sky-950">{text}</p>
    </div>
  );
}

