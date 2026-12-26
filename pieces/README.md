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
| Top bar | The wordmark (a link to the list of courses), the round flag of the language learnt, the account's place, and the list button that opens the menu. During a round its place is taken by the bar of the round: a cross to leave, the progress and the Slow button | the markup at the top, `FLAGS`, ids `nav`, `acct`, `quit`, `rprog` |
| Menu | Drops from the top bar over the whole width, the rest of the page dimmed: lessons (the map), general review, courses (the front page), and leave when signed in. Closes on a choice, outside it and on Escape | `menu`, id `menu`, styles `.mlist`, `.mback` |
| Where the reader is | Only in a course with levels (`course.json` `"tree"`). One line of links at the top of the map, of a unit and of a lesson: the course and the level (both open the levels page), the group (its map), the unit, the lesson. The last one is where the reader is and is no link. On a narrow screen the line slides sideways and shows its end | `crumbs`, `G`, `GB`, `TREE`, style `.crumbs` |
| Levels page | Only in a course with levels. Own link `#n`, also in the menu. Each level as an amber pill and, under it, one card per group (or the level itself when it holds the units): its name, its units and its lessons done of total; the group to go on with has its circle in amber. A card opens that group's map, `#n/<group id>` | `renderLevels`, styles `.pill`, `.lc` |
| Course home (the map) | In a course with levels it is the map of one group: the one to go on with, or the one its link names; its heading is the level and the group, and its count is the group's. One panel: the course's title and the lessons done, then the units as round stations, left and right in turn, joined by a dashed trail, each with its title and its lessons done of total. The unit to go on with glows amber; a finished unit carries a tick. Under the map: the general review, the week's days practised and the skills panel | `renderHome`, `drawTrail`, `goOn`, `isDone`, styles `.trailbox`, `.un`, `.disc`, `.wk` |
| Unit page | Own link `#u/<unit id>`. The way back to the map, the unit's title, an amber pill and one card per lesson (its key word, or its number in a Latin set; "lesson n" with its best round; title; the first words it teaches; an arrow, or the sign to repeat once done; the lesson to go on with has its circle in amber), then a teal pill and the card of the unit's review. No lesson is locked | `renderUnit`, `revCard`, styles `.uhd`, `.pill`, `.lc` |
| Lesson page | The way back to its unit, the Slow button, the lesson's `sum` in an amber banner, the lesson's `key` in a bubble beside its speaker (tap either to hear it), the best round, the sections numbered, and a bar fixed at the bottom with the button to practise | `renderLearn`, styles `.banner`, `.kw`, `#card`, `.footbar`, `.pillb` |
| Skills panel | On the course home, under the map, once a first answer is given: the share of right answers in listening, reading and writing, and the words practised and known (three right answers, and more right than wrong). Speaking is named and empty | `skillsHTML`, `learn`, `count`, `wordsIn`, `skillOf`, `textOf`, styles `.sk`, `.skr` |
| Account | In the top bar, only where the site has `/api`: a button to sign in, which drops a box with the Google button; once in, the learner's picture (or initial), a greeting in the menu and the way out there | `account`, `accountUI`, `signbox`, `enter`, `sync`, `logout`, styles `.sgn`, `.ava`, `.sbox` |
| Round | Fills the screen. A grey heading says what to do; a heard question has its speaker and a bubble (the question's words, or the sound drawn as bars when the heading says it all; both replay). Options are four square cards when all are short and a list when one is long; a sentence is built from tiles with the reading over the word. The learner chooses, presses the check button in the bottom bar, and the answer rises as a sheet, green or red: the right form, the reason if any, and one button to go on | `renderQ`, `short`, `optHtml`, `renderBuild`, `answer`, `fbItem`, styles `.qh`, `.stim`, `.bub`, `.opts`, `.tile`, `#fb .fb` |
| Result | A disc with a star (or the sign to repeat) and one line of advice; three figures: right answers, accuracy and time; the actions one under the other, the one to take first in amber (the mistakes again, another round, the next lesson); the words met in the round, the missed ones in red; the missed questions to tap and hear; and the button to finish, which leads to the unit page (to the map after the general review) | `renderEnd`, styles `.hero`, `.stats`, `.sumg` |
| Remembered place | A lesson opens at the section where the reader was; the map marks the unit to go on with and the unit page the lesson | `savePos`, `goOn`, `route` |
| Links | `#n` (the levels), `#n/<group id>` (the map of a group), `#u/<unit id>`, `#<lesson id>`, `#<lesson id>/practica`, `#repaso`, `#repaso/<unit id>`; no link is the map | `viewHash`, `parseHash` |
| Colours and type | Dark only. Nunito for the interface, M PLUS Rounded 1c for the readings (Nunito lacks six pinyin vowels), Noto Sans SC for characters | the variables and the two `@import` lines at the top of `engine.css` |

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

- A round is 12 questions and is timed from its first question; the end screen
  lists the words met and the mistakes, and can repeat the mistakes.
  `startRound`, `renderQ`, `answer`, `renderEnd`.
- `build` checks the tiles joined with nothing between them when the set's
  `script` is `cjk`, and with one space when it is `latin`. So `to` may carry a
  final full stop that the tiles do not. Each `alt` is written the same way.
- Keys 1 to 9 choose an option; Enter checks, and Enter again goes on.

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

- `cjk`: the big slots (`.hz`) use Noto Sans SC, and a lesson's card on the
  unit page shows its key word when it is one or two characters long.
- `latin`: the big slots use Nunito in bold, and a lesson's card shows the
  lesson number. The class names `.hz` (text learnt) and `.es` (meaning) are
  the same in both.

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

### 2026-12-26: levels, and a line that says where the reader is

- The owner could only see a course as its trail of units and asked to move through it by level: level, group,
  unit, lesson (in the Mandarin course A1, HSK 1, unit, lesson).
- A course may now say its levels in `course.json` `"tree"`: a level holds groups (`"sub"`) or units, a group holds
  units. The engine reads it into `G` (the groups in order, each with its level, units and lessons), `GB` and `TREE`.
- Every page of such a course opens with one line of links (`crumbs`, style `.crumbs`): course, level, group, unit,
  lesson. Course and level open the new levels page (`renderLevels`, `#n`, also in the menu); the group opens its
  map (`#n/<group id>`); the unit opens its page.
- The map (`renderHome`) draws the units of one group and counts that group's lessons; the way back from a unit
  leads to the map of its group.
- Interface texts added in `es` and `zh`: `levels`, `unitN`, `unitsN`, `crumbAria`.
- A course with no `"tree"` is drawn as before, with no line of links and no levels page.
- Works with every set. `tools/check.mjs` checks the tree: every unit in one level, once.

### 2026-12-18: the whole interface rebuilt after one language app

- The owner found the interface amateur and chose one of the most rated
  language apps to copy whole. Its screens were captured at 393 px and their
  colours, sizes and spacing measured; the engine took its structure, layout,
  colours and type, and none of its names, drawings or texts.
- New for the learner: the map of units (`renderHome`, `drawTrail`); a page per
  unit with its own link `#u/<unit id>` (`renderUnit`); the menu that drops
  from the top bar (`menu`); the sign-in button in the top bar (`accountUI`,
  `signbox`); in a round, choosing first and then the check button, four square
  cards for short options (`short`), the sound drawn in a bubble; at the end,
  right answers, accuracy, time and the words of the round with the missed
  ones in red (`renderEnd`). New interface texts are in `STR.es` and `STR.zh`.
- Gone: the Learn and Practise tabs (a lesson has one bar to practise), the
  side panel of lessons (the unit page and the menu take its place), the card
  "go on where you stopped" (the map marks the unit and the unit page the
  lesson: one tap more), the list of sections at the top of a lesson, the
  questions "what do you hear?" under a heading that already says it, the
  ruled square of the key card, and the light theme.
- Unchanged: lesson ids and their links, the saved keys, the learner's graph,
  the account's sync, recorded and slow sound, every block and exercise and the
  fields they read. Works with both sets.
- Nunito has no glyph for six pinyin vowels (third-tone i and o and the four
  tones of u with two dots; measured in the browser, where the fallback face
  showed heavier inside a word). The readings are set in M PLUS Rounded 1c,
  asked from the font server cut down to the pinyin letters: its whole
  stylesheet is 464 KB for four weights.
- The front page (`index.html`) took the same look: the wordmark bar, round
  flags, the counts and one button per course to start or to go on.
- Tried at 393 and 320 px in both courses: the front page, the map, the menu,
  the unit page, each of the 40 lessons, 19 lesson rounds and 8 review rounds
  with every kind of exercise answered right and wrong, with the pointer and
  with the keys.
  166 screens measured: nothing wider than the screen, no text under 14 px, no
  button under 44 px, no page error. In the 19 lesson rounds the learner's
  graph grew by exactly the right and wrong answers given (228).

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
