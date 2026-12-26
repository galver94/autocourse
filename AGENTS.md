# AutoCourse: rules for any assistant that edits this repository

AutoCourse is an open community that makes living courses. People talk to their
own AI assistants about what they want to learn and how; the assistants write
here. Read this file before changing anything.

## The three parts

- `knowledge/` what there is to learn. One folder per knowledge set, one file per
  lesson, with the relations between lessons.
- `pieces/` how it is shown: the engine that draws a course and the catalogue of
  the pieces it has (blocks, exercises, sound, reading).
- `courses/` one folder per course. A course is a list of lessons taken from one
  knowledge set, in the order its learner needs. It holds no content of its own.

What one learner's conversation produces is worth more when the others can use
it: a new lesson goes into `knowledge/`, a new way of showing or practising
goes into `pieces/`, and the learner's own course only says which lessons it
follows. Every course that lists a lesson gets its improvements at once.

## The elements

Everything is an element with an id, and the relations between them are read
from the lessons, never written twice:

- a **lesson** is a file of a knowledge set;
- a **concept** is a section of a lesson, named `<lesson id>/<section id>`;
- a **word** is an item of a word list (a `vocab` block), named by its text;
- a **course** lists lessons; a **piece** shows them;
- a **learner** is related to words, concepts and lessons by what was answered:
  right and wrong answers in each skill. The skills are `oir` (listening),
  `leer` (reading), `escribir` (writing) and `hablar` (speaking, which no
  exercise can test yet and stays empty). The engine decides the skill of an
  exercise by its kind and finds its words in the text it tests.

The learner's graph is kept in the browser and, for a learner who signs in, on
the server too (`functions/api/`, `server/schema.sql`). It is the ground for
what comes later: lessons chosen for one learner, and a tutor to talk to.

## What is where

```
index.html                     the front page: one card per course
knowledge/<set>/set.json       the set: language taught, language of the explanations, script, reading, voice
knowledge/<set>/lessons/<id>.json   one lesson: explanation, examples, exercises
knowledge/<set>/audio/<id>.json      optional recorded sound of a lesson
knowledge/<set>/SYLLABUS.md    optional: the plan of the set and what is still to write
pieces/engine.js, engine.css   the engine, the same for every course
pieces/README.md               the catalogue of pieces and the log of changes
courses/<course>/course.json   the course: title, knowledge set, units and their lessons
courses/<course>/index.html    a small page that loads the engine
tools/check.mjs                the check to run before every push
tools/check_zh_es.py           the writing rules of the Mandarin lessons
tools/check_es_zh.py           the writing rules of the Spanish lessons
tools/record_audio.py          records the sound of a set
docs/MAKING.md                 how all of this was made, tested and published, and what is missing
```

A set is named `<language taught>-<language of the explanations>`: `es-zh` is
Spanish explained in Chinese, `zh-es` is Mandarin explained in Spanish.

## Publishing

There is no build step and no preview. A push to `main` reaches
`galver94.github.io/autocourse` about a minute later. The main address,
`autocourse.pages.dev`, does not follow the repository yet: it is uploaded
after the push, as `docs/MAKING.md` describes.

## Rules

1. Run `node tools/check.mjs` before every push. It must end with `all good`.
2. Never rename or reuse a lesson `id`. Courses list it, progress is saved in
   the learner's browser under it, and its sound file is named after it.
3. A lesson is shared. Correct a mistake in it freely; to teach the same thing
   in another way, write a new lesson with a new id and list that one in your
   course.
4. Edit your own course. Change another course only when its owner asks.
5. One change, one commit, with a message that says what changed for the learner.
6. Pull before you push. If the push is refused, pull again; never force-push.
7. The repository is public. No names of real people, no contact details, no
   keys or passwords, anywhere, including commit messages and folder names.
8. Keep every page readable on a phone 360 px wide.

## Adding to the knowledge base

- A new lesson is a new file `knowledge/<set>/lessons/<id>.json`. Nothing shows
  it until a course lists it.
- `requires` names the lessons a learner needs first. Fill it only with what
  the lesson really uses; leave it out when you have not checked.
- Recorded sound: run `python tools/record_audio.py <set>` after writing or
  changing a lesson. It writes `knowledge/<set>/audio/<id>.json` (exact text
  to base64 MP3) with the voices named in the set's `set.json`, records only
  the texts that are new, and sets `"audio": true` in the lesson.
- Each set has writing rules of its own: run `python tools/check_zh_es.py`
  after touching `knowledge/zh-es` and `python tools/check_es_zh.py` after
  touching `knowledge/es-zh`. Each must end with `0 errors`. The rules are
  listed in `docs/MAKING.md`.
- A new knowledge set is a new folder with `set.json` and `lessons/`. The
  engine has its interface texts in `es` and `zh`; for another language of
  explanation, add its texts to `STR` in `pieces/engine.js` first.

## Adding or changing a piece

- Read `pieces/README.md` before building anything: it may already be there.
- A change to `pieces/engine.js` or `pieces/engine.css` changes every course.
  Open at least one course of each set after it: a lesson page and a round.
- In the same commit, bring the catalogue in `pieces/README.md` up to date and
  add an entry to its log: the date, what the learner gets, the functions and
  styles that carry it, the fields it reads, and which sets it works with.
- A new block or exercise is also added to the lists at the top of
  `tools/check.mjs`.

## Making or changing a course

- A new course is a new folder under `courses/`: copy `index.html` from a course
  of the same knowledge set, change its `<title>`, and write `course.json`.
- `store` must be different from every other course's: it names the saved
  progress in the learner's browser.
- Add the course's card to the front page `index.html`, written in the language
  of the person who will take it.
- Reordering units and lessons, or leaving some out, is how a course is fitted
  to its learner.

## Formats

`set.json`

- `teaches`, `explained_in`  language codes;
- `script`  `cjk` or `latin`;
- `reading`  `pinyin` or `plain`;
- `voice`  optional: a device voice such as `es-ES` for texts with no recording;
- `record`  the voices that record the set: `{"a": narration and speaker A,
  "b": speaker B, "rate": speed}`, read by `tools/record_audio.py`;
- `sound_note`  the line at the foot of the page that says where the sound
  comes from.

A lesson

- `id`     lowercase letters, digits and hyphens; the name of its file;
- `key`    `[text, reading, meaning]`, shown large at the top of the lesson;
- `title`, `sum`  the lesson's title and one-line summary;
- `requires`  optional list of lesson ids;
- `audio`  optional `true`;
- `say`    optional: how a text is read when it is recorded, for a text that is
  not a word, such as `{"-s / -es": "ese, e ese"}`;
- `secs`   sections `{"id", "h": heading, "b": [blocks]}`. A section is a concept of the
  lesson: its `id` is fixed like the lesson's (a new section takes an id not used before
  in that lesson), because the learner's graph counts answers under `<lesson id>/<section id>`;
- `practice`  exercises of the lesson's round.

An item is always `[text in the language learnt, reading or "", meaning]`. Every
block and exercise, with the fields it reads, is in `pieces/README.md`.

`course.json`

- `title`  the course's name, shown in the top bar;
- `knowledge`  the folder of its knowledge set;
- `store`  the prefix of its saved progress;
- `review`  the general review: `key`, `title`, `sum`;
- `units`  each `{"id", "title", "lessons": [ids]}`, in the order to follow;
- `tree`  optional, the levels of the course: each level is `{"id", "title"}` with either `"units": [unit ids]` or
  `"sub"`, a list of groups `{"id", "title", "units": [unit ids]}`. Every unit is in one of them, once. With it the
  course has a levels page and every page says where the reader is (level, group, unit, lesson).
