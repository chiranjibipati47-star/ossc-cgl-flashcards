# Prepo

Prepo is an Anki-style spaced repetition flashcard app for OSSC CGL mains. It is a web app you add to the iPhone home screen. It works offline, and progress can sync to a private GitHub gist.

## Install on iPhone
1. Open the app's GitHub Pages link in **Safari**.
2. Tap Share, then **Add to Home Screen**.
3. Open it from the home screen. In the app, tap the settings button on Home and connect GitHub sync.

## Where things are
- `index.html`, `css/app.css`, `js/app.js` – the app (home, topic map, flashcard study, progress, sync).
- `decks/` – one JSON file per deck; `decks/index.json` lists them in order.
- `img/` – pictures used on cards.
- `source/` – text card lists that decks are built from.
- `tools/build_deck.py` – builds deck JSON from `source/`.
- `tools/build_sw.py` – regenerates `sw.js` (offline file list). Run it after any change.

## Adding a deck
Subjects (History, Polity, Computer Fundamentals and so on) are listed in `decks/index.json` under `subjects`. A deck's `subject` is one of those ids.
Write `source/<subject>/pNN.txt` (`## Title`, then `Question || Answer` per line), then:
```
python3 tools/build_deck.py source/<subject> <deck-id-prefix> <subject-id> <imgdir>
python3 tools/build_sw.py
```
Cards may also carry optional `exp` (explanation), `mnemonic` and `oneliner` fields, which show under the answer.
Card ids come from line order and your progress is saved per id, so only add new lines at the end of a file.

## Progress and sync
Progress is kept in the browser and, once connected, in a private gist named `ossc-progress.json` in your GitHub account. If the phone is wiped, open the app, paste your token again and everything comes back.
