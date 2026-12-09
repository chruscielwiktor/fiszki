import type { ImportParseResult, ParsedCardInput } from '../types/flashcard';

type Delimiter = ';' | '\t' | ',' | ' - ';

/**
 * Splits a single line using RFC-4180 quote awareness for single-char delimiters
 * or clean split for ' - ' delimiter.
 */
export function splitDelimitedLine(line: string, delimiter: Delimiter): string[] {
  if (delimiter === ' - ') {
    // Also tolerate unicode en-dash / em-dash surrounded by spaces
    return line.split(/\s+[-–—]\s+/).map((part) => part.trim());
  }

  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());

  return fields.map((field) => {
    if (field.startsWith('"') && field.endsWith('"') && field.length >= 2) {
      return field.slice(1, -1).replace(/""/g, '"').trim();
    }
    return field;
  });
}

function countOutsideQuotes(line: string, char: string): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && ch === char) {
      count += 1;
    }
  }
  return count;
}

/**
 * Detects the safest delimiter across non-empty lines.
 * Priority: ';' -> '\t' -> ' - ' -> ',' so commas inside translations are preserved
 * whenever a stronger structural delimiter is present.
 */
export function detectSeparator(lines: string[]): Delimiter {
  const sample = lines.filter((l) => l.trim().length > 0).slice(0, 20);
  if (sample.length === 0) return ';';

  const score = {
    ';': 0,
    '\t': 0,
    ' - ': 0,
    ',': 0,
  };

  for (const line of sample) {
    if (countOutsideQuotes(line, ';') > 0) score[';'] += 1;
    if (countOutsideQuotes(line, '\t') > 0) score['\t'] += 1;
    if (/\s+[-–—]\s+/.test(line)) score[' - '] += 1;
    if (countOutsideQuotes(line, ',') > 0) score[','] += 1;
  }

  const threshold = Math.max(1, Math.ceil(sample.length * 0.4));
  if (score[';'] >= threshold) return ';';
  if (score['\t'] >= threshold) return '\t';
  if (score[' - '] >= threshold) return ' - ';
  if (score[','] >= threshold) return ',';

  // Fallback to whichever delimiter appeared most
  if (score[';'] > 0) return ';';
  if (score['\t'] > 0) return '\t';
  if (score[' - '] > 0) return ' - ';
  return ',';
}

function isHeaderRow(col0: string, col1: string): boolean {
  const a = col0.toLowerCase().trim();
  const b = col1.toLowerCase().trim();
  const englishHeaders = new Set([
    'english',
    'angielski',
    'angielskie słówko',
    'angielskie slowko',
    'słówko angielskie',
    'slowko angielskie',
    'word',
    'slowo',
    'słówko',
    'front',
    'en',
    'term',
  ]);
  const polishHeaders = new Set([
    'polish',
    'polski',
    'polskie tłumaczenie',
    'polskie tlumaczenie',
    'tłumaczenie polskie',
    'tlumaczenie polskie',
    'translation',
    'tlumaczenie',
    'tłumaczenie',
    'back',
    'pl',
    'meaning',
  ]);
  return englishHeaders.has(a) && polishHeaders.has(b);
}

/**
 * Parses text or CSV lines:
 * Format: english; polish; optional example; optional polish example translation
 */
export function parseDelimitedText(
  content: string,
  format: 'txt' | 'csv' = 'txt',
  defaultDeckName?: string
): ImportParseResult {
  const cleaned = content.replace(/^\uFEFF/, '');
  const rawLines = cleaned.split(/\r?\n/);
  const nonEmptyLines = rawLines.map((l) => l.trim()).filter((l) => l.length > 0);

  if (nonEmptyLines.length === 0) {
    return {
      ok: false,
      deckName: defaultDeckName,
      cards: [],
      skippedLines: 0,
      detectedFormat: format,
      error: 'Plik lub pole tekstowe jest puste. Dodaj przynajmniej jedną linijkę ze słówkiem i tłumaczeniem.',
    };
  }

  const fileDelimiter = detectSeparator(nonEmptyLines);
  const cards: ParsedCardInput[] = [];
  let skippedLines = 0;

  nonEmptyLines.forEach((line, index) => {
    // Allow per-line fallback when user mixes e.g. '-' on one line and ';' on another in quick paste
    let delimiter: Delimiter = fileDelimiter;
    if (
      countOutsideQuotes(line, fileDelimiter) === 0 &&
      !(fileDelimiter === ' - ' && /\s+[-–—]\s+/.test(line))
    ) {
      if (countOutsideQuotes(line, ';') > 0) delimiter = ';';
      else if (countOutsideQuotes(line, '\t') > 0) delimiter = '\t';
      else if (/\s+[-–—]\s+/.test(line)) delimiter = ' - ';
      else if (countOutsideQuotes(line, ',') > 0) delimiter = ',';
    }

    const parts = splitDelimitedLine(line, delimiter);
    if (parts.length < 2 || !parts[0] || !parts[1]) {
      skippedLines += 1;
      return;
    }

    if (index === 0 && isHeaderRow(parts[0], parts[1])) {
      return;
    }

    const english = parts[0];
    const polish = parts[1];
    const example = parts[2] ? parts[2] : undefined;
    const examplePl = parts[3] ? parts[3] : undefined;

    cards.push({
      english,
      polish,
      example,
      examplePl,
    });
  });

  if (cards.length === 0) {
    return {
      ok: false,
      deckName: defaultDeckName,
      cards: [],
      skippedLines,
      detectedFormat: format,
      error: 'Nie udało się rozpoznać żadnych fiszek. Użyj separatora ";", tabulatora, "," lub " - " (np. resilient; odporny).',
    };
  }

  return {
    ok: true,
    deckName: defaultDeckName,
    cards,
    skippedLines,
    detectedFormat: format,
  };
}

