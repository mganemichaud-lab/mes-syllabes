# Mes syllabes

Syllable practice for teenage and adult French learners in Switzerland, used in class (computer or iPad lab). See [PLAN.md](PLAN.md) for the full plan.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/, ready for Netlify / Cloudflare Pages
```

Two sites are built from the same lessons and audio:
- `index.html`: the full site (lessons, six exercises, mode tableau, teacher page).
- `bavard.html`: the tableau bavard, everything on one screen: a menu of grids, the talking grid with Écouter / Défi, and a timer. `bavard.html#ou` opens one grid directly.

## Content

Everything lives in `src/data/lessons.json`: lessons, syllables, example words, confusable pairs and instructions.

## Audio

The clips in `public/audio/` are generated with the macOS voice "Thomas" (needs `ffmpeg`):

```bash
npm run audio              # only missing clips (after adding content)
npm run audio -- ma pe     # regenerate specific texts
npm run audio -- --force   # regenerate everything
```

If a syllable sounds wrong, add a spelling for the voice to read in the `"tts"` section of `lessons.json`, for example `"é": "et"`, then regenerate that syllable.
