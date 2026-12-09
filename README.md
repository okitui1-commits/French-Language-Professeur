# French Language Professeur

A browser-based French-learning workspace for independent learners, teachers and IB language students.

**Live site:** https://okitui1-commits.github.io/French-Language-Professeur/

## Learning areas

- **CEFR pathway:** A1–C2 level selection, guided lessons and level-based exercises.
- **Grammar and practice:** explanations, examples, multiple-choice questions and corrective feedback.
- **Vocabulary:** interactive review cards plus a dedicated spaced-repetition deck with A1–C2 starter words, learner-created cards, due queues, recall ratings, and JSON import/export.
- **Writing:** a short writing workshop with word, sentence and paragraph counts, basic revision prompts, and automatic local draft saving.
- **Listening and pronunciation:** browser speech synthesis for French listening and model pronunciation.
- **IB resources:** MYP/PEI phases, French B SL/HL and ab initio resources.
- **Progress:** a CEFR and IB progress tracker records practice sessions, six language competencies, IB-focused strands (reception, production, interaction, mediation, analysis, individual oral and written assessment), exercise history and weekly study-time goals, with JSON backup and restore.

## Recent experience improvements

The shared enhancement layer adds:
- responsive spacing and clearer visual hierarchy across the learning pages;
- an optional dark theme that remembers the learner's preference;
- a keyboard-accessible skip link and clearer focus/pressed states;
- navigation announcements for assistive technology;
- automatic saving of the writing draft on the current device;
- a unified writing analysis action with practical revision prompts;
- reduced-motion support.

## Navigation organisée

- `plan-du-site.html` — index thématique des parcours CECRL, des ressources IB et des outils d'apprentissage.
- `level-dictionaries.html` — accès détaillé aux leçons par niveau.

## Contrôle qualité automatisé

À chaque pull request et mise à jour de `main`, GitHub Actions exécute `node scripts/site-audit.mjs`. Le contrôle vérifie les liens et ressources locaux référencés par les pages HTML ainsi que la syntaxe des scripts JavaScript intégrés et des fichiers `.js`. Il ne remplace pas les essais dans un navigateur (affichage mobile, interactions, synthèse vocale et stockage local).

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
- `b1-programme.html` — detailed B1 curriculum blueprint with eight thematic modules, CEFR outcomes, grammar progression, text genres and assessment criteria.
- `LEARNING_PATHS.md` — learning pathway design notes.

## Contributing

Please test changes on a phone-sized viewport and a desktop viewport, verify keyboard navigation, and check that progress and drafts survive a page refresh.

## Atelier d'écoute et de prononciation

La page `atelier-ecoute-prononciation.html` propose des dialogues progressifs du niveau A1 au C2, une écoute par synthèse vocale du navigateur, une transcription masquable, des questions de compréhension, des modèles de répétition et des défis adaptés au niveau. La disponibilité et la qualité des voix françaises dépendent du navigateur et de l'appareil ; il ne s'agit pas d'enregistrements audio de locuteurs natifs.

## Pratique orale intégrée aux 50 leçons

Chaque leçon A1–C2 charge `oral-practice.js`, qui ajoute une activité contextuelle à partir du titre et d'extraits de la leçon. L'apprenant peut écouter le modèle par synthèse vocale française (si disponible dans le navigateur), ralentir la lecture, répéter, relever un défi de production adapté au CECRL et noter son autoévaluation. Les voix dépendent du navigateur et de l'appareil ; aucune piste audio enregistrée n'est fournie.
