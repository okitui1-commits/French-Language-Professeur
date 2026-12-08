# Improvement notes

## Implemented in this change\n\n7. **Spaced-repetition vocabulary** — standalone A1–C2 review deck, starter vocabulary, learner-created cards, due-date queue, four recall ratings, and JSON backup/import. Scheduling and deck data stay in the current browser.

1. **Consistent interface layer** — shared responsive spacing, improved card hierarchy, clearer hover/focus feedback, and reduced-motion handling.
2. **Accessibility** — skip-to-content link, explicit navigation control relationships, pressed-state announcements, and focus movement to the active section heading.
3. **Learner preferences** — persistent light/dark theme toggle.
4. **Writing workflow** — automatic local draft recovery, a keyboard shortcut (Ctrl/⌘ + Enter), word/sentence/paragraph counts, and targeted self-review prompts.
5. **Reliability and clarity** — one consolidated writing-analysis action replaces two competing legacy click handlers; duplicate home-page description metadata removed.
6. **Coverage** — the shared enhancement layer is loaded by the dashboard, curriculum, IB, MYP phase, French B and ab initio pages.

## Recommended next development phase

- Add automated browser tests for navigation, quizzes, progress persistence and writing tools.
- Review the level progression rules with a French teacher; make mastery thresholds explicit rather than advancing solely because a question set ends.
- Expand the starter vocabulary and add audio examples; consider teacher-curated decks and progress summaries.
- Expand listening activities with transcripts, comprehension questions and varied native-speaker audio.
- Add structured writing rubrics aligned to CEFR and IB criteria, while keeping automated feedback clearly formative.
- Audit all lesson/question banks for level appropriateness, inclusive examples, answer-key accuracy and curriculum alignment.
- Consider account-based synchronisation only if a secure backend and privacy policy are introduced.

## Validation notes

This update is a static-site enhancement. It does not add a server, user accounts, cross-device sync, AI marking or speech-recognition scoring. The site should be manually checked on current desktop and mobile browsers before merging.
