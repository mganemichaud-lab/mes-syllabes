// Generates one MP3 per syllable, word and instruction with the macOS voice.
// Usage: npm run audio            (only missing files)
//        npm run audio -- --force (regenerate everything)
//        npm run audio -- ma pe   (regenerate these texts only)
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { graphemes, isVowelGroup } from '../src/lib/graphemes.js';
import { slug } from '../src/lib/slug.js';

const run = promisify(execFile);
const VOICE = process.env.VOICE ?? 'Thomas';
const OUT = fileURLToPath(new URL('../public/audio/', import.meta.url));
const data = JSON.parse(readFileSync(new URL('../src/data/lessons.json', import.meta.url), 'utf8'));

// What the voice actually reads. A syllable ending in a plain "e" is read as
// "eu" so the voice doesn't spell it out; lessons.json "tts" overrides win.
function spoken(text, kind) {
  if (data.tts[text]) return data.tts[text];
  if (kind === 'syllable' && text.endsWith('e')) return text.slice(0, -1) + 'eu';
  return text;
}

const items = new Map();
const RATES = { syllable: 140, word: 140, sentence: 150, instruction: 170 };
const add = (text, kind) => text && !items.has(text) && items.set(text, { kind, rate: RATES[kind] });
for (const lesson of data.lessons) {
  for (const s of [...lesson.syllables, ...(lesson.pairs ?? []).flat()]) {
    add(s, 'syllable');
    // The merge animation plays the vowel sound alone ("ou" in "mou").
    graphemes(s).filter(isVowelGroup).forEach((g) => add(g, 'syllable'));
  }
  lesson.words.forEach((w) => add(w.word, 'word'));
  for (const sentence of lesson.sentences ?? []) {
    const text = sentence.replaceAll('·', '');
    add(text, 'sentence');
    text.split(' ').forEach((w) => add(w.replace(/[.,!?;:«»]/g, ''), 'word'));
  }
}
Object.values(data.instructions).forEach((t) => add(t, 'instruction'));

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));
const hasFfmpeg = await run('which', ['ffmpeg']).then(() => true, () => false);
if (!hasFfmpeg) throw new Error('ffmpeg is required (brew install ffmpeg)');

mkdirSync(OUT, { recursive: true });
const tmp = join(tmpdir(), 'mes-syllabes-audio');
mkdirSync(tmp, { recursive: true });

const todo = [...items].filter(([text]) =>
  only.length ? only.includes(text) : force || !existsSync(join(OUT, `${slug(text)}.mp3`)),
);

async function generate([text, { kind, rate }]) {
  const name = slug(text);
  const aiff = join(tmp, `${name}.aiff`);
  await run('say', ['-v', VOICE, '-r', String(rate), '-o', aiff, spoken(text, kind)]);
  // Trim the silence the voice adds at both ends, keep a short tail.
  const trim = 'silenceremove=start_periods=1:start_threshold=-50dB';
  await run('ffmpeg', [
    '-y', '-loglevel', 'error', '-i', aiff,
    '-af', `${trim},areverse,${trim},areverse,apad=pad_dur=0.08`,
    '-ac', '1', '-ar', '44100', '-b:a', '64k', join(OUT, `${name}.mp3`),
  ]);
  rmSync(aiff);
}

const queue = [...todo];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (queue.length) await generate(queue.shift());
}));
console.log(`${todo.length} file(s) generated with ${VOICE}, ${items.size} in total.`);
