# How AutoCourse was made

What was built, with which tools, how each step was checked and what is still
missing. Written on 2026-12-18. Every figure here was measured or read at its
source on the date given; nothing is an estimate.

## What exists today

| | Mandarin for Spanish speakers | Spanish for Chinese speakers |
|---|---|---|
| Course | `courses/chino/` | `courses/espanol/` |
| Knowledge set | `knowledge/zh-es/` | `knowledge/es-zh/` |
| Lessons | 37, in 16 units | 13, in 4 units |
| Exercises | 502 | 401 |
| Recorded clips | 1931 in 37 bundles, plus the number pieces in `nums.json` | 1249 in 13 bundles |
| Voices | Yunxi (narration, speaker A), Xiaoxiao (speaker B) | Alvaro (narration, speaker A), Elvira (speaker B) |
| Writing check | `tools/check_zh_es.py` | `tools/check_es_zh.py` |

The counts come from `node tools/check.mjs` and from the bundles themselves.

## The story

### The Mandarin course (from 4 December 2026)

It began as one published page: `index.html`, a `course.js` with every lesson,
and one sound bundle per lesson. Two tools were written with it: a check of the
writing rules and a recorder. Its owner shaped it with these instructions, which
are the standard every later lesson is held to:

- Rigour in the translations: a time is said the way the language says it, not
  the nearest Spanish habit.
- Consistency and exhaustiveness: a lesson on a topic leaves out none of its
  everyday words (the first draft of the days had no "yesterday").
- Numbers go up to hundreds and thousands, with a converter that says any
  number.
- A short explaining sentence before every list of words or sounds.
- Large characters in plain strokes, nothing ornate.
- One lesson per topic: numbers and introductions are not merged.
- Navigation made for tens or hundreds of lessons: a drop-down menu behind one
  button, never a long list on the main screen. Changed by the owner on
  2026-12-18: the course opens on a path of units and lessons, as the most
  rated apps do.
- The page remembers where the learner stopped: since 2026-12-18 the first
  card of the course home leads back there.
- The plan follows the HSK: level, then itinerary, then unit, with the European
  level in brackets. The plan was read again at its source on 2026-12-18 and
  lives in `knowledge/zh-es/SYLLABUS.md`: the owner chose the new HSK 3
  (1,000 words), 63 lessons after the first 18.

### The repository (18 December 2026)

| Commit | What changed |
|---|---|
| `36c7163` | The Mandarin course moved here as it was, with the front page and the rules for assistants |
| `a5bf06e` | Spanish course: first three grammar lessons (gender, plural, articles), explained in Chinese |
| `5b23f99` | Settings for the web host |
| `669b712` | Front page offering both courses; the project is named AutoCourse |
| `a6b2e69` | Three parts: a knowledge base, the pieces that show it, one folder per course |
| `4abc4d7` | Pages no longer wait for the font file |
| `cf819ec` | Front page: one question and a tile per course, a flag with a speech bubble |
| `bad3cd9` | Spanish course: every word and sentence is a recording |

### The Spanish course

Its plan is `knowledge/es-zh/SYLLABUS.md`: the grammar inventory for levels A1
and A2 of the Instituto Cervantes. Sections 1 to 9 of that inventory were read;
three lessons are written (noun gender, plural, articles). It first spoke with
the device's own voice, which was silent on its first learner's phone, so the
same day it was recorded like the Mandarin course.

### The financial markets course (19 December 2026)

`courses/quant/` and `knowledge/quant-es/`: 20 lessons in four units, 140
exercises, in Spanish. It is the first set that does not teach a language, so
its `teaches` is not a language code and its top bar shows no flag.

It was not written here. It came as the exported source of a course app made
elsewhere, whose catalogue holds, for each lesson: a concept, a worked example,
a straight-line model from one figure to another, one question with three
answers and its reason, a research rule, a trap and a reference. A script used
once, not kept, turned each lesson into four sections (concept, example, rule
and trap, source) and seven `pick` exercises:

- the lesson's own question;
- four questions on its model, each with the right figure and three wrong
  ones. In the app the learner types the figure; the engine has no exercise for
  a typed number, so it became a choice;
- two questions made here from the lesson's own texts: which rule, and which
  trap, belongs to the lesson, against those of other lessons.

Left out: the app's three narrated videos (the engine has no video piece), its
spaced repetition and its points. No sound is recorded; the key idea of a
lesson is read by the device's voice.

Checked on 2026-12-19: `node tools/check.mjs` ends with `all good`; the course
home, a unit, a lesson and a round were opened at 393 px, and the front page at
393 and 360 px, none wider than the screen.

### Levels (26 December 2026)

The owner could only see a course as its trail of units and asked to walk it by level. A course now may say its
levels in `course.json` `"tree"`: the Mandarin course is A1, then HSK 1, then its units; the Spanish course is A1,
then its units; the financial markets course has none and is drawn as before. Every page of a course with levels
opens with one line of links (course, level, group, unit, lesson), and a levels page lists each level with its
lessons done.

