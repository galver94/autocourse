"""Record the sound of a knowledge set: one bundle per concept, knowledge/<set>/audio/<concept id>.json.

  python tools/record_audio.py <set> <voice A> <voice B> [concept id ...]

Example:  python tools/record_audio.py es-zh es-ES-AlvaroNeural es-ES-ElviraNeural

Needs the package edge-tts (pip install edge-tts). Voice A reads everything; voice B reads the lines of
speaker B in dialogues. A bundle maps the exact text the page plays to a base64 MP3. Texts already in a
bundle are kept, so a second run only records what is new; texts no longer used are dropped.
A concept may say how a text is read aloud:  "say": {"-s / -es": "ese, e ese"}.
Without it, a slash, a middle dot and an arrow are read as a pause."""
import asyncio
import base64
import json
import pathlib
import re
import sys

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent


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


async def record(text, voice):
    data = b""
    async for chunk in edge_tts.Communicate(text, voice).stream():
        if chunk["type"] == "audio":
            data += chunk["data"]
    if len(data) < 800:
        raise RuntimeError(f"no sound for {text!r}")
    return base64.b64encode(data).decode()


async def main():
    set_name, voice_a, voice_b, only = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
    folder = ROOT / "knowledge" / set_name
    review_keys = [json.loads(p.read_text(encoding="utf-8"))["review"]["key"][0]
                   for p in sorted((ROOT / "courses").glob("*/course.json"))
                   if json.loads(p.read_text(encoding="utf-8"))["knowledge"] == set_name]
    (folder / "audio").mkdir(exist_ok=True)
    for path in sorted((folder / "concepts").glob("*.json")):
        if only and path.stem not in only:
            continue
        source = path.read_text(encoding="utf-8")
        concept = json.loads(source)
        wanted = texts(concept) + [k for k in review_keys if k not in texts(concept)]
        bundle_path = folder / "audio" / f"{path.stem}.json"
        old = json.loads(bundle_path.read_text(encoding="utf-8")) if bundle_path.exists() else {}
        bundle, new = {}, 0
        for start in range(0, len(wanted), 6):
            batch = wanted[start:start + 6]
            todo = [k for k in batch if k not in old]
            made = await asyncio.gather(*(record(spoken(k, concept.get("say", {})), voice_b if k.startswith("B|") else voice_a) for k in todo))
            fresh = dict(zip(todo, made))
            new += len(todo)
            for k in batch:
                bundle[k] = old.get(k) or fresh[k]
        bundle_path.write_text(json.dumps(bundle, ensure_ascii=False), encoding="utf-8", newline="\n")
        if not concept.get("audio"):
            if source.count('\n"secs": [') != 1:
                raise SystemExit(f'{path.name}: add "audio": true by hand')
            path.write_text(source.replace('\n"secs": [', '\n"audio": true,\n"secs": [', 1), encoding="utf-8", newline="\n")
        print(f"{path.stem}: {len(bundle)} texts, {new} recorded now, {bundle_path.stat().st_size >> 10} KB")


if __name__ == "__main__":
    asyncio.run(main())
