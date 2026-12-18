# Features of the Mandarin course engine (`chino/index.html`)

Newest first. Rules for this file are in `/AGENTS.md`.

## 2026-12-18: the engine as it arrived in this repository

Everything below was already in the course when it moved here.

Reading a lesson
- Lessons drop-down in the top bar, one fold per unit, with the best round of each
  lesson. `renderMenu`, `menu`.
- Two tabs per lesson, Learn and Practise. `setView`, `renderHero`.
- The lesson's key word, large, in a ruled practice square; tap to hear it.
  `renderHero`, styles `.sq`, `#card`.
- The page remembers the last lesson and section and reopens there. `savePos`,
  `route`, storage key `zh-pos`.
- A link can point at a lesson: `#<lesson id>`, `#<lesson id>/practica`, `#repaso`,
  `#repaso/<unit id>`. `viewHash`, `parseHash`.
- Light and dark colours follow the device. CSS `light-dark()`.

Blocks a section can hold (`b[].t` in `course.js`, rendered by the table `B`)
- `note`   a paragraph `x`; `**bold**` is allowed.
- `warn`   a warning `x`, with optional `items`.
- `vocab`  word cards from `items`.
- `ex`     example sentences from `items`.
- `wrong`  a right form `good` beside a wrong one `bad`.
- `dialog` lines `[speaker A or B, text, reading, meaning]`, with a button that
  plays the whole dialogue. `playAll`.
- `snd`    sound explanations: `[label, explanation, examples]`.
- `tones`  the four tones with their pitch drawing. `contour`.
- `tgrid`  a grid of syllables to compare.
- `nums`   a number converter: type any number up to 999 999 999 999, see it
  written and hear it, stitched from recorded pieces. `toZh`, `numHtml`,
  `playNum`, `audio/nums.json`.

Pinyin
- Every syllable is coloured by its tone. `py`, `toneOf`, colours `--t1` to `--t5`.

Sound
- Tap any word or sentence to hear it. One bundle per lesson, `audio/<lesson id>.json`,
  a JSON object from the exact text to a base64 MP3. A line of speaker B is stored
  under `B|<text>`. `load`, `need`, `url`, `play`.
- Slow button: plays at 0.7 speed and is remembered. Storage key `zh-slow`.

Practice (`practice[].k`)
- `pick`   choose the right option; `q`, `opts` (the first is the right one),
  optional `say` (a text to play) and `why`.
- `build`  put tiles in order to translate; `es`, `zh`, `py`, `tiles`, `extra`,
  optional `alt`.
- `tone`   hear a syllable and choose its tone; `zh`, `base`, `tone`.
- `listen` and `hear` are made by the engine from the lesson's vocabulary:
  hear a word and choose its meaning, or choose what was said.
- A round is 12 questions; the end screen lists the mistakes and can repeat them.
  `startRound`, `renderQ`, `answer`, `renderEnd`.
- Best round per lesson, per unit review and for the general review. Storage key
  `zh-best`.
- Keys 1 to 9 choose an option and Enter continues.

To copy any of this into another course: the functions named above are plain
script inside `index.html`, with no library. Copy the function, its styles, and
its entry in the table `B` (for a block) or in `prep` and `renderQ` (for an
exercise).
