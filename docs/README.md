# Site publié depuis `docs/`

Cette version est organisée pour GitHub Pages avec le dossier `docs/` comme racine de publication.

## Configuration GitHub Pages
Dans **Settings → Pages → Build and deployment**, sélectionner **Deploy from a branch**, puis la branche `main` et le dossier `/docs`. La publication ne sera effective qu'après fusion de la reconstruction et sélection de cette source dans les paramètres Pages.

## Structure
- `index.html` : accueil et navigation vers les parcours.
- `a1…c2` : programmes et leçons du CECRL.
- `ib.html`, `myp*.html`, `french-b.html`, `ab-initio.html` : parcours IB.
- `atelier-interactif.html` : quiz, vocabulaire, dictées et production.
- `laboratoire-communication.html` : missions de communication.
- `atelier-ecoute-prononciation.html` : écoute et prononciation.
- `suivi-progression.html` : suivi local des apprentissages.
- `navigation.js` et `navigation.css` : navigation cohérente sur toutes les pages.

## Vérifications
Depuis ce dossier : `node scripts/site-audit.mjs` puis `node scripts/learning-content-audit.mjs`. Le workflow GitHub Actions lance aussi les tests navigateur avec Playwright.

Les progrès et brouillons restent stockés dans le navigateur. Les fonctions vocales dépendent de l'appareil et du navigateur.
