import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectSeparator,
  parseDelimitedText,
  parseJsonContent,
  parseUploadedFile,
  splitDelimitedLine,
} from './parser';

test('detectSeparator prioritizes semicolon and tab over comma in translations', () => {
  const lines = [
    'eventually; w końcu, ostatecznie; Eventually we arrived.; W końcu dotarliśmy.',
    'reluctant; niechętny, oporny; He was reluctant.; Był niechętny.',
  ];
  assert.equal(detectSeparator(lines), ';');
});

test('splitDelimitedLine respects RFC-4180 quotes with internal commas', () => {
  const fields = splitDelimitedLine(
    '"eventually","w końcu, ostatecznie","After all, we won","Po wszystkim, wygraliśmy"',
    ','
  );
  assert.deepEqual(fields, [
    'eventually',
    'w końcu, ostatecznie',
    'After all, we won',
    'Po wszystkim, wygraliśmy',
  ]);
});

test('parseDelimitedText parses semicolon-separated lines with commas inside Polish meanings', () => {
  const input = [
    'angielskie słówko; polskie tłumaczenie; przykład; tłumaczenie przykładu',
    'straightforward; prosty, bezpośredni; It is straightforward.; To jest proste.',
    'well-known; dobrze znany',
  ].join('\n');

  const result = parseDelimitedText(input, 'csv', 'Testowy');
  assert.equal(result.ok, true);
  assert.equal(result.cards.length, 2);
  assert.equal(result.cards[0].english, 'straightforward');
  assert.equal(result.cards[0].polish, 'prosty, bezpośredni');
  assert.equal(result.cards[0].example, 'It is straightforward.');
  assert.equal(result.cards[0].examplePl, 'To jest proste.');
  assert.equal(result.cards[1].english, 'well-known');
  assert.equal(result.cards[1].polish, 'dobrze znany');
});

test('parseDelimitedText handles hyphen separator without breaking hyphenated words', () => {
  const input = [
    'up-to-date - aktualny, na czasie - Keep your CV up-to-date. - Aktualizuj swoje CV.',
    'deadline - ostateczny termin',
  ].join('\n');

  const result = parseDelimitedText(input, 'txt');
  assert.equal(result.ok, true);
  assert.equal(result.cards.length, 2);
  assert.equal(result.cards[0].english, 'up-to-date');
  assert.equal(result.cards[0].polish, 'aktualny, na czasie');
  assert.equal(result.cards[1].english, 'deadline');
});

test('parseJsonContent parses deck object and top-level array', () => {
  const jsonObj = JSON.stringify({
    name: 'IT & Tech',
    cards: [
      {
        english: 'deploy',
        polish: 'wdrożyć',
        ipa: '/dɪˈplɔɪ/',
        partOfSpeech: 'czasownik',
        example: 'We deploy updates on Tuesdays.',
        examplePl: 'Wdrażamy aktualizacje we wtorki.',
      },
    ],
  });

  const res1 = parseJsonContent(jsonObj);
  assert.equal(res1.ok, true);
  assert.equal(res1.deckName, 'IT & Tech');
  assert.equal(res1.cards.length, 1);
  assert.equal(res1.cards[0].ipa, '/dɪˈplɔɪ/');

  const jsonArray = JSON.stringify([
    { word: 'resilient', translation: 'odporny' },
  ]);
  const res2 = parseUploadedFile('moje_slowka.json', jsonArray);
  assert.equal(res2.ok, true);
  assert.equal(res2.deckName, 'moje slowka');
  assert.equal(res2.cards[0].english, 'resilient');
  assert.equal(res2.cards[0].polish, 'odporny');
});

test('parseJsonContent returns clear Polish error on malformed JSON or missing fields', () => {
  const badSyntax = parseJsonContent('{ broken json ');
  assert.equal(badSyntax.ok, false);
  assert.ok(badSyntax.error?.includes('JSON'));

  const emptyCards = parseJsonContent(JSON.stringify({ name: 'Pusty', cards: [{ foo: 'bar' }] }));
  assert.equal(emptyCards.ok, false);
  assert.ok(emptyCards.error && emptyCards.error.length > 10);
});
