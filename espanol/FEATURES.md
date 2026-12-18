# Features of the Spanish course engine (`espanol/index.html`)

Newest first. Rules for this file are in `/AGENTS.md`.

## 2026-12-18: started from the Mandarin engine, turned around

`espanol/index.html` began as a copy of `chino/index.html` as it stood in commit
36c7163. Everything listed in `chino/FEATURES.md` under "Reading a lesson" and
"Practice" works the same here unless it is named below. What changed:

Interface
- All interface text is in Chinese; the page is `lang="zh-Hans"`.
- An item is still `[text in the language learnt, reading, meaning]`, so here it is
  `[Spanish, "" or a pronunciation hint, Chinese]`. The class `.hz` now carries
  the Spanish text and `.es` the Chinese meaning: the names are kept from the
  Mandarin engine so that code copies across without renaming.
- The lessons menu shows the lesson number where the Mandarin course shows the
  key word. `renderMenu`.
- The key word in the square takes its size from its length. `keySize`.
- Saved progress uses its own keys, `es-slow`, `es-best`, `es-pos`. Both courses
  are served from one site and share the browser's storage, so a new course must
  never reuse another course's keys.

Sound
- New here: any text without a recording is read aloud by the device's own
  Spanish voice (the browser's speech synthesis), at 0.9 speed, or 0.6 with the
  Slow button. `speak`, called from `play`. In the text to read, `/`, `·` and
  the arrow become a pause, so `el amigo -> la amiga` is read as two forms.
- Recorded bundles still work: add `audio/<lesson id>.json` (text to base64
  MP3, as in the Mandarin course) and list the lesson id in `COURSE.audio`.
  Only listed lessons are fetched. `need`.
- To copy the device voice into the Mandarin course: copy `speak` and the line
  `if(!u)return speak(k,el);` in `play`, and set the language to `zh-CN`.

Blocks kept: `note`, `warn`, `vocab`, `ex`, `wrong`, `dialog`, `snd`.
Blocks removed, because they are about Mandarin: `tones`, `tgrid`, `nums`
(with the number converter and its sound stitching).

Practice
- `pick` is unchanged: `q`, `opts` (the first is the right one), optional `say`
  and `why`.
- `build` reads other fields here: `from` (the sentence in Chinese), `to` (the
  Spanish answer as shown afterwards), `tiles` (plain strings, in the right
  order), optional `extra` (wrong tiles) and `alt` (other accepted answers, each
  a string of tiles joined by one space). The answer is checked as the tiles
  joined by spaces, so `to` may carry a final full stop that the tiles do not.
- `tone` is removed. `listen` and `hear` are still made by the engine from the
  lesson's `vocab` blocks, when a lesson has four words or more.

How this file was made: by the script of replacements that produced the first
version; from now on `espanol/index.html` is edited by hand like any other file.