function readStringField(obj: Record<string, unknown>, keys: string[]): string | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
  }
  return undefined;
}

/**
 * Parses a JSON deck file supporting both object { name, cards } and array [...] structures.
 */
export function parseJsonContent(content: string, fallbackName?: string): ImportParseResult {
  const cleaned = content.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return {
      ok: false,
      cards: [],
      skippedLines: 0,
      detectedFormat: 'json',
      error: 'Plik JSON jest pusty.',
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    return {
      ok: false,
      cards: [],
      skippedLines: 0,
      detectedFormat: 'json',
      error: 'Nieprawidłowa składnia pliku JSON. Sprawdź nawiasy, cudzysłowy oraz przecinki.',
    };
  }

  let deckName = fallbackName;
  let rawItems: unknown[] | undefined;

  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    deckName =
      readStringField(record, ['name', 'deckName', 'title', 'nazwa']) ?? fallbackName;

    const candidateArray = record.cards ?? record.flashcards ?? record.words ?? record.items ?? record.fiszki;
    if (Array.isArray(candidateArray)) {
      rawItems = candidateArray;
    }
  }

  if (!rawItems) {
    return {
      ok: false,
      cards: [],
      skippedLines: 0,
      detectedFormat: 'json',
      error: 'Plik JSON musi zawierać tablicę fiszek lub obiekt z polem "cards" (np. { "name": "...", "cards": [...] }).',
    };
  }

  const cards: ParsedCardInput[] = [];
  let skippedLines = 0;

  for (const item of rawItems) {
    if (!item || typeof item !== 'object') {
      skippedLines += 1;
      continue;
    }
    const obj = item as Record<string, unknown>;
    const english = readStringField(obj, ['english', 'word', 'front', 'en', 'term', 'angielski']);
    const polish = readStringField(obj, ['polish', 'translation', 'back', 'pl', 'meaning', 'polski', 'tlumaczenie']);

    if (!english || !polish) {
      skippedLines += 1;
      continue;
    }

    cards.push({
      english,
      polish,
      ipa: readStringField(obj, ['ipa', 'phonetic', 'pronunciation', 'fonetyka']),
      partOfSpeech: readStringField(obj, ['partOfSpeech', 'pos', 'category', 'gramatyka', 'kategoria']),
      example: readStringField(obj, ['example', 'sentence', 'exampleEn', 'przyklad']),
      examplePl: readStringField(obj, ['examplePl', 'exampleTranslation', 'example_pl', 'przykladPl']),
    });
  }

  if (cards.length === 0) {
    return {
      ok: false,
      deckName,
      cards: [],
      skippedLines,
      detectedFormat: 'json',
      error: 'W pliku JSON nie znaleziono poprawnych fiszek (każda wymaga pola "english"/"word" oraz "polish"/"translation").',
    };
  }

  return {
    ok: true,
    deckName,
    cards,
    skippedLines,
    detectedFormat: 'json',
  };
}

export function parseUploadedFile(fileName: string, content: string): ImportParseResult {
  const lower = fileName.toLowerCase();
  const baseName = fileName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Zaimportowany zestaw';

  if (lower.endsWith('.json')) {
    return parseJsonContent(content, baseName);
  }
  if (lower.endsWith('.csv')) {
    return parseDelimitedText(content, 'csv', baseName);
  }
  return parseDelimitedText(content, 'txt', baseName);
}
