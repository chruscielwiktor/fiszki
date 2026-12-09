import type {
  CardProgressStatus,
  Deck,
  Flashcard,
  GradeOption,
  StartSideMode,
  StudySession,
} from '../types/flashcard';

export function resolveFrontSide(
  mode: StartSideMode,
  rng: () => number = Math.random
): 'english' | 'polish' {
  if (mode === 'english') return 'english';
  if (mode === 'polish') return 'polish';
  return rng() < 0.5 ? 'english' : 'polish';
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function buildFrontSideMap(
  cardIds: string[],
  mode: StartSideMode,
  rng: () => number = Math.random
): Record<string, 'english' | 'polish'> {
  const map: Record<string, 'english' | 'polish'> = {};
  for (const id of cardIds) {
    map[id] = resolveFrontSide(mode, rng);
  }
  return map;
}

export function createStudySession(
  cards: Flashcard[],
  mode: StartSideMode,
  options: { shuffle?: boolean; rng?: () => number } = {}
): StudySession {
  const rng = options.rng ?? Math.random;
  // Active queue includes all cards that are not yet mastered; if all are mastered, queue is empty
  const unmastered = cards.filter((c) => c.status !== 'mastered').map((c) => c.id);
  const queue = options.shuffle ? shuffleArray(unmastered, rng) : unmastered;

  return {
    queue,
    currentIndex: 0,
    frontSides: buildFrontSideMap(cards.map((c) => c.id), mode, rng),
    isFlipped: false,
  };
}

export function applyCardGrade(
  cards: Flashcard[],
  session: StudySession,
  grade: GradeOption,
  mode: StartSideMode,
  rng: () => number = Math.random
): { cards: Flashcard[]; session: StudySession } {
  const currentCardId = session.queue[session.currentIndex];
  if (!currentCardId) {
    return { cards, session };
  }

  const nextStatus: CardProgressStatus =
    grade === 'know' ? 'mastered' : grade === 'hard' ? 'hard' : 'learning';

  const updatedCards = cards.map((card) =>
    card.id === currentCardId ? { ...card, status: nextStatus } : card
  );

  // Build updated queue
  const queue = [...session.queue];
  queue.splice(session.currentIndex, 1);

  if (grade === 'dont_know') {
    // Re-insert soon (2 cards ahead, or at the end if fewer remain)
    const reinsertAt = Math.min(session.currentIndex + 2, queue.length);
    queue.splice(reinsertAt, 0, currentCardId);
  } else if (grade === 'hard') {
    // Push to end of current round so the user revisits it before finishing
    queue.push(currentCardId);
  }

  const nextIndex = queue.length === 0 ? 0 : Math.min(session.currentIndex, queue.length - 1);

  // Refresh front side for re-queued card if random mode is active
  const nextFrontSides = { ...session.frontSides };
  if (grade !== 'know') {
    nextFrontSides[currentCardId] = resolveFrontSide(mode, rng);
  }

  return {
    cards: updatedCards,
    session: {
      queue,
      currentIndex: nextIndex,
      frontSides: nextFrontSides,
      isFlipped: false,
    },
  };
}

export function shuffleSessionQueue(
  session: StudySession,
  mode: StartSideMode,
  rng: () => number = Math.random
): StudySession {
  const shuffled = shuffleArray(session.queue, rng);
  return {
    queue: shuffled,
    currentIndex: 0,
    frontSides: buildFrontSideMap(shuffled, mode, rng),
    isFlipped: false,
  };
}

export function calculateDeckProgress(deck: Deck): {
  mastered: number;
  hard: number;
  total: number;
  percentage: number;
} {
  const total = deck.cards.length;
  if (total === 0) {
    return { mastered: 0, hard: 0, total: 0, percentage: 0 };
  }
  let mastered = 0;
  let hard = 0;
  for (const card of deck.cards) {
    if (card.status === 'mastered') mastered += 1;
    else if (card.status === 'hard') hard += 1;
  }
  return {
    mastered,
    hard,
    total,
    percentage: Math.round((mastered / total) * 100),
  };
}
