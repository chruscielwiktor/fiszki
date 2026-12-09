import { DEFAULT_DECKS } from '../data/defaultDecks';
import type { AccentType, Deck, StartSideMode } from '../types/flashcard';

const STORAGE_KEYS = {
  decks: 'lexicard_decks_v1',
  activeDeckId: 'lexicard_active_deck_v1',
  startSide: 'lexicard_start_side_v1',
  accent: 'lexicard_accent_v1',
  theme: 'lexicard_theme_v1',
} as const;

export function loadDecks(): Deck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.decks);
    if (!raw) return DEFAULT_DECKS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_DECKS;
    }
    return parsed as Deck[];
  } catch {
    return DEFAULT_DECKS;
  }
}

export function saveDecks(decks: Deck[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.decks, JSON.stringify(decks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveDeckId(decks: Deck[]): string {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.activeDeckId);
    if (stored && decks.some((d) => d.id === stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return decks[0]?.id ?? '';
}

export function saveActiveDeckId(deckId: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.activeDeckId, deckId);
  } catch {
    // ignore
  }
}

export function loadStartSideMode(): StartSideMode {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.startSide);
    if (val === 'english' || val === 'polish' || val === 'random') {
      return val;
    }
  } catch {
    // ignore
  }
  return 'english';
}

export function saveStartSideMode(mode: StartSideMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.startSide, mode);
  } catch {
    // ignore
  }
}

export function loadAccent(): AccentType {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.accent);
    if (val === 'en-US' || val === 'en-GB') {
      return val;
    }
  } catch {
    // ignore
  }
  return 'en-US';
}

export function saveAccent(accent: AccentType): void {
  try {
    localStorage.setItem(STORAGE_KEYS.accent, accent);
  } catch {
    // ignore
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.theme);
    if (val === 'dark' || val === 'light') {
      return val;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // ignore
  }
}
