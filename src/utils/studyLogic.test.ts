import test from 'node:test';
import assert from 'node:assert/strict';
import type { Deck, Flashcard } from '../types/flashcard';
import {
  applyCardGrade,
  calculateDeckProgress,
  createStudySession,
  resolveFrontSide,
  shuffleSessionQueue,
} from './studyLogic';

const sampleCards: Flashcard[] = [
  { id: 'c1', english: 'one', polish: 'jeden', status: 'new' },
  { id: 'c2', english: 'two', polish: 'dwa', status: 'new' },
  { id: 'c3', english: 'three', polish: 'trzy', status: 'new' },
  { id: 'c4', english: 'four', polish: 'cztery', status: 'mastered' },
];

test('resolveFrontSide honors english, polish, and random modes', () => {
  assert.equal(resolveFrontSide('english'), 'english');
  assert.equal(resolveFrontSide('polish'), 'polish');
  assert.equal(resolveFrontSide('random', () => 0.2), 'english');
  assert.equal(resolveFrontSide('random', () => 0.8), 'polish');
});

test('createStudySession excludes already mastered cards', () => {
  const session = createStudySession(sampleCards, 'english');
  assert.deepEqual(session.queue, ['c1', 'c2', 'c3']);
  assert.equal(session.currentIndex, 0);
  assert.equal(session.isFlipped, false);
});

test('applyCardGrade handles dont_know by re-inserting card into current session', () => {
  const session = createStudySession(sampleCards, 'english');
  const { cards, session: next } = applyCardGrade(sampleCards, session, 'dont_know', 'english');

  assert.equal(cards[0].status, 'learning');
  // c1 removed from index 0 and re-inserted 2 slots ahead (index 2 of remaining ['c2','c3'])
  assert.deepEqual(next.queue, ['c2', 'c3', 'c1']);
  assert.equal(next.currentIndex, 0);
  assert.equal(next.isFlipped, false);
});

test('applyCardGrade handles hard by pushing card to end of session queue', () => {
  const session = createStudySession(sampleCards, 'english');
  const { cards, session: next } = applyCardGrade(sampleCards, session, 'hard', 'english');

  assert.equal(cards[0].status, 'hard');
  assert.deepEqual(next.queue, ['c2', 'c3', 'c1']);
});

test('applyCardGrade handles know by marking card mastered and removing from queue', () => {
  const session = createStudySession(sampleCards, 'english');
  const { cards, session: next } = applyCardGrade(sampleCards, session, 'know', 'english');

  assert.equal(cards[0].status, 'mastered');
  assert.deepEqual(next.queue, ['c2', 'c3']);
});

test('shuffleSessionQueue preserves all cards and resets index', () => {
  const session = createStudySession(sampleCards, 'random', { rng: () => 0.1 });
  const shuffled = shuffleSessionQueue(session, 'polish', () => 0.9);
  assert.equal(shuffled.queue.length, 3);
  assert.deepEqual([...shuffled.queue].sort(), ['c1', 'c2', 'c3']);
  assert.equal(shuffled.currentIndex, 0);
  assert.equal(shuffled.frontSides['c1'], 'polish');
});

test('calculateDeckProgress computes mastered, hard, total, and percentage', () => {
  const deck: Deck = {
    id: 'd1',
    name: 'Test',
    createdAt: 1,
    cards: [
      { id: '1', english: 'a', polish: 'a', status: 'mastered' },
      { id: '2', english: 'b', polish: 'b', status: 'hard' },
      { id: '3', english: 'c', polish: 'c', status: 'new' },
      { id: '4', english: 'd', polish: 'd', status: 'mastered' },
    ],
  };
  assert.deepEqual(calculateDeckProgress(deck), {
    mastered: 2,
    hard: 1,
    total: 4,
    percentage: 50,
  });
});
