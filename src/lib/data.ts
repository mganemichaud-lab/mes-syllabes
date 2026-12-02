import raw from '../data/lessons.json';
import { graphemes, isVowelGroup } from './graphemes.js';
import { sample, shuffle } from './random';

export type Word = { word: string; split: string[] };
export type Lesson = {
  id: string;
  section: string;
  title: string;
  /** What the lesson card shows: "m", "ou", "an en"… */
  letters: string[];
  syllables: string[];
  pairs?: [string, string][];
  words: Word[];
  /** Reading texts: sentences with syllables marked by "·". */
  sentences?: string[];
};
export type ExerciseId = 'decouvrir' | 'ecouter' | 'lire' | 'ecrire' | 'dire' | 'pareil';
export type InstructionId = ExerciseId | 'trouver' | 'lecture';

export const lessons = raw.lessons as Lesson[];
export const sections = raw.sections as { id: string; title: string }[];
export const instructions = raw.instructions as Record<InstructionId, string>;

export const exercises: { id: ExerciseId; label: string }[] = [
  { id: 'decouvrir', label: 'Découvrir' },
  { id: 'ecouter', label: 'Écouter' },
  { id: 'lire', label: 'Lire' },
  { id: 'ecrire', label: 'Écrire' },
  { id: 'dire', label: 'Dire' },
  { id: 'pareil', label: 'Pareil ?' },
];

export const isText = (lesson: Lesson) => !!lesson.sentences;
export const syllableLessons = lessons.filter((l) => !isText(l));

export function exercisesFor(lesson: Lesson) {
  if (isText(lesson)) return [];
  return exercises.filter((e) => e.id !== 'pareil' || lesson.pairs?.length);
}

export function isExercise(id: string | undefined): id is ExerciseId {
  return exercises.some((e) => e.id === id);
}

export function lessonById(id: string | undefined) {
  return lessons.find((l) => l.id === id);
}

export function lessonsIn(section: string) {
  return lessons.filter((l) => l.section === section);
}

export function neighbours(lesson: Lesson) {
  const i = lessons.indexOf(lesson);
  return { prev: lessons[i - 1], next: lessons[i + 1] };
}

/** Splits a syllable around its vowel sound: "ch|ou" → onset "ch", vowel "ou", coda "". */
export function splitSyllable(s: string) {
  const parts = graphemes(s);
  const v = parts.findIndex(isVowelGroup);
  if (v < 0) return { parts, onset: s, vowel: '', coda: '' };
  return { parts, onset: parts.slice(0, v).join(''), vowel: parts[v], coda: parts.slice(v + 1).join('') };
}

/** An example word for the syllable; `minParts: 2` skips one-syllable words like "pain". */
export function wordFor(lesson: Lesson, syllable: string, minParts = 1) {
  return lesson.words.find((w) => w.split.length >= minParts && w.split.includes(syllable));
}

/** Syllables from the lessons before this one, for review distractors. */
export function earlierSyllables(lesson: Lesson) {
  return lessons.slice(0, lessons.indexOf(lesson)).flatMap((l) => l.syllables);
}

/**
 * Answer choices: the target, other syllables of the lesson, and when possible
 * one earlier syllable that shares its vowel (ma / la) or its consonant (mou / mo).
 */
export function choices(lesson: Lesson, target: string, n: number) {
  const t = splitSyllable(target);
  const review = earlierSyllables(lesson).filter((s) => {
    if (s === target || lesson.syllables.includes(s)) return false;
    const o = splitSyllable(s);
    if (!o.onset && t.onset) return false; // don't offer a bare vowel against "mou"
    return (o.vowel === t.vowel && o.onset !== t.onset) || (o.onset === t.onset && o.onset !== '' && o.vowel !== t.vowel);
  });
  const picked = review.length && lesson.syllables.length >= n - 1 ? [sample(review)] : [];
  const rest = shuffle(lesson.syllables.filter((s) => s !== target)).slice(0, n - 1 - picked.length);
  return shuffle([target, ...picked, ...rest]);
}

const BASE_VOWELS = ['a', 'i', 'o', 'u', 'é', 'e'];

/** Letter tiles for the writing exercise: letters used in this lesson and the one before, plus the vowels. */
export function tilesFor(lesson: Lesson) {
  const i = syllableLessons.indexOf(lesson);
  const letters = new Set([lesson, syllableLessons[i - 1]].filter(Boolean).flatMap((l) => l!.syllables.flatMap((s) => [...s])));
  const vowelLetters = new Set([...'aeiouyéèêëàâîïôùûü']);
  const consonants = [...letters].filter((c) => !vowelLetters.has(c)).sort();
  const vowels = [...new Set([...BASE_VOWELS, ...[...letters].filter((c) => vowelLetters.has(c))])];
  return [...consonants, ...vowels];
}

/** Words of a sentence: "ti·cket." → { word: "ticket", parts: ["ti", "cket"], punct: "." } */
export function sentenceWords(sentence: string) {
  return sentence.split(' ').map((token) => {
    const [, body, punct] = token.match(/^(.*?)([.,!?;:»]*)$/)!;
    const parts = body.split('·');
    return { word: parts.join(''), parts, punct };
  });
}

export const sentenceText = (sentence: string) => sentence.replaceAll('·', '');

export function audioTexts(lesson: Lesson) {
  if (lesson.sentences) {
    return [
      ...lesson.sentences.map(sentenceText),
      ...lesson.sentences.flatMap((s) => sentenceWords(s).map((w) => w.word)).filter(Boolean),
    ];
  }
  return [...lesson.syllables, ...lesson.words.map((w) => w.word)];
}
