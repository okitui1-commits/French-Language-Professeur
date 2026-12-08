# French Language Professeur

A browser-based French-learning workspace for independent learners, teachers and IB language students.

**Live site:** https://okitui1-commits.github.io/French-Language-Professeur/

## Learning areas

- **CEFR pathway:** A1–C2 level selection, guided lessons and level-based exercises.
- **A1–C2 level dictionaries:** a dedicated reference with differentiated communicative functions, grammar, vocabulary domains, pronunciation, discourse genres, tasks and mastery criteria for every level. Open `level-dictionaries.html`.
- **Grammar and practice:** explanations, examples, multiple-choice questions and corrective feedback.
- **Vocabulary:** interactive review cards plus a dedicated spaced-repetition deck with A1–C2 starter words, learner-created cards, due queues, recall ratings, and JSON import/export.
- **Writing:** a short writing workshop with word, sentence and paragraph counts, basic revision prompts, and automatic local draft saving.
- **Listening and pronunciation:** browser speech synthesis for French listening and model pronunciation.
- **IB resources:** MYP/PEI phases, French B SL/HL and ab initio resources.
- **Progress:** selected level, activity counts and practice score are stored in the learner's browser.

## Recent experience improvements

The shared enhancement layer adds:
- responsive spacing and clearer visual hierarchy across the learning pages;
- an optional dark theme that remembers the learner's preference;
- a keyboard-accessible skip link and clearer focus/pressed states;
- navigation announcements for assistive technology;
- automatic saving of the writing draft on the current device;
- a unified writing analysis action with practical revision prompts;
- reduced-motion support.

## Run locally

This is a static site. Open `index.html` in a browser or serve the repository root with any static web server. No build step is required.

## Privacy and limitations

Progress, theme preference and writing drafts are saved in the browser's `localStorage`; they are not synced between devices and may be lost if browser data is cleared. Speech playback depends on the browser and installed French voices. The writing prompts are lightweight self-review aids, not a full grammar checker or a teacher's assessment. The project does not require a learner account or a server-side database.

## Project structure

- `index.html` — interactive learning dashboard.
- `curriculum.html` — CEFR, DELF/DALF and curriculum reference.
- `ib.html`, `myp*.html`, `french-b.html`, `ab-initio.html` — IB pathways and course resources.
- `enhancements.js` — shared progressive enhancement layer.
- `vocabulary-review.html` — spaced-repetition vocabulary review tool.
- `level-dictionaries.html` — detailed, differentiated A1–C2 French level reference.
- `LEARNING_PATHS.md` — learning pathway design notes.

## Contributing

Please test changes on a phone-sized viewport and a desktop viewport, verify keyboard navigation, and check that progress and drafts survive a page refresh.
