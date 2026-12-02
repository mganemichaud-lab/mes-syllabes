// Plays the pre-generated clips through Web Audio. Once the context is resumed by
// a first tap, later plays work without a gesture, including on iPad Safari.
import { audioPath } from './slug.js';
import { wait } from './random';

let ctx: AudioContext | undefined;
const buffers = new Map<string, Promise<AudioBuffer>>();
let current: AudioScheduledSourceNode | undefined;
let token = 0;

function context() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlock() {
  context();
}

function load(text: string) {
  let buffer = buffers.get(text);
  if (!buffer) {
    buffer = fetch(audioPath(text))
      .then((r) => {
        if (!r.ok) throw new Error(`Audio manquant : ${text}`);
        return r.arrayBuffer();
      })
      .then((data) => context().decodeAudioData(data));
    buffer.catch(() => buffers.delete(text));
    buffers.set(text, buffer);
  }
  return buffer;
}

export function preload(texts: string[]) {
  for (const t of texts) load(t).catch(() => {});
}

export function stop() {
  token++;
  current?.stop();
  current = undefined;
}

async function playClip(text: string, my: number) {
  const buffer = await load(text);
  if (my !== token) return;
  const source = context().createBufferSource();
  source.buffer = buffer;
  source.connect(context().destination);
  current = source;
  await new Promise<void>((resolve) => {
    source.onended = () => resolve();
    // If sound is blocked (context still suspended), never leave an exercise waiting.
    setTimeout(resolve, buffer.duration * 1000 + 800);
    source.start();
  });
}

/** Plays one clip; resolves when it ends (or is interrupted by another play). */
export async function play(text: string) {
  stop();
  await playClip(text, token).catch((e) => console.warn(e));
}

export async function playSequence(texts: string[], gap = 450) {
  stop();
  const my = token;
  for (const [i, t] of texts.entries()) {
    if (i) await wait(gap);
    if (my !== token) return;
    await playClip(t, my).catch((e) => console.warn(e));
  }
}

/** Short tone: rising for a right answer, low for a wrong one. */
export function chime(ok: boolean) {
  const c = context();
  const notes = ok ? [660, 880] : [300, 240];
  notes.forEach((f, i) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    const t = c.currentTime + i * 0.12;
    osc.frequency.value = f;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}
