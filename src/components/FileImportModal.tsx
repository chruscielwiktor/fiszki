import { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, Upload, X } from 'lucide-react';
import type { Deck, ImportParseResult, ParsedCardInput } from '../types/flashcard';
import { parseUploadedFile } from '../utils/parser';

interface FileImportModalProps {
  isOpen: boolean;
  decks: Deck[];
  activeDeckId: string;
  onClose: () => void;
  onConfirmNewDeck: (name: string, cards: ParsedCardInput[]) => void;
  onConfirmAddToExisting: (deckId: string, cards: ParsedCardInput[]) => void;
}

export function FileImportModal({
  isOpen,
  decks,
  activeDeckId,
  onClose,
  onConfirmNewDeck,
  onConfirmAddToExisting,
}: FileImportModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parseResult, setParseResult] = useState<ImportParseResult | null>(null);
  const [importTarget, setImportTarget] = useState<'new' | 'existing'>('new');
  const [newDeckName, setNewDeckName] = useState('');
  const [existingDeckId, setExistingDeckId] = useState(activeDeckId);
  const [nameError, setNameError] = useState('');

  if (!isOpen) return null;

  const processFile = async (file: File) => {
    setFileName(file.name);
    setNameError('');
    try {
      const content = await file.text();
      const result = parseUploadedFile(file.name, content);
      setParseResult(result);
      if (result.ok && result.deckName) {
        setNewDeckName(result.deckName);
      } else {
        const fallback = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
        setNewDeckName(fallback || 'Zaimportowany zestaw');
      }
    } catch {
      setParseResult({
        ok: false,
        cards: [],
        skippedLines: 0,
        detectedFormat: 'txt',
        error: 'Nie udało się odczytać zawartości wybranego pliku.',
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleConfirm = () => {
    if (!parseResult || !parseResult.ok) return;

    if (importTarget === 'new') {
      const trimmed = newDeckName.trim();
      if (!trimmed) {
        setNameError('Podaj nazwę nowego zestawu.');
        return;
      }
      onConfirmNewDeck(trimmed, parseResult.cards);
    } else {
      onConfirmAddToExisting(existingDeckId, parseResult.cards);
    }
    // Reset state after confirm
    setFileName('');
    setParseResult(null);
    setNewDeckName('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="file-import-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h2
            id="file-import-title"
            className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
          >
            Importuj fiszki z pliku
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij okno importu pliku"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* File Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40'
            }`}
          >
            <input
              ref={fileInputRef}
              id="flashcard-file-input"
              type="file"
              accept=".csv,.txt,.json,text/csv,text/plain,application/json"
              onChange={handleFileChange}
              className="sr-only"
            />
            <Upload className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-2.5" />
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {fileName ? `Wybrany plik: ${fileName}` : 'Przeciągnij plik tutaj lub wybierz z dysku'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Obsługiwane formaty: <code className="font-mono-ipa">.csv</code>,{' '}
              <code className="font-mono-ipa">.txt</code>,{' '}
              <code className="font-mono-ipa">.json</code>
            </p>
            <label
              htmlFor="flashcard-file-input"
              className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>Wybierz plik</span>
            </label>
          </div>

          {/* Supported Format Reference */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-xs text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              Obsługiwana struktura plików:
            </p>
            <p>
              <strong>.txt / .csv</strong> (separatory{' '}
              <code className="font-mono-ipa">;</code>, tabulator,{' '}
              <code className="font-mono-ipa">,</code> lub{' '}
              <code className="font-mono-ipa">-</code>):{' '}
              <code className="font-mono-ipa">
                angielski; polski; przykład; tłumaczenie przykładu
              </code>
            </p>
            <p>
              <strong>.json</strong>: obiekt{' '}
              <code className="font-mono-ipa">
                {'{ "name": "Nazwa", "cards": [{ "english": "...", "polish": "..." }] }'}
              </code>{' '}
              lub tablica obiektów.
            </p>
          </div>

          {/* Parse Error */}
          {parseResult && !parseResult.ok && (
            <div
              role="alert"
              className="p-4 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/35 text-red-700 dark:text-red-300 flex items-start gap-3 text-sm"
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Nie udało się zaimportować pliku</p>
                <p className="mt-0.5 text-xs sm:text-sm">{parseResult.error}</p>
              </div>
            </div>
          )}

          {/* Live Preview of Parsed Cards */}
          {parseResult && parseResult.ok && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Wczytano {parseResult.cards.length} fiszek (format {parseResult.detectedFormat.toUpperCase()})
                  </span>
                </span>
                {parseResult.skippedLines > 0 && (
                  <span className="text-xs opacity-80">
                    Pominięto niekompletne wiersze: {parseResult.skippedLines}
                  </span>
                )}
              </div>

              {/* Target Selection */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      name="import-target"
                      checked={importTarget === 'new'}
                      onChange={() => setImportTarget('new')}
                      className="accent-blue-600"
                    />
                    <span>Utwórz nowy zestaw</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                    <input
                      type="radio"
                      name="import-target"
                      checked={importTarget === 'existing'}
                      onChange={() => setImportTarget('existing')}
                      className="accent-blue-600"
                    />
                    <span>Dodaj do istniejącej talii</span>
                  </label>
                </div>

                {importTarget === 'new' ? (
                  <div>
                    <label
                      htmlFor="import-new-deck-name"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Nazwa nowego zestawu *
                    </label>
                    <input
                      id="import-new-deck-name"
                      type="text"
                      value={newDeckName}
                      onChange={(e) => {
                        setNewDeckName(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    {nameError && (
                      <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {nameError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="import-existing-deck"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
                    >
                      Wybierz talię docelową
                    </label>
                    <select
                      id="import-existing-deck"
                      value={existingDeckId}
                      onChange={(e) => setExistingDeckId(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {decks.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.cards.length})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Preview Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Podgląd wczytanych fiszek {parseResult.cards.length > 8 ? '(pierwsze 8)' : ''}
                </div>
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {parseResult.cards.slice(0, 8).map((card, idx) => (
                    <div key={`${card.english}-${idx}`} className="px-4 py-2.5 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {card.english}
                        </span>
                        <span className="text-slate-400">—</span>
                        <span className="text-slate-700 dark:text-slate-300">{card.polish}</span>
                      </div>
                      {card.example && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                          {card.example}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Anuluj
          </button>
          <button
            type="button"
            disabled={!parseResult || !parseResult.ok}
            onClick={handleConfirm}
            className="h-10 px-5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {importTarget === 'new' ? 'Utwórz zestaw z pliku' : 'Dodaj fiszki do talii'}
          </button>
        </div>
      </div>
    </div>
  );
}
