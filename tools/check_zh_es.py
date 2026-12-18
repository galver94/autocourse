"""Check the Mandarin set explained in Spanish (knowledge/zh-es) against its writing rules.

  python tools/check_zh_es.py [concept id ...]

Prints every violation; exit 1 if any. The rules are listed in docs/MAKING.md.
It reads the lessons in the order of courses/chino/course.json; a concept named on the command line
that is not in the course yet is checked after them. A lesson of the plan (syllabus/lessons.json) must
hold every word the plan gives it."""
import json
import pathlib
import re
import sys
from collections import Counter, defaultdict

ROOT = pathlib.Path(__file__).resolve().parent.parent
V = "aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ"
# Same syllable pattern the page uses to colour pinyin by tone.
SYL = re.compile(rf"(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[{V}]+(?:ng(?![{V}])|n(?![{V}])|r(?![{V}]))?", re.I)
MARKS = ["āēīōūǖ", "áéíóúǘ", "ǎěǐǒǔǚ", "àèìòùǜ"]
LATIN = re.compile(r"\b(?:Ana|Luis)\b")
HANZI = re.compile(r"[一-鿿]")
ERHUA = re.compile(r"(?<!女)儿(?!子)")  # a final 儿 adds no syllable; 儿子 and 女儿 are words of their own
LISTS = {"vocab", "ex", "tones", "tgrid", "dialog", "snd", "nums"}
INTRO = {"note", "warn"}
PUNCT = {"。": ".", "？": "?", "！": "!", "，": ",", "、": ",", "：": ":"}
GLOSS = re.compile(r"^(.+?) \(lit\. «[^«»]+»\)$")
DIALOG_NOTE = "Una conversación con lo visto en esta lección. Escúchala entera y luego frase a frase."
MIN_PRACTICE = 12

errors, warnings = [], []


def err(where, msg):
    errors.append(f"{where}: {msg}")


def load_course():
    read = lambda path: json.loads((ROOT / path).read_text(encoding="utf-8"))
    course = read("courses/chino/course.json")
    extra = [i for i in sys.argv[1:] if not any(i in unit["concepts"] for unit in course["units"])]
    if extra:
        course["units"].append({"id": "not-in-the-course-yet", "title": "-", "concepts": extra})
    course["plan"] = {row["id"]: row for row in read(f"knowledge/{course['knowledge']}/syllabus/lessons.json")}
    for unit in course["units"]:
        unit["lessons"] = [read(f"knowledge/{course['knowledge']}/concepts/{i}.json") for i in unit["concepts"]]
    return course


def tone_of(syl):
    for t, marks in enumerate(MARKS, 1):
        if any(c in syl.lower() for c in marks):
            return t
    return 5


def check_pinyin(where, zh, py):
    """Syllable count and punctuation of the pinyin must follow the hanzi."""
    want = len(HANZI.findall(zh)) - len(ERHUA.findall(zh))
    got = len(SYL.findall(LATIN.sub("", py)))
    if want != got:
        err(where, f"{zh} has {want} syllables but pinyin {py!r} has {got}")
    zp = [PUNCT[c] for c in zh if c in PUNCT]
    pp = [c for c in py if c in ".?!,:"]
    if zp != pp:
        err(where, f"punctuation {''.join(zp)!r} in {zh} but {''.join(pp)!r} in {py!r}")


def check_es(where, zh, es):
    """A sentence ends in . ? ! like its hanzi; a phrase has no final punctuation; glosses are «(lit. «…»)» at the end."""
    if not es.strip():
        return err(where, f"{zh} has no translation")
    base = es
    if "lit." in es:
        m = GLOSS.match(es)
        if not m:
            return err(where, f"gloss not in the form 'text (lit. «…»)': {es!r}")
        base = m.group(1)
    end = zh[-1] if zh else ""
    if end in "。？！":
        if base[-1] != PUNCT[end]:
            err(where, f"{zh} ends in {end} but the translation ends in {base[-1]!r}: {es!r}")
    elif base[-1] == "." or (base[-1] in "?!" and base[0] not in "¿¡"):
        err(where, f"phrase {zh} has a translation ending in {base[-1]!r}: {es!r}")


def check_numbers(where, text):
    if re.search(r"\d{5,}", text) or re.search(r"\d[ .,]\d{3}(?!\d)", text):
        err(where, f"Spanish number style (group 5+ digits with a no-break space): {text!r}")


def check_item(where, zh, py, es=None, sentence_ok=True):
    if not zh or not py:
        return err(where, f"empty field in {[zh, py, es]}")
    check_pinyin(where, zh, py)
    if es is not None:
        check_es(where, zh, es)
        check_numbers(where, es)


