// Shared by the app and scripts/generate-audio.mjs: turns a French text into
// an ASCII file name, keeping accented letters distinct (é → e1, e → e).
const ACCENTS = {
  à: 'a2', â: 'a3', ç: 'c1', é: 'e1', è: 'e2', ê: 'e3', ë: 'e4',
  î: 'i3', ï: 'i4', ô: 'o3', ù: 'u2', û: 'u3', ü: 'u4',
};

/** @param {string} text */
export function slug(text) {
  return [...text.toLowerCase()]
    .map((c) => ACCENTS[/** @type {keyof typeof ACCENTS} */ (c)] ?? (/[a-z0-9]/.test(c) ? c : '-'))
    .join('')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** @param {string} text */
export function audioPath(text) {
  return `audio/${slug(text)}.mp3`;
}
