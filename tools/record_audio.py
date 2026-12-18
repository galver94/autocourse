"""Record the sound of a knowledge set: one bundle per concept, knowledge/<set>/audio/<concept id>.json.

  python tools/record_audio.py <set> [concept id ...] [--again]

Example:  python tools/record_audio.py es-zh

Needs the package edge-tts (pip install edge-tts) and ffmpeg on the PATH.

The voices come from "record" in the set's set.json: voice "a" reads everything, voice "b" reads the
lines of speaker B in dialogues, "rate" is the speed. Every clip is trimmed to 0.08 s of silence before
the voice and 0.14 s after, so a tap sounds at once and a dialogue has no gaps.

A bundle maps the exact text the page plays to a base64 MP3. Texts already in a bundle are kept, so a
run only records what is new; --again records everything anew. Texts no longer used are dropped.
A concept may say how a text is read aloud:  "say": {"-s / -es": "ese, e ese"}.
Without it, a slash, a middle dot and an arrow are read as a pause."""
import asyncio
import base64
import json
import pathlib
import re
import subprocess
import sys
import tempfile

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
TRIM = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.14,areverse")


def texts(concept):
    """Every text the page can play for this concept, in order of appearance."""
    out = []

    def add(text):
        if isinstance(text, str) and text and text not in out:
            out.append(text)

    add(concept["key"][0])
    for section in concept["secs"]:
        for block in section["b"]:
            for item in block.get("items", []):
                if block["t"] == "snd":
                    for example in item[2]:
                        add(example[0])
                else:
                    add(item[0])
            for row in block.get("rows", []):
                for cell in row:
                    add(cell[0])
            if "good" in block:
                add(block["good"][0])
            for line in block.get("lines", []):
                add(("B|" if line[0] == "B" else "") + line[1])
    for q in concept["practice"]:
        add(q.get("say"))
        if q["k"] == "build":
            add(q["to"])
            for tile in q["tiles"] + q.get("extra", []):
                add(tile[0] if isinstance(tile, list) else tile)
        if q["k"] == "pick" and isinstance(q["opts"][0], list):
            add(q["opts"][0][0])  # the right answer, played once the question is answered
        if q["k"] == "tone":
            add(q["zh"])
    return out


def spoken(key, say):
    text = key[2:] if key.startswith("B|") else key
    return say.get(text) or re.sub(r"\s*[/·→]\s*", ", ", text)


async def record(text, voice, rate, work):
    raw, out = work / "raw.mp3", work / "out.mp3"
    for attempt in range(4):
        try:
            await edge_tts.Communicate(text, voice, rate=rate).save(str(raw))
            break
        except Exception as error:  # a network hiccup: try again
            if attempt == 3:
                raise RuntimeError(f"no sound for {text!r}: {error}")
            await asyncio.sleep(1 + attempt)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", TRIM,
                    "-ac", "1", "-ar", "24000", "-b:a", "48k", str(out)], check=True)
    data = out.read_bytes()
    if len(data) < 800:
        raise RuntimeError(f"no sound for {text!r}")
    return base64.b64encode(data).decode()


async def main():
    args = [a for a in sys.argv[1:] if a != "--again"]
    again = "--again" in sys.argv
    set_name, only = args[0], args[1:]
    folder = ROOT / "knowledge" / set_name
    voices = json.loads((folder / "set.json").read_text(encoding="utf-8"))["record"]
    review_keys = [json.loads(p.read_text(encoding="utf-8"))["review"]["key"][0]
                   for p in sorted((ROOT / "courses").glob("*/course.json"))
                   if json.loads(p.read_text(encoding="utf-8"))["knowledge"] == set_name]
    (folder / "audio").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for path in sorted((folder / "concepts").glob("*.json")):
            if only and path.stem not in only:
                continue
            source = path.read_text(encoding="utf-8")
            concept = json.loads(source)
            wanted = texts(concept) + [k for k in review_keys if k not in texts(concept)]
            bundle_path = folder / "audio" / f"{path.stem}.json"
            old = json.loads(bundle_path.read_text(encoding="utf-8")) if bundle_path.exists() and not again else {}
            bundle, new = {}, 0
            for key in wanted:
                if key in old:
                    bundle[key] = old[key]
                    continue
                voice = voices["b"] if key.startswith("B|") else voices["a"]
                bundle[key] = await record(spoken(key, concept.get("say", {})), voice, voices["rate"], pathlib.Path(tmp))
                new += 1
            bundle_path.write_text(json.dumps(bundle, ensure_ascii=False), encoding="utf-8", newline="\n")
            if not concept.get("audio"):
                if source.count('\n"secs": [') != 1:
                    raise SystemExit(f'{path.name}: add "audio": true by hand')
                path.write_text(source.replace('\n"secs": [', '\n"audio": true,\n"secs": [', 1), encoding="utf-8", newline="\n")
            print(f"{path.stem}: {len(bundle)} texts, {new} recorded now, {bundle_path.stat().st_size >> 10} KB")


if __name__ == "__main__":
    asyncio.run(main())
