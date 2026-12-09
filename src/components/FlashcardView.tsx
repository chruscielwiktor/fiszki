import { Volume2 } from 'lucide-react';
import type { AccentType, Flashcard } from '../types/flashcard';
import { isSpeechSupported, speakEnglishText } from '../utils/speech';

interface FlashcardViewProps {
  card: Flashcard;
  frontSide: 'english' | 'polish';
  isFlipped: boolean;
  accent: AccentType;
  onFlip: () => void;
}

export function FlashcardView({
  card,
  frontSide,
  isFlipped,
  accent,
  onFlip,
}: FlashcardViewProps) {
  const speechAvailable = isSpeechSupported();
  const accentLabel = accent === 'en-US' ? 'US' : 'UK';

  const frontIsEnglish = frontSide === 'english';
  const showEnglishNow = (frontIsEnglish && !isFlipped) || (!frontIsEnglish && isFlipped);

  const renderEnglishFace = (isVisible: boolean, faceRoleClass: string) => (
    <div
      aria-hidden={!isVisible}
      className={`flashcard-face ${faceRoleClass} ${
        isVisible ? 'flashcard-face-visible pointer-events-auto' : 'flashcard-face-hidden pointer-events-none'
      } rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-10 flex flex-col justify-between overflow-hidden`}
    >
      {/* Full-card flip trigger underneath foreground audio buttons (no nested buttons!) */}
      <button
        type="button"
        tabIndex={isVisible ? 0 : -1}
        onClick={onFlip}
        aria-label="Obróć fiszkę"
        className="absolute inset-0 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      />

      {/* Top metadata & audio button */}
      <div className="relative z-10 flex items-center justify-between gap-3 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-blue-600 dark:text-blue-400">Angielski</span>
          {card.partOfSpeech && (
            <>
              <span aria-hidden="true">·</span>
              <span>{card.partOfSpeech}</span>
            </>
          )}
          {card.ipa && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono-ipa text-slate-600 dark:text-slate-300">{card.ipa}</span>
            </>
          )}
        </div>

        <button
          type="button"
          tabIndex={isVisible ? 0 : -1}
          disabled={!speechAvailable}
          onClick={(e) => {
            e.stopPropagation();
            speakEnglishText(card.english, accent);
          }}
          aria-label={`Odtwórz wymowę słówka ${card.english} (${accentLabel})`}
          title={speechAvailable ? `Wymowa (${accentLabel})` : 'Synteza mowy niedostępna w tej przeglądarce'}
          className="pointer-events-auto h-10 px-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 shrink-0"
        >
          <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>{accentLabel}</span>
        </button>
      </div>

      {/* Main English Word & Example */}
      <div className="relative z-10 my-auto py-4 flex flex-col items-center text-center pointer-events-none">
        <h2 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight text-balance leading-tight">
          {card.english}
        </h2>

        {card.example && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 w-full max-w-lg flex flex-col items-center gap-2">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              “{card.example}”
            </p>
            {speechAvailable && (
              <button
                type="button"
                tabIndex={isVisible ? 0 : -1}
                onClick={(e) => {
                  e.stopPropagation();
                  speakEnglishText(card.example ?? '', accent);
                }}
                aria-label="Odtwórz zdanie przykładowe po angielsku"
                className="pointer-events-auto inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline py-1 px-2 rounded cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Posłuchaj zdania</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom hint */}
      <div className="relative z-10 text-center text-xs text-slate-400 dark:text-slate-500 pointer-events-none">
        {isFlipped
          ? 'Oceń swoją znajomość poniżej (1 / 2 / 3) lub kliknij, aby obrócić'
          : 'Kliknij kartę lub naciśnij Spację, aby zobaczyć tłumaczenie'}
      </div>
    </div>
  );

  const renderPolishFace = (isVisible: boolean, faceRoleClass: string) => (
    <div
      aria-hidden={!isVisible}
      className={`flashcard-face ${faceRoleClass} ${
        isVisible ? 'flashcard-face-visible pointer-events-auto' : 'flashcard-face-hidden pointer-events-none'
      } rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-10 flex flex-col justify-between overflow-hidden`}
    >
      <button
        type="button"
        tabIndex={isVisible ? 0 : -1}
        onClick={onFlip}
        aria-label="Obróć fiszkę"
        className="absolute inset-0 rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      />

      {/* Top metadata */}
      <div className="relative z-10 flex items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">Polski</span>
          {card.partOfSpeech && (
            <>
              <span aria-hidden="true">·</span>
              <span>{card.partOfSpeech}</span>
            </>
          )}
        </div>

        <span className="text-xs text-slate-400 dark:text-slate-500">
          {frontIsEnglish ? 'Rewers' : 'Awers'}
        </span>
      </div>

      {/* Main Polish Translation & Example Translation */}
      <div className="relative z-10 my-auto py-4 flex flex-col items-center text-center pointer-events-none">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight text-balance leading-tight">
          {card.polish}
        </h2>

        {card.examplePl && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 w-full max-w-lg">
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              „{card.examplePl}”
            </p>
          </div>
        )}
      </div>

      {/* Bottom hint */}
      <div className="relative z-10 text-center text-xs text-slate-400 dark:text-slate-500 pointer-events-none">
        {isFlipped
          ? 'Oceń swoją znajomość poniżej (1 / 2 / 3) lub kliknij, aby obrócić'
          : 'Kliknij kartę lub naciśnij Spację, aby zobaczyć słówko po angielsku'}
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-2xl mx-auto flashcard-scene">
      <div
        data-testid="flashcard-stage"
        data-flipped={isFlipped ? 'true' : 'false'}
        data-showing={showEnglishNow ? 'english' : 'polish'}
        className={`relative w-full min-h-[340px] sm:min-h-[380px] flashcard-body ${
          isFlipped ? 'is-flipped' : ''
        }`}
      >
        {frontIsEnglish
          ? renderEnglishFace(!isFlipped, 'flashcard-face-front')
          : renderPolishFace(!isFlipped, 'flashcard-face-front')}

        {frontIsEnglish
          ? renderPolishFace(isFlipped, 'flashcard-face-back')
          : renderEnglishFace(isFlipped, 'flashcard-face-back')}
      </div>
    </div>
  );
}
