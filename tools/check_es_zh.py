"""Check the Spanish set explained in Chinese (knowledge/es-zh) against its writing rules.

  python tools/check_es_zh.py

Prints every violation; exit 1 if any. The rules are the Mandarin course's (tools/check_zh_es.py)
turned round: Spanish is the language learnt, Chinese the language of the explanations.
They are listed in docs/MAKING.md."""
import json
import pathlib
import re
import sys
from collections import Counter, defaultdict

ROOT = pathlib.Path(__file__).resolve().parent.parent
SET = ROOT / "knowledge" / "es-zh"
LISTS = {"vocab", "ex", "snd", "dialog"}
INTRO = {"note", "warn"}
END = {".": "。", "?": "？", "!": "！"}
OPEN = {"?": "¿", "!": "¡"}
HAN = "一-鿿"
# Chinese text takes Chinese punctuation: no ASCII mark touching a character.
ASCII_MARK = re.compile(rf"[{HAN}][,;:?!()]|[,;:?!()][{HAN}]")
DIALOG_HEAD = "对话"
DIALOG_NOTE = "用这一课学过的内容组成的一段对话。先整段听一遍，再一句一句听。"
MIN_PRACTICE = 12

errors, warnings = [], []


def err(where, msg):
    errors.append(f"{where}: {msg}")


def is_sentence(es):
    return es[-1] in END


def check_zh(where, zh):
    """Explanations, questions and meanings are Chinese text."""
    if ASCII_MARK.search(zh):
        err(where, f"ASCII punctuation next to a Chinese character: {zh!r}")
    if zh.count("**") % 2:
        err(where, f"unbalanced ** in {zh!r}")


def check_pair(where, es, zh):
    """A sentence ends in . ? ! and its meaning in the matching Chinese mark; a phrase has no final full stop."""
    if not es or not es.strip() or not zh or not zh.strip():
        return err(where, f"empty field in {[es, zh]}")
    check_zh(where, zh)
    last = es[-1]
    if last in END:
        if zh[-1] != END[last]:
            err(where, f"{es!r} ends in {last} but its meaning ends in {zh[-1]!r}: {zh!r}")
        if last in OPEN and OPEN[last] not in es:
            err(where, f"{es!r} ends in {last} with no opening {OPEN[last]}")
    elif zh[-1] == "。":
        err(where, f"phrase {es!r} has a meaning ending in a full stop: {zh!r}")


