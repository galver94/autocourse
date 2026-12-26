// Check the knowledge base and every course before a push:  node tools/check.mjs
// It reads every file the engine would read and says what is wrong, file by file. Exit code 1 when something is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BLOCKS = ['note', 'warn', 'vocab', 'ex', 'wrong', 'dialog', 'snd', 'tones', 'tgrid', 'nums'];
const EXERCISES = ['pick', 'build', 'tone'];
const MANDARIN_ONLY = ['tones', 'tgrid', 'nums', 'tone'];      // pieces that need "reading": "pinyin"
const INTERFACE = ['es', 'zh'];                                // languages the engine has its texts in
const ID = /^[a-z0-9-]+$/;

const problems = [];
const bad = (where, what) => problems.push(`${where}: ${what}`);
const read = file => { try { return JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')); } catch (e) { bad(file, e.message); return null; } };
const folders = dir => fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name) : [];
const text = x => typeof x === 'string' && x !== '';
const item = x => Array.isArray(x) && x.length === 3 && x.every(s => typeof s === 'string') && x[0] !== '';
const items = x => Array.isArray(x) && x.length > 0 && x.every(item);
const tile = x => text(x) || (Array.isArray(x) && x.length === 2 && x.every(s => typeof s === 'string'));

function block(b, where, pinyin) {
  if (!BLOCKS.includes(b.t)) return bad(where, `unknown block "${b.t}" (the engine has: ${BLOCKS.join(', ')})`);
  if (MANDARIN_ONLY.includes(b.t) && !pinyin) bad(where, `block "${b.t}" needs a set with "reading": "pinyin"`);
  if ((b.t === 'note' || b.t === 'warn') && !text(b.x)) bad(where, `"${b.t}" needs a text in "x"`);
  if ((b.t === 'vocab' || b.t === 'ex') && !items(b.items)) bad(where, `"${b.t}" needs "items", each [text, reading, meaning]`);
  if (b.t === 'warn' && b.items !== undefined && !items(b.items)) bad(where, '"warn": every item is [text, reading, meaning]');
  if (b.t === 'wrong' && !(item(b.good) && Array.isArray(b.bad) && b.bad.length === 2 && b.bad.every(text))) bad(where, '"wrong" needs "good": [text, reading, meaning] and "bad": [text, why]');
  if (b.t === 'dialog' && !(Array.isArray(b.lines) && b.lines.length && b.lines.every(l => Array.isArray(l) && l.length === 4 && ['A', 'B'].includes(l[0]) && item(l.slice(1))))) bad(where, '"dialog" needs "lines", each ["A" or "B", text, reading, meaning]');
  if (b.t === 'snd' && !(Array.isArray(b.items) && b.items.every(r => Array.isArray(r) && text(r[0]) && text(r[1]) && items(r[2])))) bad(where, '"snd" needs "items", each [label, explanation, [examples]]');
}

function exercise(q, where, pinyin) {
  if (!EXERCISES.includes(q.k)) return bad(where, `unknown exercise "${q.k}" (the engine has: ${EXERCISES.join(', ')})`);
  if (MANDARIN_ONLY.includes(q.k) && !pinyin) bad(where, `exercise "${q.k}" needs a set with "reading": "pinyin"`);
  if (q.k === 'pick' && !(text(q.q) && Array.isArray(q.opts) && q.opts.length >= 2 && q.opts.every(tile))) bad(where, '"pick" needs "q" and two or more "opts" (the first is the right one)');
  if (q.k === 'build' && !(text(q.from) && text(q.to) && Array.isArray(q.tiles) && q.tiles.length && q.tiles.every(tile) && (q.extra || []).every(tile))) bad(where, '"build" needs "from", "to" and "tiles" (each a text or [text, reading])');
  if (q.k === 'tone' && !(text(q.zh) && text(q.base) && [1, 2, 3, 4].includes(q.tone))) bad(where, '"tone" needs "zh", "base" and "tone" from 1 to 4');
}

const sets = {};
for (const set of folders('knowledge')) {
  const info = read(`knowledge/${set}/set.json`);
  if (!info) continue;
  const at = `knowledge/${set}/set.json`;
  for (const k of ['teaches', 'explained_in', 'sound_note']) if (!text(info[k])) bad(at, `"${k}" is missing`);
  if (!['cjk', 'latin'].includes(info.script)) bad(at, '"script" is "cjk" or "latin"');
  if (!['pinyin', 'plain'].includes(info.reading)) bad(at, '"reading" is "pinyin" or "plain"');
  if (!INTERFACE.includes(info.explained_in)) bad(at, `the engine has its texts in ${INTERFACE.join(' and ')} only: add "${info.explained_in}" to STR in pieces/engine.js first`);
  const lessons = {}, dir = `knowledge/${set}/lessons`;
  let exercises = 0;
  for (const f of fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).sort() : []) {
    const file = `${dir}/${f}`, id = f.replace(/\.json$/, '');
    if (!f.endsWith('.json')) { bad(file, 'only .json files belong here'); continue; }
    const c = read(file);
    if (!c) continue;
    if (!ID.test(id)) bad(file, 'a lesson id holds lowercase letters, digits and hyphens only');
    if (c.id !== id) bad(file, `"id" must be "${id}", the name of the file`);
    if (!item(c.key)) bad(file, '"key" is [text, reading, meaning]');
    if (!text(c.title) || !text(c.sum)) bad(file, '"title" and "sum" are needed');
    if (c.requires !== undefined && !(Array.isArray(c.requires) && c.requires.every(text))) bad(file, '"requires" is a list of lesson ids');
    if (c.audio && !fs.existsSync(path.join(root, `knowledge/${set}/audio/${id}.json`))) bad(file, `"audio": true but knowledge/${set}/audio/${id}.json is not there`);
    if (!(Array.isArray(c.secs) && c.secs.length)) bad(file, '"secs" needs one section or more');
    for (const [i, s] of (c.secs || []).entries()) {
      if (!text(s.h) || !Array.isArray(s.b)) { bad(file, `section ${i + 1} needs a heading "h" and blocks "b"`); continue; }
      if (!text(s.id) || !ID.test(s.id)) bad(file, `section ${i + 1} needs an "id" of lowercase letters, digits and hyphens`);
      else if (c.secs.findIndex(x => x.id === s.id) !== i) bad(file, `section id "${s.id}" is there twice`);
      for (const [j, b] of s.b.entries()) block(b, `${file} section ${i + 1} block ${j + 1}`, info.reading === 'pinyin');
    }
    if (!Array.isArray(c.practice)) bad(file, '"practice" is a list (it may be empty)');
    for (const [i, q] of (c.practice || []).entries()) exercise(q, `${file} exercise ${i + 1}`, info.reading === 'pinyin');
    exercises += (c.practice || []).length;
    lessons[id] = c;
  }
  for (const c of Object.values(lessons)) for (const r of c.requires || []) if (!lessons[r]) bad(`${dir}/${c.id}.json`, `requires "${r}", which is not in this set`);
  sets[set] = lessons;
  console.log(`knowledge/${set}: ${Object.keys(lessons).length} lessons, ${exercises} exercises`);
}

