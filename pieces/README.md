# Pieces: what a course page can show

One engine draws every course: `engine.js` and `engine.css`. A course page loads
them and nothing else. This file is the catalogue of every piece the engine has
and the fields each one reads, followed by the log of changes. The rules for
changing a piece are in `/AGENTS.md`.

A piece added here is there for every course at once: a concept only has to use
it.

## The page

| Piece | What the learner gets | Where in `engine.js` |
| --- | --- | --- |
| Lessons menu | A drop-down in the top bar, one fold per unit, with the best round of each lesson | `renderMenu`, `menu` |
| Learn and Practise | Two tabs per lesson | `setView`, `renderHero` |
| Key card | The concept's `key`, large, in a square; tap to hear it | `renderHero`, styles `.sq`, `#card` |
| Remembered place | The page reopens at the last lesson and section | `savePos`, `route` |
| Links | `#<concept id>`, `#<concept id>/practica`, `#repaso`, `#repaso/<unit id>` | `viewHash`, `parseHash` |
| Light and dark | Colours follow the device | CSS `light-dark()` |

## Blocks (`secs[].b[].t` in a concept)

An item is always `[text in the language learnt, reading or "", meaning]`.

| Block | What the learner gets | Fields | Sets |
| --- | --- | --- | --- |
| `note` | A paragraph; `**bold**` is allowed | `x` | all |
| `warn` | A warning, with optional examples | `x`, optional `items` | all |
| `vocab` | Word cards to tap | `items` | all |
| `ex` | Example sentences to tap | `items` | all |
| `wrong` | A right form beside a wrong one | `good` (an item), `bad` `[text, why]` | all |
| `dialog` | A dialogue, line by line or played whole | `lines`, each `["A" or "B", text, reading, meaning]` | all |
| `snd` | Sound explanations with examples | `items`, each `[label, explanation, [items]]` | all |
| `tones` | The four tones with their pitch drawing | `items`, each `[text, pinyin, meaning, tone, description]` | pinyin |
| `tgrid` | A grid of syllables to compare | `rows` of `[text, pinyin]` | pinyin |
| `nums` | A number converter: type a number up to 999 999 999 999, see it written and hear it, stitched from recorded pieces | none; needs `audio/nums.json` in the set | pinyin |

The three blocks marked "pinyin" were written for Mandarin explained in Spanish:
their own texts are in Spanish only.

## Exercises (`practice[].k` in a concept)

| Exercise | What the learner does | Fields | Sets |
| --- | --- | --- | --- |
| `pick` | Chooses the right option | `q`, `opts` (the first is the right one; each a text or `[text, reading]`), optional `say` (a text to play) and `why` | all |
| `build` | Puts tiles in order to translate | `from` (the sentence in the learner's language), `to` (the answer as shown afterwards), optional `reading`, `tiles` in the right order (each a text or `[text, reading]`), optional `extra` (wrong tiles) and `alt` (other accepted answers) | all |
| `tone` | Hears a syllable and chooses its tone | `zh`, `base`, `tone` | pinyin |
| `listen`, `hear` | Hears a word and chooses its meaning, or what was said | none: the engine makes them from the concept's `vocab` blocks when it has four words or more | all |

- A round is 12 questions; the end screen lists the mistakes and can repeat them.
  `startRound`, `renderQ`, `answer`, `renderEnd`.
- `build` checks the tiles joined with nothing between them when the set's
  `script` is `cjk`, and with one space when it is `latin`. So `to` may carry a
  final full stop that the tiles do not. Each `alt` is written the same way.
- Keys 1 to 9 choose an option and Enter continues.

## Reading (`set.json` `"reading"`)

- `pinyin`: every syllable of the reading is coloured by its tone, and the legend
  of tone colours is shown. `pinyin`, `toneOf`, colours `--t1` to `--t5`.
- `plain`: the reading is shown as written, and nothing when it is empty.

## Sound

- Recorded: a concept with `"audio": true` has `audio/<concept id>.json` in its
  set, a JSON object from the exact text to a base64 MP3. A line of speaker B is
  stored under `B|<text>`. `load`, `need`, `url`, `play`. The bundles are made
  by `tools/record_audio.py`.
- Device voice: when `set.json` names a `"voice"` (for example `"es-ES"`), any
  text without a recording is read by the device's own voice, at 0.9 speed, or
  0.6 with the Slow button. In the text to read, `/`, `·` and the arrow become a
  pause. `speak`, called from `play`.
- Slow button: recordings play at 0.7 speed; the choice is remembered.

## Script (`set.json` `"script"`)

- `cjk`: the big slots (`.hz`) use Noto Sans SC, the key card has a ruled
  practice square, and the menu shows each concept's key word.
- `latin`: the big slots use Noto Sans in bold, the key card takes its size from
  the length of the text, and the menu shows the lesson number. The class names
  `.hz` (text learnt) and `.es` (meaning) are the same in both.

## Interface language

The engine's own texts (buttons, labels, messages) are in the table `STR` at the
top of `engine.js`, one entry per language: `es` and `zh` today. The page uses
the entry named by the set's `"explained_in"`. To add a language, add its entry
with every key the others have.

## Saved progress

Kept in the learner's browser under three keys that start with the course's
`"store"`: `<store>-pos` (last place), `<store>-best` (best round per lesson and
per review), `<store>-slow`. Nothing is sent anywhere.

## Changes (newest first)

### 2026-12-18: one engine for every course

- The two courses each had their own copy of the page; now both load
  `pieces/engine.js` and `pieces/engine.css`. A course folder holds a small
  `index.html` and `course.json`; the content comes from `knowledge/`.
- The interface texts moved into `STR`, chosen by the set's `explained_in`.
- `build` reads the same fields in every set: `from`, `to`, optional `reading`,
  and tiles that are a text or `[text, reading]`.
- A concept that cannot be read is left out and the rest of the course still
  opens.
- Checked against the two pages it replaces: every lesson and a full practice
  round of every lesson and review drew the same page, 804 screens in all.

### 2026-12-18: listening questions in a set with no reading

- A question of the kind "hear it and pick what was said" came with one option
  only in the Spanish course: the wrong options were told apart by text and by
  reading, and an empty reading made every word look like the answer. Empty
  values no longer count. `distinct`.

### 2026-12-18: the device voice (first made for the Spanish course)

- Any text without a recording is read by the device's own voice. `speak`.

### 2026-12-18: the engine as it arrived (the Mandarin course)

- Everything under "The page", the blocks, the exercises, pinyin colours,
  recorded sound and the Slow button.
