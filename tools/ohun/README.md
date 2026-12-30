# Ohùn: course source and audio pipeline

The app itself is static and lives in `public/ohun/` (open `public/ohun/index.html` through any web server).

    course/es.txt, course/yo.txt   lesson scripts (edit these)
    course/clips.json              YouTube clips for the Watch tab
    build.py                       scripts -> public/ohun/data/*.json + clips.todo.json
    synth.py                       clips.todo.json -> public/ohun/audio/**.mp3 (only missing files)

## Lesson script format

    =U Unit title | description
    =L Lesson title | goal
    D A: target sentence = English          dialogue line (speakers A and B)
    N target = English | cue: ... | note: ...   new item, taught then recalled at growing intervals
    C target = English | cue: ...               combination practice built from known words

`cue:` is what the English narrator says instead of the English text; a cue starting with
Ask/Tell/Say/Answer is spoken with no lead-in. `note:` is shown on screen only.

## Rebuilding after an edit

    python3 tools/ohun/build.py
    PIPER_DIR=/path/to/piper-voices python3 tools/ohun/synth.py

## Voices and licences

- Yorùbá: most clips are `naijaml/f5-tts-yoruba` (F5-TTS, CC-BY-NC, non-commercial), voice-cloned from that
  repo's `male_1_greeting.wav` sample; the rest are `facebook/mms-tts-yor` (Meta MMS, CC-BY-NC 4.0). Both are
  synthetic and driven by the tone marks, so the script must be fully tone-marked. Each clip was transcribed
  back with `facebook/mms-1b-all`; `audio_qa.json` records the engine and error score per clip, and `build.py`
  marks phrases scoring above 0.45 as `unsure` (the app shows a warning on them). The F5 pass was run from a
  scratch script and is not part of `synth.py`.
- Spanish: Piper `es_MX-claude-high` (narrator, phrases, speaker A) and `es_ES-davefx-medium` (speaker B). `es_MX-ald-medium` was dropped: its clips transcribed back with about five times the error of `claude-high`. English narrator: Piper `en_US-lessac-medium`.
