# Mes syllabes — plan

A website for teenage and adult immigrants in Switzerland learning French, to practise syllables through listening, reading, writing and speaking.

## Context (decided)
- Students already know the alphabet: no letters module.
- Used mostly **in class, supervised by a teacher**, in a computer or iPad lab.
- **Everything in French**: very simple wording, icons, and an audio 🔊 button for every instruction.
- Audio starts with a **computer voice** (pre-generated files, checked by ear).
- Writing = **typing and print letters**. Handwriting / cursive: to be discussed later.

## Guiding ideas
- Adult tone: real photos, everyday Swiss vocabulary (gare, Migros, médecin, commune, billet…), no childish mascots.
- Large touch targets that work equally well on iPad (touch) and computer (mouse + Swiss keyboard).
- Headphones recommended in the lab (with a microphone for speaking exercises).
- No personal data in version 1.

## Learning path
1. Vowels: a, i, o, u, é, e
2. Consonant + vowel with "long" consonants: m, l, s, f, r, n, v, ch
3. Short consonants: p, t, b, d, k
4. Reversed and closed syllables: al, or, mar, sel
5. Complex sounds: ou, on, an/en, in, oi, eu, au/eau, ai/ei, gn, ph, qu, soft/hard c and g
6. Consonant clusters: bl, tr, pr, cr, fl…
7. Words, then short sentences and mini-stories about daily life in Switzerland

## Exercises (for every lesson)
| Skill | Exercises |
|---|---|
| 👂 Écouter | Hear a syllable, pick it among 2–4. "Pareil ou différent ?" for confusable pairs (on/an, u/ou, b/p) |
| 👁 Lire | See a syllable, pick the matching audio. Fusion animation m + a → ma. Find the syllable in a word |
| ✍️ Écrire | Dictation: build the syllable with letter tiles (iPad), or type it on the keyboard (computer) |
| 🗣 Dire | Record yourself, compare with the model voice. Recordings stay on the device |

Plus **Découvrir**: tap any syllable to hear it with an example word and photo (no score).

Plus **Grille** (inspired by TABALI, which teachers like): up to 24 syllables from this lesson and the ones before, mixed. *Écouter*: tap to hear. *Défi*: hear a syllable and find it; the grid starts with 2 open boxes, opens one more per right answer and closes one per mistake, up to 16. Sound-alike boxes are never open together.

**Tableau bavard version** (`bavard.html`): a second, simpler site on one screen, for teachers who prefer TABALI's way of working: the grid menu on the side, the talking grid in the middle, Écouter / Défi / Mélanger / Minuteur at the bottom. Same lessons, audio and Défi as the Grille exercise.

## Teacher features
- **Mode tableau**: the teacher shows a lesson on the projector for whole-class practice (big syllables, audio, fusion animation).
- **Lesson links**: the teacher chooses a lesson and exercise, and students open it directly (short link or QR code), so everyone works on the same thing.
- **End-of-session summary** on the student's screen, which the teacher can glance at while walking around.
- Lab devices are shared, so progress saved per device would mix students together. Version 1 therefore keeps **no stored progress**. Version 2 could add class codes, where each student picks their first name, with a small backend.

## Audio
- Pre-generate every syllable, word and instruction with a good neural French voice (a Swiss French voice if the quality holds up), saved as files.
- Listen to every file: TTS often mispronounces isolated syllables (e.g. "le", "ce", "pa" read as letter names). Fix the bad ones with spelling tricks or by replacing them.
- Later: possibly replace with human recordings.

## Technical approach
- Static website with no server, so hosting is free (Cloudflare Pages or Netlify).
- Vite + TypeScript + Svelte, fast on older lab computers and iPads.
- Lessons, words, images and audio references in one data file, so lessons can be added without changing code.
- Test on iPad Safari (microphone recording, audio playback) and desktop Chrome/Edge.

## Phases
1. **Phase 1:** learning-path steps 1–3, all four exercise types, Découvrir, mode tableau, lesson links, computer voice.
2. **Phase 2:** steps 4–7 (complex sounds, clusters, words and sentences), photos, extra review of syllables students get wrong. *Done except photos (image source to decide).*
3. **Phase 3:** class codes and teacher dashboard, printable worksheets, handwriting (to discuss), human recordings.