def main():
    course = load_course()
    known_py = defaultdict(set)   # word -> pinyin spellings seen in word lists and tiles
    seen_es = defaultdict(set)    # sentence -> translations seen anywhere
    norm = lambda p: re.sub(r"[\s']", "", p.lower())

    check_item("review key", *course["review"]["key"])
    ids = Counter()
    lessons = []
    for unit in course["units"]:
        ids[unit["id"]] += 1
        if not unit["title"] or not unit["lessons"]:
            err(f"unit {unit['id']}", "needs a title and at least one lesson")
        lessons += unit["lessons"]
    for lesson in lessons:
        ids[lesson["id"]] += 1
    for i, c in ids.items():
        if c > 1 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", i):
            err("course", f"id {i!r} repeats or is not a lowercase slug")

    for lesson in lessons:
        n = lesson["id"]
        zh, py, es = lesson["key"]
        check_item(f"L{n} key", zh, py, es)
        vocab_seen = set()
        secs = lesson["secs"]
        has_sentences = any(b["t"] == "ex" and any(it[0][-1] in "。？！" for it in b["items"])
                            for sec in secs for b in sec["b"])
        dialogs = [i for i, sec in enumerate(secs) if sec["h"] == "Diálogo"]
        if dialogs and (dialogs != [len(secs) - 1] or secs[-1]["b"][0].get("x") != DIALOG_NOTE
                        or secs[-1]["b"][1]["t"] != "dialog"):
            err(f"L{n}", "the 'Diálogo' section must be the last one, with the standard note and a dialog")
        if has_sentences and not dialogs:
            err(f"L{n}", "a lesson with example sentences must end with a 'Diálogo' section")
        for sec in secs:
            w = f"L{n} «{sec['h']}»"
            blocks = sec["b"]
            if blocks[0]["t"] not in INTRO:
                err(w, f"first block is {blocks[0]['t']}, not a note or warning")
            for i, b in enumerate(blocks):
                t = b["t"]
                if t in LISTS and (i == 0 or blocks[i - 1]["t"] not in INTRO):
                    err(w, f"{t} block #{i} has no explanatory sentence right before it")
                if t in INTRO and b["x"].count("**") % 2:
                    err(w, f"unbalanced ** in {b['x']!r}")
                if t in INTRO:
                    check_numbers(w, b["x"])
                if t in ("vocab", "ex", "tones") or (t == "warn" and "items" in b):
                    for it in b["items"]:
                        check_item(w, it[0], it[1], it[2])
                        if t == "vocab":
                            if it[0] in vocab_seen:
                                err(w, f"{it[0]} appears twice in this lesson's word lists")
                            vocab_seen.add(it[0])
                        if t in ("vocab", "tones", "warn"):
                            known_py[it[0]].add(it[1])
                        if it[0][-1] in "。？！":
                            seen_es[it[0]].add(it[2])
                elif t == "tgrid":
                    for row in b["rows"]:
                        for zh, py in row:
                            check_item(w, zh, py)
                            known_py[zh].add(py)
                elif t == "snd":
                    for label, text, exs in b["items"]:
                        if not label or not text or not exs:
                            err(w, f"sound row {label!r} is incomplete")
                        for zh, py, es in exs:
                            check_item(w, zh, py, es)
                            known_py[zh].add(py)
                elif t == "wrong":
                    check_item(w, *b["good"])
                    if not b["bad"][0] or not b["bad"][1]:
                        err(w, "wrong block needs the bad sentence and the reason")
                elif t == "dialog":
                    for spk, zh, py, es in b["lines"]:
                        if spk not in ("A", "B"):
                            err(w, f"speaker {spk!r}")
                        check_item(w, zh, py, es)
                        seen_es[zh].add(es)

        row = course["plan"].get(n)
        if row:
            text = json.dumps(lesson, ensure_ascii=False)
            for word in (row["w"] + " " + row["w2"]).split():
                if word not in text:
                    err(f"L{n}", f"the plan gives it {word} and the lesson does not have it")
                elif word not in vocab_seen:
                    warnings.append(f"L{n}: {word} of the plan is not an item of a word list")

        practice = lesson["practice"]
        if len(practice) < MIN_PRACTICE:
            err(f"L{n} practice", f"{len(practice)} exercises, fewer than {MIN_PRACTICE}")
        for j, ex in enumerate(practice, 1):
            w = f"L{n} practice #{j}"
            k = ex["k"]
            if k == "tone":
                if len(ex["zh"]) != 1 or ex["tone"] not in (1, 2, 3, 4) or tone_of(ex["base"]) != 5:
                    err(w, f"tone exercise malformed: {ex}")
            elif k == "pick":
                opts = ex["opts"]
                keys = [o[0] if isinstance(o, list) else o for o in opts]
                if len(set(keys)) != len(keys) or len(opts) < 2:
                    err(w, f"options repeat or are too few: {keys}")
                for o in opts:
                    if isinstance(o, list):
                        check_item(w, o[0], o[1])
                    else:
                        check_numbers(w, o)
                check_numbers(w, ex["q"])
            elif k == "build":
                check_item(w, ex["to"], ex["reading"], ex["from"])
                seen_es[ex["to"]].add(ex["from"]) if ex["to"][-1] in "。？！" else None
                tiles = [t[0] for t in ex["tiles"]]
                if "".join(tiles) != ex["to"].rstrip("。？！"):
                    err(w, f"tiles {tiles} do not spell {ex['to']}")
                for t in ex["tiles"] + ex["extra"]:
                    check_item(w, t[0], t[1])
                    known_py[t[0]].add(t[1])
                if any(t[0] in tiles for t in ex["extra"]):
                    err(w, "an extra tile repeats a needed tile")
                for alt in ex.get("alt", []):
                    if Counter(alt) - Counter("".join(tiles)) or alt == "".join(tiles):
                        err(w, f"alt {alt!r} uses more than the tiles, or repeats the main answer")
            else:
                err(w, f"unknown exercise kind {k!r}")

    for word, spellings in sorted(known_py.items()):
        if len({norm(p) for p in spellings}) > 1:
            err("course", f"{word} is spelled {sorted(spellings)} in different places")
    for sent, ess in sorted(seen_es.items()):
        ess = {GLOSS.sub(r"\1", e) for e in ess}  # a dialog or exercise may leave the gloss out
        if len(ess) > 1:
            warnings.append(f"{sent} is translated {len(ess)} ways: {sorted(ess)}")

    for e in errors:
        print("ERROR", e)
    for w in warnings:
        print("WARN ", w)
    print(f"{len(errors)} errors, {len(warnings)} warnings")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