def main():
    read = lambda path: json.loads(path.read_text(encoding="utf-8"))
    course = read(ROOT / "courses" / "espanol" / "course.json")
    order = [i for unit in course["units"] for i in unit["concepts"]]
    files = {p.stem: p for p in SET.glob("concepts/*.json")}
    lessons = [read(files[i]) for i in order if i in files] + [read(p) for i, p in sorted(files.items()) if i not in order]
    meanings = defaultdict(set)  # sentence -> meanings seen anywhere

    for i, c in Counter(lesson["id"] for lesson in lessons).items():
        if c > 1 or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", i):
            err("set", f"id {i!r} repeats or is not a lowercase slug")

    for lesson in lessons:
        n = lesson["id"]
        if files[n].stem != n:
            err(f"L{n}", "the file is not named after the id")
        check_pair(f"L{n} key", lesson["key"][0], lesson["key"][2])
        check_zh(f"L{n} title", lesson["title"])
        check_zh(f"L{n} sum", lesson["sum"])
        if "requires" not in lesson:
            err(f"L{n}", '"requires" is missing (use [] when the lesson needs none)')
        secs = lesson["secs"]
        vocab_seen = set()
        has_sentences = any(b["t"] == "ex" and any(is_sentence(it[0]) for it in b["items"]) for sec in secs for b in sec["b"])
        dialogs = [i for i, sec in enumerate(secs) if sec["h"] == DIALOG_HEAD]
        if dialogs and (dialogs != [len(secs) - 1] or len(secs[-1]["b"]) != 2 or secs[-1]["b"][0].get("x") != DIALOG_NOTE
                        or secs[-1]["b"][1]["t"] != "dialog"):
            err(f"L{n}", f"the '{DIALOG_HEAD}' section must be the last one, with the standard note and a dialog")
        if has_sentences and not dialogs:
            err(f"L{n}", f"a lesson with example sentences must end with a '{DIALOG_HEAD}' section")
        for sec in secs:
            w = f"L{n} «{sec['h']}»"
            check_zh(w, sec["h"])
            blocks = sec["b"]
            if blocks[0]["t"] not in INTRO:
                err(w, f"first block is {blocks[0]['t']}, not a note or warning")
            for i, b in enumerate(blocks):
                t = b["t"]
                if t in LISTS and (i == 0 or blocks[i - 1]["t"] not in INTRO):
                    err(w, f"{t} block #{i} has no explanatory sentence right before it")
                if t in INTRO:
                    check_zh(w, b["x"])
                if t in ("vocab", "ex") or (t == "warn" and "items" in b):
                    for it in b["items"]:
                        check_pair(w, it[0], it[2])
                        if t == "vocab":
                            if it[0] in vocab_seen:
                                err(w, f"{it[0]} appears twice in this lesson's word lists")
                            vocab_seen.add(it[0])
                        if is_sentence(it[0]):
                            meanings[it[0]].add(it[2])
                elif t == "snd":
                    for label, text, examples in b["items"]:
                        if not label or not text or not examples:
                            err(w, f"sound row {label!r} is incomplete")
                        check_zh(w, text)
                        for es, _, zh in examples:
                            check_pair(w, es, zh)
                elif t == "wrong":
                    check_pair(w, b["good"][0], b["good"][2])
                    if not b["bad"][0] or not b["bad"][1]:
                        err(w, "wrong block needs the bad sentence and the reason")
                    else:
                        check_zh(w, b["bad"][1])
                elif t == "dialog":
                    if len(b["lines"]) < 4:
                        err(w, "a dialog has at least four lines")
                    for spk, es, _, zh in b["lines"]:
                        if spk not in ("A", "B"):
                            err(w, f"speaker {spk!r}")
                        check_pair(w, es, zh)
                        meanings[es].add(zh)
                elif t not in INTRO:
                    err(w, f"block {t!r} is not used in this set")

        practice = lesson["practice"]
        if len(practice) < MIN_PRACTICE:
            err(f"L{n} practice", f"{len(practice)} exercises, fewer than {MIN_PRACTICE}")
        for j, ex in enumerate(practice, 1):
            w = f"L{n} practice #{j}"
            k = ex["k"]
            if k == "pick":
                opts = ex["opts"]
                keys = [o[0] if isinstance(o, list) else o for o in opts]
                if len(set(keys)) != len(keys) or len(opts) < 2:
                    err(w, f"options repeat or are too few: {keys}")
                check_zh(w, ex["q"])
                if "why" in ex:
                    check_zh(w, ex["why"])
                if "say" in ex and not ex["say"].strip():
                    err(w, "empty text to listen to")
            elif k == "build":
                check_pair(w, ex["to"], ex["from"])
                if is_sentence(ex["to"]):
                    meanings[ex["to"]].add(ex["from"])
                tiles = [t[0] if isinstance(t, list) else t for t in ex["tiles"]]
                extra = [t[0] if isinstance(t, list) else t for t in ex.get("extra", [])]
                if " ".join(tiles) != ex["to"].lstrip("¿¡").rstrip(".?!"):
                    err(w, f"tiles {tiles} do not spell {ex['to']!r}")
                if any(t in tiles for t in extra):
                    err(w, "an extra tile repeats a needed tile")
                for alt in ex.get("alt", []):
                    if Counter(alt.split(" ")) - Counter(tiles) or alt == " ".join(tiles):
                        err(w, f"alt {alt!r} uses more than the tiles, or repeats the main answer")
            else:
                err(w, f"exercise kind {k!r} is not used in this set")

    for sentence, zhs in sorted(meanings.items()):
        if len(zhs) > 1:
            warnings.append(f"{sentence} is translated {len(zhs)} ways: {sorted(zhs)}")

    for e in errors:
        print("ERROR", e)
    for w in warnings:
        print("WARN ", w)
    print(f"{len(lessons)} lessons, {len(errors)} errors, {len(warnings)} warnings")
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