const stores = {};
for (const course of folders('courses')) {
  const file = `courses/${course}/course.json`, c = read(file);
  if (!c) continue;
  if (!fs.existsSync(path.join(root, `courses/${course}/index.html`))) bad(`courses/${course}`, 'index.html is missing (copy it from another course)');
  if (!text(c.title)) bad(file, '"title" is missing');
  if (!ID.test(c.store || '')) bad(file, '"store" holds lowercase letters, digits and hyphens only');
  else if (stores[c.store]) bad(file, `"store": "${c.store}" is already used by courses/${stores[c.store]}: two courses would share saved progress`);
  else stores[c.store] = course;
  if (!(c.review && item(c.review.key) && text(c.review.title) && text(c.review.sum))) bad(file, '"review" needs "key": [text, reading, meaning], "title" and "sum"');
  const known = sets[c.knowledge];
  if (!known) { bad(file, `"knowledge": "${c.knowledge}" is not a folder of knowledge/`); continue; }
  const seen = new Set(), units = new Set();
  if (!(Array.isArray(c.units) && c.units.length)) bad(file, '"units" needs one unit or more');
  for (const u of c.units || []) {
    if (!ID.test(u.id || '') || !text(u.title)) bad(file, 'every unit needs an "id" and a "title"');
    if (units.has(u.id)) bad(file, `unit "${u.id}" is there twice`);
    units.add(u.id);
    if (!(Array.isArray(u.lessons) && u.lessons.length)) bad(file, `unit "${u.id}" needs one lesson or more`);
    for (const id of u.lessons || []) {
      if (!known[id]) bad(file, `lesson "${id}" is not in knowledge/${c.knowledge}/lessons`);
      if (seen.has(id)) bad(file, `lesson "${id}" is there twice`);
      seen.add(id);
    }
  }
  // the optional levels: a level holds groups ("sub") or units, a group holds units; every unit is in one of them, once
  if (c.tree !== undefined) {
    const placed = new Set(), ids = new Set();
    if (!(Array.isArray(c.tree) && c.tree.length)) bad(file, '"tree" needs one level or more');
    for (const level of Array.isArray(c.tree) ? c.tree : []) {
      if (!text(level.title)) bad(file, 'every level of "tree" needs a "title"');
      if ((level.sub === undefined) === (level.units === undefined)) bad(file, `level "${level.title}" of "tree" holds either "sub" or "units"`);
      for (const g of level.sub || [level]) {
        if (!ID.test(g.id || '') || !text(g.title)) bad(file, 'every level or group of "tree" that holds units needs an "id" and a "title"');
        if (ids.has(g.id)) bad(file, `"${g.id}" is there twice in "tree"`);
        ids.add(g.id);
        if (!(Array.isArray(g.units) && g.units.length)) bad(file, `"${g.id}" of "tree" needs one unit or more`);
        for (const u of g.units || []) {
          if (!units.has(u)) bad(file, `"tree" names the unit "${u}", which the course does not have`);
          if (placed.has(u)) bad(file, `unit "${u}" is there twice in "tree"`);
          placed.add(u);
        }
      }
    }
    for (const u of units) if (!placed.has(u)) bad(file, `unit "${u}" is in no level of "tree"`);
  }
  console.log(`courses/${course}: ${units.size} units, ${seen.size} lessons from knowledge/${c.knowledge}`);
}

if (problems.length) { console.error(`\n${problems.length} problem(s):\n` + problems.map(p => '  ' + p).join('\n')); process.exit(1); }
console.log('all good');