Checked on 2026-12-26 in a browser 393 px wide: in the Mandarin course a round was started and left, then the line
of links was followed from a lesson to its unit, to the map of HSK 1, to the levels page and back through its card;
the menu shows the levels; no page error. The Spanish course showed its line and its levels page; the financial
markets course showed neither and its unit page led back to the map. At 320 px no page was wider than the screen.
`node tools/check.mjs` ends with `all good`.

### The first HSK level, whole (26 December 2026)

The owner asked for the lessons still missing up to the end of the first HSK level: rows 28 to 37 of the plan in
`knowledge/zh-es/SYLLABUS.md`. Each was written from its row by an agent given the same brief (the format of
`clima`, the words of its row, the words and spellings of the lessons before it), two lessons to an agent. They
make five units: asking and wanting, getting around and buying, health and free time, studying, work and Chinese
food. Three words outside their rows came in: `课`, `唱歌` and `菜`.

Checked on 2026-12-26: every Chinese sentence and its translation read one by one; the tone changes of `不`
and `一` compared with the tone that follows them; `了` after a verb spelled apart in all ten.
`tools/check_zh_es.py` ends with 0 errors and `node tools/check.mjs` with `all good`. In a browser 393 px wide each
of the ten opened under its unit and started its round, a sentence played from its recording and not from the
device voice, three rounds were played to their end, and no page error came up; at 320 px no page was wider than
the screen.

## The three parts, and how the split was checked

The two courses were two copies of one page, each with its own `course.js`.
They became:

- `knowledge/<set>/lessons/<id>.json`, one file per lesson, cut out of the two
  `course.js` by a script that also renamed the fields of the sentence-building
  exercise (`es`, `zh`, `py` became `from`, `to`, `reading`) and compared the
  result with the original, field by field;
- `pieces/engine.js` and `engine.css`, built from the Mandarin page by counted
  replacements (each replacement had to match an exact number of times, or the
  build stopped), with the interface texts in Spanish and Chinese;
- `courses/<course>/course.json`, which only lists lessons.

The check was a comparison of the old site and the new one, lesson by lesson,
in a browser 393 px wide with the random order fixed:

- Mandarin: 672 screens before, 672 after, 338 of them question screens, none
  different.
- Spanish: 132 before, 132 after, 65 of them question screens; the only
  difference was the intended class on the page body.
- Saved progress: same keys, same values.
- Five full-page pictures: four identical, one differing in one pixel by one
  step.

## Tools

### `tools/check.mjs` (Node, no packages)

The format check, for every set and every course: each lesson has the fields
the engine reads, each block and exercise is one the engine has, a lesson with
`"audio": true` has its bundle, `requires` names lessons that exist, and each
course lists lessons that exist, once. It prints the counts and ends with
`all good`, or lists the problems and exits with 1.

### `tools/check_zh_es.py` (Python, no packages)

The writing check of the Mandarin course, carried over from 4 December with its
rules unchanged. Today it gives 0 errors and 2 warnings (two sentences
translated in two ways). The rules:

- The pinyin has one syllable per character, and the same punctuation as the
  characters.
- A sentence's translation ends like the Chinese sentence (`.`, `?`, `!`); a
  phrase's translation has no final punctuation.
- A literal gloss is written at the end as `(lit. «...»)`.
- Numbers of five or more digits are grouped the Spanish way, with a no-break
  space.
- Every section opens with a note or a warning, and every list (words,
  examples, tones, sounds, dialogue, numbers) has an explaining sentence right
  before it.
- A lesson with example sentences ends with a section named `Diálogo`, holding
  the standard note and a dialogue between A and B.
- A word appears once in a lesson's word lists.
- A lesson has at least 12 exercises.
- A tone exercise is one character with its tone and its toneless syllable.
- The options of a question do not repeat.
- The tiles of a sentence to build spell the sentence; a spare tile is never a
  needed one; an accepted alternative uses the same tiles.
- A word has one pinyin spelling in the whole course.
- Ids are lowercase and never repeat.
- One sentence translated in two ways is a warning.

### `tools/check_es_zh.py` (Python, no packages)

The same rules turned round for the Spanish set, where Chinese explains
Spanish. Written on 18 December, when the owner judged the first three Spanish
lessons short and poor next to the Mandarin ones:

- Every section opens with a note or a warning, and every list (words,
  examples, sounds, dialogue) has an explaining sentence right before it.
- A lesson with example sentences ends with a section named with the Chinese
  word for dialogue, holding the standard note and a dialogue between A and B
  of at least four lines.
- A Spanish sentence ends in `.`, `?` or `!` and its meaning in the matching
  Chinese mark; a question or an exclamation has its opening mark; a phrase's
  meaning has no final full stop.
- Chinese text takes Chinese punctuation: no ASCII comma, colon, question mark
  or bracket touching a character.
- A word appears once in a lesson's word lists.
- A lesson has at least 12 exercises, of the kinds `pick` and `build`.
- The options of a question do not repeat.
- The tiles of a sentence to build spell the sentence; a spare tile is never a
  needed one; an accepted alternative uses the same tiles.
