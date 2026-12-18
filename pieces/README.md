# Pieces: what a course page can show

One engine draws every course: `engine.js` and `engine.css`. A course page loads
them and nothing else. This file is the catalogue of every piece the engine has
and the fields each one reads, followed by the log of changes. The rules for
changing a piece are in `/AGENTS.md`.

A piece added here is there for every course at once: a lesson only has to use
it.

## The page

| Piece | What the learner gets | Where in `engine.js` |
| --- | --- | --- |
| Course home | The course opens on its path: lessons done, the week's days practised, one card to go on where the learner stopped, then every unit and lesson down the screen with its best round | `renderHome`, `resume`, `isDone` |
| Side panel | Inside a lesson, a button in the top bar opens the same path in a panel at the side, the open lesson ringed, to go to any other lesson or review without going back | `drawer`, `pathHTML`, ids `nav`, `drawer` |
| Skills panel | On the course home, once a first answer is given: the share of right answers in listening, reading and writing, and the words practised and known (three right answers, and more right than wrong). Speaking is named and empty | `skillsHTML`, `learn`, `count`, `wordsIn`, `skillOf`, `textOf`, styles `.sk`, `.skr` |
| Account | On the course home, only where the site has `/api`: the Google button for a guest; the name and a way out for a learner who signed in | `account`, `accountUI`, `enter`, `sync`, `logout`, styles `.acct` |
| Top bar | Back to the path (from the path, back to the list of courses); in a round, a cross to leave and the progress | `setView`, ids `back`, `quit`, `rprog` |
| Round | Fills the screen; the answer comes up as a sheet fixed at the bottom, green or red, with the right form and one button | `renderQ`, `answer`, styles `#fb .fb` |
| Result | The score in a ring and the actions one under the other, the one to take first | `renderEnd` |
| Learn and Practise | Two tabs per lesson | `setView`, `renderHero` |
| Key card | The lesson's `key`, large, in a square; tap to hear it | `renderHero`, styles `.sq`, `#card` |
| Remembered place | The home's first card leads back to the last lesson and section | `savePos`, `resume` |
| Links | `#<lesson id>`, `#<lesson id>/practica`, `#repaso`, `#repaso/<unit id>` | `viewHash`, `parseHash` |
| Light and dark | Colours follow the device | CSS `light-dark()` |

## Blocks (`secs[].b[].t` in a lesson)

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

## Exercises (`practice[].k` in a lesson)

| Exercise | What the learner does | Fields | Sets |
| --- | --- | --- | --- |
| `pick` | Chooses the right option | `q`, `opts` (the first is the right one; each a text or `[text, reading]`), optional `say` (a text to play) and `why` | all |
| `build` | Puts tiles in order to translate | `from` (the sentence in the learner's language), `to` (the answer as shown afterwards), optional `reading`, `tiles` in the right order (each a text or `[text, reading]`), optional `extra` (wrong tiles) and `alt` (other accepted answers) | all |
| `tone` | Hears a syllable and chooses its tone | `zh`, `base`, `tone` | pinyin |
| `listen`, `hear` | Hears a word and chooses its meaning, or what was said | none: the engine makes them from the lesson's `vocab` blocks when it has four words or more | all |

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

- Recorded: a lesson with `"audio": true` has `audio/<lesson id>.json` in its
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
  practice square, and the path shows each lesson's key word.
- `latin`: the big slots use Noto Sans in bold, the key card takes its size from
  the length of the text, and the path shows the lesson number. The class names
  `.hz` (text learnt) and `.es` (meaning) are the same in both.

## Interface language

The engine's own texts (buttons, labels, messages) are in the table `STR` at the
top of `engine.js`, one entry per language: `es` and `zh` today. The page uses
the entry named by the set's `"explained_in"`. To add a language, add its entry
with every key the others have.

## Saved progress

Kept in the learner's browser (`localStorage`, no cookies) under keys that
start with the course's `"store"`: `<store>-pos` (last place), `<store>-best`
(best round per lesson and per review), `<store>-days` (the days a round was
finished, the last 400), `<store>-slow`, and `<store>-user`, the learner's
graph: `{v, skills: {skill: [right, wrong]}, words | concepts | lessons:
{id: {skill: [right, wrong], t: last day}}}`. A lesson counts as done when its
best round reaches three quarters.

A guest's progress stays on that device and browser, and each address the site
is served from keeps its own. Safari deletes this storage after seven days of
Safari use without the learner touching the site; a page added to the Home
Screen has its own counter
(https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/).

A learner who signs in with Google has it on the server as well, and finds it
on any device. Three more keys serve that: `<store>-sync` (answers the server
has not taken yet), `<store>-sending` (those on their way) and `<store>-acct`
(whose data the browser holds; another learner signing in starts from the
server's, and leaving the account empties the browser's copy). Answers are sent
at the end of a round, a few seconds after an answer, and when the page is
hidden; what the browser held as a guest goes up at the first sign-in. The
server is `functions/api/[[path]].js` with the tables of `server/schema.sql`;
it keeps Google's id for the person, the first name and the picture's address,
and no password and no email. GitHub Pages has no `/api`, so there the course
has guests only.

## Changes (newest first)

### 2026-12-18: elements, the learner's graph and accounts

- The owner asked for every thing to be an element and for a graph that relates
  a learner to lessons, concepts and words, counting right answers by skill, as
  the ground for personal lessons and a tutor later. The files of a set moved
  from `concepts/` to `lessons/`, a course lists `lessons`, and every section
  has a fixed `id`: a section is a concept. Lesson ids did not change.
- Every answer is counted for the words in the text it tests, their concepts
  and the lesson, in listening, reading or writing. `learn`, `skillsHTML`.
- Sign-in with Google and a guest mode. `account`, `sync`,
  `functions/api/[[path]].js`.

### 2026-12-18: the side panel of lessons

- The owner asked where the menu was: from inside a lesson there was no way to
  another lesson but back through the course home. A button in the top bar now
  opens the path in a side panel. `drawer`; the path is drawn by `pathHTML` for
  the home and the panel alike.
- The front page (`index.html`) took the course's plain top bar and buttons,
  and a course already begun shows its progress and offers to go on.
- Tried at 393 and 320 px in both courses: the panel lists every lesson, rings
  the open one, closes on the cross, outside it, Escape and on choosing.

### 2026-12-18: the course home, the round in focus, the answer sheet

- Taken from the six most rated language apps, read part by part: the course
  opens on a path of units and lessons instead of on a lesson, and the lessons
  drop-down is gone. `renderHome`.
- A round hides everything but the question; the top bar carries the cross and
  the progress. The answer is a sheet fixed at the bottom, so no scrolling is
  needed to see it or to go on.
- The result screen stacks its actions: at 393 px the four buttons in a row
  spilled out of their boxes.
- New key `<store>-days` for the week strip and the run of days.
- Tried at 320 px, in both courses: every lesson opened and a round of each
  finished, 252 questions, no page error, nothing wider than the screen.

### 2026-12-18: one engine for every course

- The two courses each had their own copy of the page; now both load
  `pieces/engine.js` and `pieces/engine.css`. A course folder holds a small
  `index.html` and `course.json`; the content comes from `knowledge/`.
- The interface texts moved into `STR`, chosen by the set's `explained_in`.
- `build` reads the same fields in every set: `from`, `to`, optional `reading`,
  and tiles that are a text or `[text, reading]`.
- A lesson that cannot be read is left out and the rest of the course still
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
