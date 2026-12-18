# AutoCourse: rules for any assistant that edits this repository

Two language courses live here, one folder each. Two people and their two AI
assistants edit them. Read this file before changing anything.

## What is where

- `chino/`   Mandarin for a Spanish speaker. Interface and explanations in Spanish.
- `espanol/` Spanish for a Chinese speaker, grammar first, levels A1 to A2.
             Interface and explanations in Chinese.
- `index.html` The front page: it offers the courses, one card each, every card
  written in the language of the person who will take that course.
- Each course is a plain static site with no build step:
  - `index.html`  the engine (page, styles and script in one file);
  - `course.js`   all the content, as `window.COURSE = {...}`;
  - `audio/`      optional sound bundles, one JSON file per lesson id;
  - `FEATURES.md` what the engine of that course can do (see below).

## Publishing

The web host deploys the `main` branch as it is on every push; the public
address is in `README.md`. There is no build step and no preview: what you
push is what every learner sees about a minute later.

## Rules

1. Edit your own course. Change the other course only when its owner asks.
2. Never rename or reuse a lesson `id`. Progress is saved in the learner's
   browser under that id, and sound bundles are named after it.
3. `course.js` must stay valid JavaScript. Check it before pushing, for example
   with `node --check espanol/course.js`.
4. One change, one commit, with a message that says what changed for the learner.
5. Pull before you push. If the push is refused, pull again; never force-push.
6. The repository is public. No names of real people, no contact details, no
   keys or passwords, anywhere, including commit messages.
7. Keep every page readable on a phone 360 px wide.

## The features file

Each course keeps `FEATURES.md`. It is how one course learns from the other.

- When you add or change something the engine can do (a new kind of block, a new
  exercise, a change in sound, navigation or saved progress), add an entry to the
  `FEATURES.md` of the course you changed, in the same commit.
- An entry says: the date, what the learner gets, which functions or styles in
  `index.html` carry it, which fields it reads from `course.js`, and what another
  course would need to copy it.
- Before you build something new, read the other course's `FEATURES.md`: it may
  already exist there and only need copying.
- Content alone (new lessons, corrected examples) needs no entry.

## Content format (both courses)

`course.js` holds `review`, and `units`, each with `lessons`. A lesson has:

- `id`     lowercase letters, digits and hyphens; never changed once published;
- `key`    `[word, reading, meaning]`, shown large at the top of the lesson;
- `title`, `sum`  the lesson's title and one-line summary;
- `secs`   sections `{h: heading, b: [blocks]}`;
- `practice`  exercises for the Practise tab.

An item is always `[text in the language being learnt, reading or "", meaning]`.
Blocks and exercises are listed, with the fields each one reads, in the course's
own `FEATURES.md`.
