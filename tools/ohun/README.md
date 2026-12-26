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

- Yorùbá: `facebook/mms-tts-yor` (Meta MMS, CC-BY-NC 4.0, non-commercial). Synthetic, trained on native
  recordings, driven by the tone marks in the script, so the script must be fully tone-marked.
- Spanish: Piper `es_MX-ald-medium` and `es_MX-claude-high`. English narrator: Piper `en_US-lessac-medium`.
