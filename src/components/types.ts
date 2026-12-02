import type { Lesson } from '../lib/data';

export type Result = {
  ok: boolean;
  /** The right answer, shown in the feedback and the summary. */
  label: string;
  /** Plays the right answer again. */
  play: () => Promise<void>;
  hint?: string;
};

export type RoundProps = {
  lesson: Lesson;
  target: string;
  round: number;
  locked: boolean;
  onanswer: (r: Result) => void;
  onnext: () => void;
};
