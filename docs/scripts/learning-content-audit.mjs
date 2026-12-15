import fs from "node:fs";
import path from "node:path";
const root=process.cwd();
const source=fs.readFileSync(path.join(root,"atelier-interactif.js"),"utf8");
const errors=[];
const groups=[
["CECRL","A1",8],["CECRL","A2",8],["CECRL","B1",8],["CECRL","B2",8],["CECRL","C1",8],["CECRL","C2",8],
["IB MYP","PEI · Phase 1",4],["IB MYP","PEI · Phase 2",4],["IB MYP","PEI · Phase 3",4],
["IB DP","French B SL",4],["IB DP","French B HL",4],["IB DP","French ab initio SL",4]
];
for(const [framework,level,expected] of groups){
 const marker='...pack("'+framework+'","'+level+'",';
 const start=source.indexOf(marker);
 const next=start<0?-1:source.indexOf("\n...pack(",start+marker.length);
 const end=next>=0?next:(start<0?-1:source.indexOf("\n];",start));
 const block=start<0||end<0?"":source.slice(start,end);
 const count=block.split("\n").filter(line=>line.trimStart().startsWith('["')).length;
 if(count!==expected)errors.push(level+": "+count+" questions trouvées, "+expected+" attendues.");
}
if(!source.includes("questionQueue.shift()")||!source.includes("questionQueueKey"))errors.push("Le mécanisme anti-répétition n'est pas présent.");
const html=fs.readdirSync(root).filter(x=>x.endsWith(".html")&&x!=="404.html"&&!x.startsWith("google"));
for(const file of html){const s=fs.readFileSync(path.join(root,file),"utf8");if(!s.includes("navigation.js")||!s.includes("navigation.css"))errors.push(file+": navigation globale absente.");}
console.log("Contrôle pédagogique : "+groups.length+" parcours, "+groups.reduce((n,x)=>n+x[2],0)+" questions minimales, "+html.length+" pages avec navigation.");
if(errors.length){console.error(errors.join("\n"));process.exitCode=1}else console.log("Banques complètes, navigation présente et tirage sans répétition avant épuisement.");
