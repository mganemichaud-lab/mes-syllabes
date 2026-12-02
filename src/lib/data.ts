import raw from '../data/lessons.json';
import { sample, shuffle } from './random';

export type Word = { word: string; split: string[] };
export type Lesson = {
  id: string;
  title: string;
  letters: string[];
  syllables: string[];
  pairs?: [string, string][];
  words: Word[];
};
export type ExerciseId = 'decouvrir' | 'ecouter' | 'lire' | 'ecrire' | 'dire' | 'pareil';
export type InstructionId = ExerciseId | 'trouver';

export const lessons = raw.lessons as Lesson[];
export const instructions = raw.instructions as Record<InstructionId, string>;

export const exercises: { id: ExerciseId; label: string }[] = [
  { id: 'decouvrir', label: 'Découvrir' },
  { id: 'ecouter', label: 'Écouter' },
  { id: 'lire', label: 'Lire' },
  { id: 'ecrire', label: 'Écrire' },
  { id: 'dire', label: 'Dire' },
  { id: 'pareil', label: 'Pareil ?' },
];

export function exercisesFor(lesson: Lesson) {
  return exercises.filter((e) => e.id !== 'pareil' || lesson.pairs?.length);
}

export function isExercise(id: string | undefined): id is ExerciseId {
  return exercises.some((e) => e.id === id);
}

export function lessonById(id: string | undefined) {
  return lessons.find((l) => l.id === id);
}

export function neighbours(lesson: Lesson) {
  const i = lessons.indexOf(lesson);
  return { prev: lessons[i - 1], next: lessons[i + 1] };
}

const VOWELS = new Set([...'aeiouyéèêëàâîïôùûü']);
export const isVowel = (ch: string) => VOWELS.has(ch.toLowerCase());

/** Every Phase 1 syllable is consonant(s) + one vowel: "ch" + "a". */
export function splitSyllable(s: string) {
  return { onset: s.slice(0, -1), vowel: s.slice(-1) };
}

export function wordFor(lesson: Lesson, syllable: string) {
  return lesson.words.find((w) => w.split.includes(syllable));
}

/** Syllables from the lessons before this one, for review distractors. */
export function earlierSyllables(lesson: Lesson) {
  return lessons.slice(0, lessons.indexOf(lesson)).flatMap((l) => l.syllables);
}

/**
 * Answer choices: the target, other syllables of the lesson, and when possible
 * one earlier syllable with the same vowel (ma / la) so consonants get compared too.
 */
export function choices(lesson: Lesson, target: string, n: number) {
  const { vowel } = splitSyllable(target);
  const review = lesson.id === 'voyelles' ? [] : earlierSyllables(lesson).filter((s) => s.endsWith(vowel) && s !== 'e' && s.length > 1);
  const picked = review.length ? [sample(review)] : [];
  const rest = shuffle(lesson.syllables.filter((s) => s !== target)).slice(0, n - 1 - picked.length);
  return shuffle([target, ...picked, ...rest]);
}

/** Letter tiles for the writing exercise: this lesson's letters, a few earlier ones, and the vowels. */
export function tilesFor(lesson: Lesson) {
  const i = lessons.indexOf(lesson);
  const consonants = lessons
    .slice(1, i + 1)
    .slice(-3)
    .flatMap((l) => l.letters.flatMap((x) => [...x]));
  return [...new Set(consonants), ...raw.vowels];
}

export function audioTexts(lesson: Lesson) {
  return [...lesson.syllables, ...lesson.words.map((w) => w.word)];
}
