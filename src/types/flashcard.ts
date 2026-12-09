export type StartSideMode = 'english' | 'polish' | 'random';

export type AccentType = 'en-US' | 'en-GB';

export type GradeOption = 'dont_know' | 'hard' | 'know';

export type CardProgressStatus = 'new' | 'learning' | 'hard' | 'mastered';

export interface Flashcard {
  id: string;
  english: string;
  polish: string;
  ipa?: string;
  partOfSpeech?: string;
  example?: string;
  examplePl?: string;
  status: CardProgressStatus;
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  isDefault?: boolean;
  createdAt: number;
  cards: Flashcard[];
}

export interface ParsedCardInput {
  english: string;
  polish: string;
  ipa?: string;
  partOfSpeech?: string;
  example?: string;
  examplePl?: string;
}

export interface ImportParseResult {
  ok: boolean;
  deckName?: string;
  cards: ParsedCardInput[];
  skippedLines: number;
  detectedFormat: 'json' | 'csv' | 'txt';
  error?: string;
}

export interface StudySession {
  queue: string[];
  currentIndex: number;
  frontSides: Record<string, 'english' | 'polish'>;
  isFlipped: boolean;
}
