#!/usr/bin/env python3
"""Synthesize every clip listed in clips.todo.json into public/ohun/audio/ (skips files that exist).

Voices
  yo-a   facebook/mms-tts-yor  (Meta MMS VITS, trained on native Yoruba recordings; reads tone marks; CC-BY-NC 4.0)
  es-a   Piper es_MX-ald-medium        es-b  Piper es_MX-claude-high
  en     Piper en_US-lessac-medium (narrator)
Needs: pip install torch transformers piper-tts soundfile numpy; ffmpeg on PATH.
Env:   PIPER_DIR = folder holding the Piper .onnx voices (from huggingface.co/rhasspy/piper-voices).
"""
import json, os, re, subprocess, sys, tempfile, unicodedata, wave
import numpy as np, soundfile as sf

ROOT = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(ROOT, "..", "..", "public", "ohun")
PIPER_DIR = os.environ.get("PIPER_DIR", "piper")
PIPER = {"es-a": "es/es_MX/claude/high/es_MX-claude-high.onnx", "es-b": "es/es_ES/davefx/medium/es_ES-davefx-medium.onnx",
         "en": "en/en_US/lessac/medium/en_US-lessac-medium.onnx"}
todo = json.load(open(os.path.join(ROOT, "clips.todo.json"), encoding="utf-8"))
only = sys.argv[1:]
_cache = {}


def piper_wav(voice, text, path):
    from piper import PiperVoice
    if voice not in _cache:
        _cache[voice] = PiperVoice.load(os.path.join(PIPER_DIR, PIPER[voice]))
    with wave.open(path, "wb") as w:
        _cache[voice].synthesize_wav(text, w)


def mms_wav(text, path):
    import torch
    from transformers import VitsModel, AutoTokenizer
    if "mms" not in _cache:
        tok = AutoTokenizer.from_pretrained("facebook/mms-tts-yor")
        model = VitsModel.from_pretrained("facebook/mms-tts-yor").eval()
        model.speaking_rate = 0.9  # a touch slower than default, for learners
        model.noise_scale = 0.5    # steadier pitch, so the tones stay clean
        _cache["mms"] = (tok, model)
    tok, model = _cache["mms"]
    sr = model.config.sampling_rate
    # The model has no punctuation tokens, so split on punctuation and insert real pauses.
    out = []
    for seg, punct in re.findall(r"([^.,;:!?]+)([.,;:!?]*)", unicodedata.normalize("NFC", text)):
        seg = seg.strip()
        if not seg:
            continue
        torch.manual_seed(7)
        with torch.no_grad():
            w = model(**tok(seg, return_tensors="pt")).waveform[0].numpy()
        out += [w, np.zeros(int(sr * (0.16 if punct.startswith(",") else 0.38)), dtype=np.float32)]
    sf.write(path, np.concatenate(out[:-1]), sr)


done = 0
for rel, c in todo.items():
    dst = os.path.join(PUB, rel)
    if os.path.exists(dst) or (only and c["voice"] not in only):
        continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        if c["voice"].startswith("yo"):
            mms_wav(c["text"], tmp.name)
        else:
            piper_wav(c["voice"], c["text"], tmp.name)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name, "-af",
                        "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                        "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                        "loudnorm=I=-18:TP=-2:LRA=11,adelay=40,apad=pad_dur=0.08",
                        "-ac", "1", "-ar", "24000", "-b:a", "40k", dst], check=True)
    done += 1
    if done % 100 == 0:
        print(done, flush=True)
print("synthesized", done)
