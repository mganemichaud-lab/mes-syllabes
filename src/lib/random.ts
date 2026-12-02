export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sample = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

/** `count` items drawn from `items` in shuffled passes, never the same twice in a row. */
export function rounds<T>(items: readonly T[], count: number): T[] {
  const out: T[] = [];
  while (out.length < count) {
    let pass = shuffle(items);
    if (pass.length > 1 && pass[0] === out.at(-1)) pass = [...pass.slice(1), pass[0]];
    out.push(...pass);
  }
  return out.slice(0, count);
}

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
