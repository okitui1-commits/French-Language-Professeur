/* French Language Professeur — progressive enhancement layer */
(() => {
  "use strict";
  const KEY = "flp-draft-v2";
  const style = document.createElement("style");
  style.textContent = `
    :root{--blue:#3456c7;--ink:#18243b;--muted:#62708a;--paper:#f5f7fc;--line:#e1e7f1;--surface:#fff;--accent-soft:#edf1ff;--shadow:0 12px 34px rgba(25,42,78,.07)}
    body{background:var(--paper);color:var(--ink);line-height:1.62}
    header{background:radial-gradient(ellipse at 85% 10%,rgba(102,131,239,.35),transparent 38%),linear-gradient(125deg,#14213d,#263e78);padding-top:clamp(34px,6vw,68px);padding-bottom:clamp(34px,6vw,60px)}
    header>div{max-width:1160px}
    main{max-width:1160px}
    .layout{gap:22px;padding-top:28px}
    aside,.panel,.stat{border-color:var(--line);box-shadow:var(--shadow)}
    aside{position:sticky;top:16px;height:max-content}
    .panel{border-radius:18px;padding:clamp(18px,3vw,28px)}
    .stat{border-radius:14px}
    .stat strong{letter-spacing:-.04em}
    .primary,.secondary,.choices button,aside button,.levels button{transition:transform .16s ease,border-color .16s ease,background .16s ease,box-shadow .16s ease}
    .primary:hover,.secondary:hover{transform:translateY(-1px);box-shadow:0 7px 18px rgba(31,55,115,.12)}
    .choices button:hover{transform:translateX(2px);background:var(--accent-soft)}
    button:disabled{opacity:.65;cursor:not-allowed}
    textarea{min-height:150px;line-height:1.65}
    a{color:inherit}
    .flp-skip{position:absolute;left:12px;top:-60px;z-index:1000;background:white;color:#14213d;padding:10px 14px;border-radius:8px}
    .flp-skip:focus{top:12px}
    .flp-toolbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:16px}
    .flp-toolbar button{border:1px solid rgba(255,255,255,.32);background:rgba(255,255,255,.12);color:white;border-radius:999px;padding:8px 13px;font:inherit;cursor:pointer}
    .flp-note{font-size:.9rem;color:var(--muted);margin:.45rem 0}
    .flp-toast{position:fixed;right:18px;bottom:18px;z-index:9999;background:#172541;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 10px 35px #0003;max-width:min(360px,calc(100vw - 36px))}
    .flp-dark{--ink:#edf1fb;--muted:#b3bfd5;--paper:#101827;--surface:#19263a;--line:#30405b;--accent-soft:#26385d;--shadow:0 12px 34px rgba(0,0,0,.18)}
    .flp-dark aside,.flp-dark .panel,.flp-dark .stat,.flp-dark .lesson,.flp-dark .choices button,.flp-dark .example,.flp-dark aside button,.flp-dark .levels button{background:var(--surface);color:var(--ink);border-color:var(--line)}
    .flp-dark .muted,.flp-dark .stat small,.flp-dark footer{color:var(--muted)}
    .flp-dark .secondary,.flp-dark .levels button.selected,.flp-dark aside button.active{background:#293d68;color:#dce6ff}
    .flp-dark textarea{background:#111d30;color:var(--ink);border-color:var(--line)!important}
    .flp-dark .progress{background:#33415a}
    @media(max-width:720px){aside{position:static}.layout{padding:16px 12px;gap:14px}.stats{gap:7px}.stat{padding:12px 9px}.stat strong{font-size:1.25rem}aside nav{gap:5px}aside button{font-size:.92rem}.flp-toolbar{margin-top:12px}}
    @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
  `;
  document.head.append(style);

  const skip = document.createElement("a");
  skip.className = "flp-skip";
  skip.href = "#main-content";
  skip.textContent = "Aller au contenu principal";
  document.body.prepend(skip);\n  const main = document.querySelector("main");\n  if (main) main.id = "main-content";

  const header = document.querySelector("header>div") || document.querySelector("header");
  if (header) {
    const tools = document.createElement("div");
    tools.className = "flp-toolbar";
    tools.innerHTML = '<button type="button" id="flp-theme" aria-pressed="false">◐ Mode sombre</button><span style="color:#dce4fa;font-size:.9rem">Un petit progrès chaque jour fait une grande différence.</span>';
    header.append(tools);
  }

  const themeButton = document.getElementById("flp-theme");
  const savedTheme = localStorage.getItem("flp-theme");
  if (savedTheme === "dark") document.body.classList.add("flp-dark");
  if (themeButton) {
    themeButton.setAttribute("aria-pressed", String(document.body.classList.contains("flp-dark")));
    themeButton.addEventListener("click", () => {
      const dark = document.body.classList.toggle("flp-dark");
      localStorage.setItem("flp-theme", dark ? "dark" : "light");
      themeButton.setAttribute("aria-pressed", String(dark));
      themeButton.textContent = dark ? "☀ Mode clair" : "◐ Mode sombre";
    });
    themeButton.textContent = document.body.classList.contains("flp-dark") ? "☀ Mode clair" : "◐ Mode sombre";
  }

  const draft = document.getElementById("draft");
  const output = document.getElementById("wordcount");
  if (draft) {
    const oldDraft = localStorage.getItem(KEY);
    if (oldDraft && !draft.value) draft.value = oldDraft;
    let saveTimer;
    draft.addEventListener("input", () => {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => localStorage.setItem(KEY, draft.value), 180);
    });
    const analyze = () => {
      const value = draft.value.trim();
      const words = value ? value.split(/\s+/u) : [];
      const sentences = value ? (value.match(/[.!?]+(?=\s|$)/g) || []).length : 0;
      const paragraphs = value ? value.split(/\n\s*\n/u).filter(x => x.trim()).length : 0;
      const notes = [];
      if (!value) notes.push("Commencez par rédiger quelques phrases.");
      else {
        if (!/^[A-ZÀÂÇÉÈÊËÎÏÔÙÛÜ]/u.test(value)) notes.push("Commencez votre texte par une majuscule.");
        if (!/[.!?][”»’]?$/u.test(value)) notes.push("Ajoutez une ponctuation finale.");
        if (words.length < 40) notes.push("Développez vos idées : visez au moins 40 mots.");
        if (sentences > 0 && words.length / sentences > 28) notes.push("Certaines phrases sont longues : pensez à les alléger.");
        if (/\b(a|est|et|son|sont)\b/iu.test(value)) notes.push("Relisez les homophones : a/à, et/est, son/sont.");
      }
      output.textContent = words.length + " mot(s) · " + sentences + " phrase(s) · " + paragraphs + " paragraphe(s). " + notes.join(" ");
      output.setAttribute("role", "status");
    };
    const countButton = document.getElementById("count");
    if (countButton) {
      // Replace the two legacy handlers (word count + basic checklist) with one consistent analysis.
      countButton.addEventListener("click", event => {
        event.stopImmediatePropagation();
        analyze();
      }, true);
    }
    draft.addEventListener("keydown", event => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") analyze();
    });
    const hint = document.createElement("p");
    hint.className = "flp-note";
    hint.textContent = "Brouillon sauvegardé automatiquement sur cet appareil. Raccourci : Ctrl/⌘ + Entrée pour analyser.";
    draft.insertAdjacentElement("afterend", hint);
  }

  // Make navigation state available to assistive technology.
  document.querySelectorAll("aside nav button[data-view]").forEach(button => {
    button.setAttribute("aria-controls", button.dataset.view);
    button.setAttribute("aria-pressed", String(button.classList.contains("active")));
    button.addEventListener("click", () => {
      document.querySelectorAll("aside nav button[data-view]").forEach(item => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      const target = document.getElementById(button.dataset.view);
      if (target) {
        const heading = target.querySelector("h2");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus({preventScroll:true});
        }
      }
    });
  });

  // Avoid silently losing a learner's work when navigating away.
  window.addEventListener("beforeunload", () => {
    if (draft) localStorage.setItem(KEY, draft.value);
  });
})();
