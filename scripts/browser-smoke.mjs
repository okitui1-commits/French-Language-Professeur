import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const server = spawn("python3", ["-m", "http.server", "4173", "--bind", "127.0.0.1"], { stdio: "ignore" });
const failures = [];
const results = [];
let browser;
try {
  await delay(1200);
  browser = await chromium.launch({ headless: true });
  const pages = [
    "index.html", "atelier-interactif.html", "atelier-ecoute-prononciation.html",
    "suivi-progression.html", "a1-programme.html", "a1-unite-2-se-presenter.html",
    "ib.html", "c2-programme.html", "c2-unite-3-traduction-reformulation-equivalence.html"
  ];
  for (const width of [390, 768, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    page.on("pageerror", error => failures.push(`JS ${width}px: ${error.stack || error.message}`));
    for (const file of pages) {
      const response = await page.goto(`http://127.0.0.1:4173/${file}`, { waitUntil: "networkidle" });
      if (!response?.ok()) failures.push(`${file}: HTTP ${response?.status()}`);
      const state = await page.evaluate(() => ({
        title: document.title,
        viewport: !!document.querySelector('meta[name="viewport"]'),
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
        bodyVisible: !!document.body && getComputedStyle(document.body).display !== "none"
      }));
      if (!state.title || !state.viewport || !state.bodyVisible) failures.push(`${file}: contenu ou viewport manquant à ${width}px`);
      if (state.horizontalOverflow) failures.push(`${file}: débordement horizontal à ${width}px`);
      results.push({ file, width, ...state });
    }
    await page.close();
  }

  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto("http://127.0.0.1:4173/atelier-interactif.html", { waitUntil: "networkidle" });
  await page.locator("#options button").first().click();
  const feedback = await page.locator("#quizFeedback").innerText();
  if (!feedback.trim()) failures.push("Atelier : aucune correction après réponse au quiz.");
  await page.locator("#nextQuestion").click();
  if (!(await page.locator("#question").innerText()).trim()) failures.push("Atelier : question suivante absente.");
  await page.locator("#activity").selectOption("cards");
  if (await page.locator('[data-mode="cards"]').isHidden()) failures.push("Atelier : panneau des cartes non affiché.");
  await page.locator("#flipCard").click();
  if (await page.locator("#cardBack").isHidden()) failures.push("Atelier : révélation de la carte mémoire impossible.");
  await page.close();

  const tracker = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await tracker.goto("http://127.0.0.1:4173/suivi-progression.html", { waitUntil: "networkidle" });
  await tracker.locator("#activity").fill("Test automatisé");
  await tracker.locator("#minutes").fill("15");
  await tracker.locator("#score").fill("90");
  await tracker.locator("#form button[type=submit]").click();
  const total = await tracker.locator("#total").innerText();
  if (total !== "1") failures.push("Suivi : séance non enregistrée ou compteur incorrect.");
  const stored = await tracker.evaluate(() => JSON.parse(localStorage.getItem("flp-progress-v1") || "{}"));
  if (stored.sessions?.length !== 1) failures.push("Suivi : séance non persistée dans le stockage local.");
  await tracker.close();
} catch (error) {
  failures.push(error.stack || String(error));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
console.log(JSON.stringify({ checkedPages: results.length, failures, results }, null, 2));
if (failures.length) process.exitCode = 1;
