import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const htmlFiles = fs.readdirSync(root).filter((name) => name.endsWith(".html"));
const errors = [];
let checkedLinks = 0;
let checkedScripts = 0;

function localTarget(raw, fromFile) {
  const value = raw.trim();
  if (!value || value.startsWith("#") || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value)) return null;
  let pathname;
  try { pathname = decodeURIComponent(value.split(/[?#]/, 1)[0]); }
  catch { errors.push(`${fromFile}: URL locale mal encodée : ${value}`); return null; }
  if (!pathname) return null;
  if (pathname.startsWith("/French-Language-Professeur/")) pathname = pathname.slice("/French-Language-Professeur/".length);
  else pathname = pathname.replace(/^\/+/, "");
  const target = path.resolve(root, path.dirname(fromFile), pathname);
  if (!target.startsWith(root + path.sep) && target !== root) {
    errors.push(`${fromFile}: chemin local hors du site : ${value}`);
    return null;
  }
  return target;
}

for (const file of htmlFiles) {
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const match of source.matchAll(/\b(?:href|src|poster)\s*=\s*["']([^"']+)["']/gi)) {
    const target = localTarget(match[1], file);
    if (!target) continue;
    checkedLinks++;
    const actual = fs.existsSync(target) ? target : fs.existsSync(target + ".html") ? target + ".html" : path.join(target, "index.html");
    if (!fs.existsSync(actual)) errors.push(`${file}: ressource introuvable : ${match[1]}`);
  }
  for (const match of source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    const attrs = match[1], code = match[2];
    if (!code.trim() || /\btype\s*=\s*["'](?:application\/json|application\/ld\+json|importmap)["']/i.test(attrs)) continue;
    checkedScripts++;
    try { new vm.Script(code, { filename: file + " (script intégré)" }); }
    catch (error) { errors.push(`${file}: JavaScript intégré invalide : ${error.message}`); }
  }
}

for (const file of fs.readdirSync(root).filter((name) => name.endsWith(".js"))) {
  checkedScripts++;
  try { new vm.Script(fs.readFileSync(path.join(root, file), "utf8"), { filename: file }); }
  catch (error) { errors.push(`${file}: JavaScript invalide : ${error.message}`); }
}

console.log(`Audit du site : ${htmlFiles.length} pages HTML, ${checkedLinks} liens/ressources locaux et ${checkedScripts} scripts vérifiés.`);
if (errors.length) {
  console.error(`\n${errors.length} problème(s) détecté(s) :`);
  for (const error of errors) console.error("- " + error);
  process.exitCode = 1;
} else {
  console.log("Aucun lien local manquant ni erreur de syntaxe JavaScript détectée.");
}
