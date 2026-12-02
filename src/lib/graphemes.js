// Shared by the app and scripts/generate-audio.mjs: splits a syllable into the
// letter groups a reader sees as one sound ("ch|ou", "p|ain", "b|eau").
const GROUPS = ['eau', 'ain', 'ein', 'ch', 'ph', 'qu', 'gn', 'ou', 'on', 'an', 'en', 'in', 'oi', 'au', 'ai', 'ei', 'eu'];
const VOWEL_LETTERS = 'aeiouyéèêëàâîïôùûü';

/** @param {string} text */
export function graphemes(text) {
  /** @type {string[]} */
  const out = [];
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i).toLowerCase();
    const group = GROUPS.find((g) => rest.startsWith(g));
    const len = group ? group.length : 1;
    out.push(text.slice(i, i + len));
    i += len;
  }
  return out;
}

/** A letter group is a vowel sound when it starts with a vowel letter (on, eau, é…). */
export function isVowelGroup(/** @type {string} */ g) {
  return VOWEL_LETTERS.includes(g[0]?.toLowerCase() ?? '');
}
