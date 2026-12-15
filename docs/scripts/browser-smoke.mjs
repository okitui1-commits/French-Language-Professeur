import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const server=spawn("python3",["-m","http.server","4173","--bind","127.0.0.1"],{stdio:"ignore"});
const failures=[],results=[];let browser;
try{
 await delay(1200);browser=await chromium.launch({headless:true});
 const files=["index.html","atelier-interactif.html","atelier-ecoute-prononciation.html","suivi-progression.html","a1-programme.html","a1-unite-2-se-presenter.html","ib.html","c2-programme.html","c2-unite-3-traduction-reformulation-equivalence.html","laboratoire-communication.html","vocabulary-review.html"];
 for(const width of [390,768,1366]){
  const page=await browser.newPage({viewport:{width,height:844}});
  page.on("pageerror",e=>failures.push("JS "+width+"px: "+(e.stack||e.message)));
  for(const file of files){
   const response=await page.goto("http://127.0.0.1:4173/"+file,{waitUntil:"networkidle"});
   if(!response?.ok())failures.push(file+": HTTP "+response?.status());
   const state=await page.evaluate(()=>({title:document.title,viewport:!!document.querySelector('meta[name="viewport"]'),overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+2,nav:!!document.querySelector(".site-nav")}));
   if(!state.title||!state.viewport||!state.nav)failures.push(file+": titre, viewport ou navigation absent à "+width+"px");
   if(state.overflow)failures.push(file+": débordement horizontal à "+width+"px");
   results.push({file,width,...state});
  }
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.goto("http://127.0.0.1:4173/atelier-interactif.html",{waitUntil:"networkidle"});
 const seen=new Set();
 for(let i=0;i<8;i++){
  seen.add((await page.locator("#question").innerText()).trim());
  await page.locator("#options button").first().click();
  if(i<7)await page.locator("#nextQuestion").click();
 }
 if(seen.size!==8)failures.push("Quiz A1 : répétition détectée avant la fin des 8 questions : "+JSON.stringify([...seen]));
 await page.locator("#activity").selectOption("cards");
 await page.locator("#flipCard").click();
 if(await page.locator("#cardBack").isHidden())failures.push("Atelier : révélation carte mémoire impossible.");
 await page.close();
}catch(e){failures.push(e.stack||String(e));}
finally{if(browser)await browser.close();server.kill("SIGTERM");}
console.log(JSON.stringify({checkedPages:results.length,uniqueQuestionsInA1:8,failures,results},null,2));
if(failures.length)process.exitCode=1;