- Every lesson says what it requires, even when that is nothing.
- Ids are lowercase and never repeat.
- One sentence translated in two ways is a warning.

On the day it was written, two of the three lessons passed it and the third
broke seven rules.

### `tools/record_audio.py` (Python: `edge-tts`, and `ffmpeg` on the PATH)

`python tools/record_audio.py <set>` records every text a lesson plays that is
not in its bundle yet; `--again` records everything anew. Voices and speed are
in the set's `set.json` under `"record"`. Each clip is trimmed to 0.08 s of
silence before the voice and 0.14 s after, and saved as a 24 kHz mono MP3 at
48 kb/s. Measured on the 111 Spanish clips after the trim: at most 0.08 s
before the voice and 0.21 s after, 115 s of sound in all where the untrimmed
clips ran to 234 s.

How its settings were found:

- The Mandarin recorder of 4 December used Xiaoxiao for narration at a speed of
  -10%, but the recordings that were published are not the ones that folder
  holds: the page names Yunxi as the narrator, and each clip starts 0.08 s
  before the voice where an untrimmed one starts 0.25 s before it.
- So the published clips were measured. Eleven sentences were recorded again in
  both voices and at both speeds, trimmed, and compared in length with the
  published ones: Yunxi at normal speed differs by 0.038 s on average for
  narration, Xiaoxiao at normal speed by 0.040 s for speaker B; every other
  combination differs by 0.11 s or more.
- The Spanish clips first had up to 0.28 s of silence before the voice and up
  to 1.56 s after; they were recorded again with the trim.

The tool that made the published Mandarin clips was not found, so a Mandarin
clip recorded now matches the old ones in voice, speed and silence but is not
the same file byte for byte.

### Used once, not kept

- The script that split the two `course.js` into lesson files.
- The script that built the engine from the Mandarin page.
- The script that carried the writing check over.

The history of the repository holds the before and the after of each.

## How pages are tested

Before anything is published it is opened in a browser driven by a script:

- at 393 px and 320 px wide, in the dark theme, the only one since 2026-12-18, and the picture
  is looked at before it is shown to anyone;
- every lesson is opened and a practice round is played in each course, with
  page errors and failed requests counted (none is the bar);
- sound: every text on a lesson page must have its recording, and a practice
  round must play recordings only (measured on the three Spanish lessons: 29,
  23 and 28 texts on the page, none missing, and rounds of 14, 19 and 30 plays
  with the device voice never called);
- the font host hanging for 6 s: the front page and both courses showed in
  under 0.2 s;
- one lesson missing: the course opens with the others; the course file
  missing: the page says so and offers to retry.

After publishing, the served files are compared with the commit.

## Where it is published

| Address | How it gets there |
|---|---|
| https://autocourse.pages.dev | Uploaded by hand from a clean export of the commit |
| https://galver94.github.io/autocourse/ | Follows `main` by itself, about a minute after a push |

The upload to the first address:

```
git archive HEAD | tar -x -C <empty folder>     # then remove tools/ and vercel.json from it
npx wrangler pages deploy <that folder> --project-name autocourse --branch main
```

Another `--branch` name gives a trial address (`<name>.autocourse.pages.dev`)
and leaves the main one alone: the front page was shown that way before it
went live.

Why two addresses: the first learner of the Spanish course opens it from
mainland China. On 2026-12-18 each host was asked from probes inside mainland
China (Globalping):

| Host | Probes that got an answer |
|---|---|
| `pages.dev` | 4 of 4 (this site: 5 of 5, in 0.7 to 2.3 s) |
| `github.io` | 4 of 4 |
| `vercel.app` | 0 of 4 |
| `fonts.googleapis.com` | 3 of 4 |
| `fonts.gstatic.com` | 2 of 4 |

That is also why the pages no longer wait for the font file: where it does not
arrive they show at once in the device's own type.

Two things learnt on the way:

- `wrangler pages deploy` to a project that does not exist yet created a Worker
  on a different address instead. Create the Pages project first.
- A Vercel hobby team only deploys commits whose author owns the team, which
  rules it out for a repository several people write to.

## What is missing

- The Spanish set covers three lessons of its syllabus; the rest of the A1-A2
  inventories is still to read and to write.
- The Mandarin set ends with the first HSK level, lesson 37 of the 81 of its plan; levels 2 and 3 are to write.
- Words are not nodes of their own: a word lives inside the lessons that use
  it.
- `requires` is filled in only for the three Spanish lessons.
- `autocourse.pages.dev` does not follow the repository: each change is
  uploaded by hand until the host is connected to it.
- The recorded Spanish has not been tried on an iPhone, which is where the
  device voice was silent.
- A push by a second person has not been tried on either host.
- The financial markets course has no exercise for a typed number and no
  video piece, covers the first of the 24 topics of its source's plan, and its
  figures and texts have not been read by someone who knows the subject.
