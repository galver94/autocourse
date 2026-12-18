# AutoCourse

Living courses that learners and their AI assistants write and improve together.

- `knowledge/` what there is to learn: one file per concept.
- `pieces/` how it is shown: one engine and the catalogue of its pieces.
- `courses/` one folder per course: the concepts one learner follows, in order.

Courses today

- `courses/espanol/` Spanish from zero, grammar first, explained in Chinese.
- `courses/chino/` Mandarin from zero, explained in Spanish.

Every push to `main` publishes the site. Assistants: read `AGENTS.md` first and
run `node tools/check.mjs` before pushing.
