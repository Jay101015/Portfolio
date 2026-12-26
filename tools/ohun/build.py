#!/usr/bin/env python3
"""Compile course/*.txt into public/ohun/data/*.json and list every audio clip the app needs.

Usage: python3 tools/ohun/build.py            (from the repo root)
Writes public/ohun/data/{es,yo}.json and tools/ohun/clips.todo.json (input for synth.py).
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "..", "..", "public", "ohun", "data")
LANGS = {
    "es": {"name": "Spanish", "native": "Español", "voices": ["es-a", "es-b"]},
    "yo": {"name": "Yoruba", "native": "Yorùbá", "voices": ["yo-a", "yo-a"]},
}
# Fixed narrator lines (English).
LEADINS = {
    "welcome": "Listen to this conversation.",
    "new": "Here's how to say:",
    "listen": "Listen and repeat.",
    "say": "Say:",
    "how": "How do you say:",
    "remember": "Do you remember how to say:",
    "try": "Now try to say:",
    "again": "Listen to the conversation again.",
    "roleplay": "Now you take part. Say the reply before you hear it.",
    "review": "First, a quick review.",
    "done": "Well done. That's the end of this lesson.",
}
# The same narrator lines in the target language, used from unit 2 on: (text, English shown on screen).
TL = {
    "es": {"voice": "es-a", "lines": {
        "welcome": ("Escucha esta conversación.", "Listen to this conversation."),
        "listen": ("Escucha y repite.", "Listen and repeat."),
        "again": ("Escucha la conversación otra vez.", "Listen to the conversation again."),
        "respond": ("Ahora te toca a ti. Responde.", "Now it's your turn. Answer."),
        "review": ("Primero, un repaso.", "First, a review."),
        "repeat": ("Repite.", "Repeat."),
        "done": ("Muy bien. Aquí termina la lección.", "Very good. The lesson ends here.")}},
    "yo": {"voice": "yo-a", "lines": {
        "welcome": ("Ẹ gbọ́ ìjíròrò yìí.", "Listen to this conversation."),
        "listen": ("Ẹ gbọ́, kí ẹ sì tún un sọ.", "Listen and repeat."),
        "again": ("Ẹ tún gbọ́ ìjíròrò náà.", "Listen to the conversation again."),
        "respond": ("Ó kàn yín. Ẹ dáhùn.", "It's your turn. Answer."),
        "review": ("Ẹ jẹ́ ká rántí ohun tí a ti kọ́.", "Let's recall what we have learned."),
        "repeat": ("Ẹ tún un sọ.", "Say it again."),
        "done": ("Ẹ kú iṣẹ́. Ẹ̀kọ́ yìí ti parí.", "Well done. This lesson is finished.")}},
}
todo = {}  # path -> {voice, text}
# Optional pronunciation check results: clip path -> {engine, score}; score is the share of the clip a
# Yoruba speech recogniser misheard (0 = heard exactly as written). Written by tools/ohun/qa notes in README.
QA_FILE = os.path.join(ROOT, "audio_qa.json")
QA = json.load(open(QA_FILE, encoding="utf-8")) if os.path.exists(QA_FILE) else {}


def clip(voice, text):
    text = text.strip()
    h = hashlib.sha1(f"{voice}|{text}".encode("utf-8")).hexdigest()[:12]
    path = f"audio/{voice}/{h}.mp3"
    todo[path] = {"voice": voice, "text": text}
    return path


def fields(rest):
    parts = [p.strip() for p in rest.split(" | ")]
    main, extra = parts[0], {}
    for p in parts[1:]:
        k, _, v = p.partition(":")
        if k.strip() not in ("cue", "note"):
            sys.exit(f"bad field: {p!r}")
        extra[k.strip()] = v.strip()
    if " = " not in main:
        sys.exit(f"missing ' = ': {rest!r}")
    t, en = main.split(" = ", 1)
    return t.strip(), en.strip(), extra


def build(lang):
    meta = LANGS[lang]
    course = {"lang": lang, "name": meta["name"], "native": meta["native"], "units": [],
              "leadins": {k: clip("en", v) for k, v in LEADINS.items()},
              "tl": {k: {"a": clip(TL[lang]["voice"], t), "t": t, "en": en} for k, (t, en) in TL[lang]["lines"].items()}}
    lesson = None
    n = 0
    for raw in open(os.path.join(ROOT, "course", lang + ".txt"), encoding="utf-8"):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        tag, _, rest = line.partition(" ")
        if tag == "=U":
            title, _, desc = rest.partition(" | ")
            course["units"].append({"title": title, "desc": desc, "lessons": []})
        elif tag == "=L":
            n += 1
            title, _, goal = rest.partition(" | ")
            lesson = {"id": f"{lang}{n}", "n": n, "u": len(course["units"]), "title": title, "goal": goal, "dialogue": [], "items": []}
            course["units"][-1]["lessons"].append(lesson)
        elif tag == "D":
            sp, _, rest2 = rest.partition(": ")
            t, en, _ = fields(rest2)
            voice = meta["voices"][0 if sp == "A" else 1]
            a = clip(voice, t)
            lesson["dialogue"].append({"sp": sp, "t": t, "en": en, "a": a, "h": clip("en", "Say: " + en), **({"unsure": 1} if QA.get(a, {}).get("score", 0) > 0.45 else {})})
        elif tag in ("N", "C"):
            t, en, ex = fields(rest)
            cue = ex.get("cue") or re.sub(r"\s*\([^)]*\)", "", en)
            item = {"id": hashlib.sha1(f"{lang}|{t}".encode()).hexdigest()[:8], "k": tag, "t": t, "en": en,
                    "a": clip(meta["voices"][0], t), "q": clip("en", cue),
                    "direct": bool(re.match(r"(Ask|Tell|Say|Answer)\b", cue))}
            if not item["direct"]:  # one seamless prompt: "How do you say: good morning?"
                item["qh"] = clip("en", "How do you say: " + cue.rstrip(".!") + ("" if cue.endswith("?") else "?"))
            if QA.get(item["a"], {}).get("score", 0) > 0.45:
                item["unsure"] = 1
            if ex.get("note"):
                item["note"] = ex["note"]
            lesson["items"].append(item)
        else:
            sys.exit(f"bad line: {line!r}")
    os.makedirs(OUT, exist_ok=True)
    json.dump(course, open(os.path.join(OUT, lang + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(lang, "units", len(course["units"]), "lessons", n,
          "items", sum(len(l["items"]) for u in course["units"] for l in u["lessons"]))


for lang in LANGS:
    build(lang)
json.dump(todo, open(os.path.join(ROOT, "clips.todo.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
import shutil
shutil.copy(os.path.join(ROOT, "course", "clips.json"), os.path.join(OUT, "clips.json"))
print("clips", len(todo), {v: sum(1 for c in todo.values() if c["voice"] == v) for v in sorted({c["voice"] for c in todo.values()})})
