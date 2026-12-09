(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const KEY = "flp-interactive-v1";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {attempts:0,correct:0,activities:{},history:[]}; } catch { return {attempts:0,scored:0,correct:0,activities:{},history:[]}; } };
let progress = read(); if(typeof progress.scored!=="number") progress.scored=progress.attempts||0; let current = null, answered = false, cardIndex = 0, cardShown = false, recognition = null;
const bank = [
{f:"CECRL",l:"A1",s:"Grammaire",q:"Choisis l'article correct : ___ école est grande.",o:["Le","La","L'","Les"],a:2,e:"École commence par une voyelle : on utilise l'article élidé « l' »."},
{f:"CECRL",l:"A1",s:"Vocabulaire",q:"Que signifie « J'ai soif » ?",o:["I am hungry","I am thirsty","I am tired","I am cold"],a:1,e:"« Avoir soif » signifie ressentir le besoin de boire."},
{f:"CECRL",l:"A1",s:"Grammaire",q:"Complète : Nous ___ français.",o:["parle","parles","parlons","parlez"],a:2,e:"Avec « nous », le verbe parler se conjugue « nous parlons »."},
{f:"CECRL",l:"A2",s:"Grammaire",q:"Hier, elle ___ au marché.",o:["va","est allée","ira","allait aller"],a:1,e:"Le verbe aller se conjugue avec être au passé composé : elle est allée."},
{f:"CECRL",l:"A2",s:"Vocabulaire",q:"Quel connecteur exprime une conséquence ?",o:["Parce que","Cependant","Donc","Même si"],a:2,e:"« Donc » introduit une conséquence."},
{f:"CECRL",l:"A2",s:"Grammaire",q:"Choisis la phrase correcte.",o:["Je me suis levé à sept heures.","Je suis me levé à sept heures.","Je m'ai levé à sept heures.","Je me levée à sept heures."],a:0,e:"Au passé composé, un verbe pronominal se construit avec être : je me suis levé."},
{f:"CECRL",l:"B1",s:"Grammaire",q:"Si j'avais plus de temps, je ___ davantage.",o:["voyage","voyagerai","voyagerais","ai voyagé"],a:2,e:"La structure si + imparfait appelle généralement le conditionnel présent."},
{f:"CECRL",l:"B1",s:"Connecteurs",q:"« Bien que » est généralement suivi du…",o:["subjonctif","futur simple","participe passé seul","conditionnel passé"],a:0,e:"« Bien que » introduit une concession et se construit avec le subjonctif."},
{f:"CECRL",l:"B1",s:"Grammaire",q:"La collègue ___ je travaille est très compétente.",o:["que","dont","avec qui","où"],a:2,e:"On dit « travailler avec quelqu'un » : le pronom relatif est « avec qui »."},
{f:"CECRL",l:"B2",s:"Argumentation",q:"Quelle formulation introduit une concession ?",o:["En premier lieu","Certes…, toutefois…","Par conséquent","Autrement dit"],a:1,e:"« Certes…, toutefois… » reconnaît un argument avant de nuancer ou d'opposer une limite."},
{f:"CECRL",l:"B2",s:"Grammaire",q:"Il est essentiel que chacun ___ ses responsabilités.",o:["prend","prendra","prenne","a pris"],a:2,e:"L'expression impersonnelle « il est essentiel que » appelle le subjonctif."},
{f:"CECRL",l:"B2",s:"Vocabulaire",q:"« Étayer une thèse » signifie…",o:["la supprimer","la soutenir par des éléments","la traduire","la rendre plus vague"],a:1,e:"Étayer consiste à soutenir une affirmation par des raisons, des exemples ou des preuves."},
{f:"CECRL",l:"C1",s:"Analyse du discours",q:"Dans « Il a enfin reconnu son erreur », quel élément présuppose une attente antérieure ?",o:["son","erreur","enfin","reconnu"],a:2,e:"« Enfin » suggère qu'une reconnaissance était attendue ou tardive."},
{f:"CECRL",l:"C1",s:"Modalisation",q:"Quelle formule atténue le degré de certitude ?",o:["Il est indéniable que","Il semblerait que","Il est certain que","Sans aucun doute"],a:1,e:"« Il semblerait que » présente une hypothèse avec prudence."},
{f:"CECRL",l:"C1",s:"Registre",q:"Quel choix convient le mieux à une synthèse académique nuancée ?",o:["C'est n'importe quoi","Les résultats tendent à indiquer que","Tout le monde sait que","C'est forcément vrai"],a:1,e:"La formulation distingue les résultats observés d'une certitude absolue."},
{f:"CECRL",l:"C2",s:"Précision lexicale",q:"Quel adjectif signifie « qui peut être défendu par des arguments solides » ?",o:["Plausible","Banal","Lacunaire","Accessoire"],a:0,e:"« Plausible » désigne ce qui paraît raisonnable ou recevable au regard des éléments disponibles."},
{f:"CECRL",l:"C2",s:"Rhétorique",q:"Une litote consiste à…",o:["exagérer volontairement","dire moins pour suggérer davantage","répéter un son","opposer deux idées"],a:1,e:"La litote atténue l'expression pour renforcer l'idée suggérée : « ce n'est pas mauvais »."},
{f:"CECRL",l:"C2",s:"Médiation",q:"Une bonne médiation experte doit avant tout…",o:["simplifier jusqu'à supprimer les nuances","préserver le sens tout en adaptant l'explication au public","reprendre mot à mot le texte source","éviter toute précision"],a:1,e:"La médiation adapte le niveau d'explication sans déformer les informations ni effacer les limites."},
{f:"IB MYP",l:"PEI · Phase 1",s:"Interaction",q:"Dans un échange très simple, quelle réponse convient à « Comment tu t'appelles ? »",o:["Je m'appelle Lina.","J'ai quinze ans hier.","Je suis allé demain.","Parce que oui."],a:0,e:"La question demande le prénom : « Je m'appelle… » est la réponse adaptée."},
{f:"IB MYP",l:"PEI · Phase 2",s:"Production",q:"Quel connecteur relie deux actions dans l'ordre ?",o:["Ensuite","Pourtant","Bien que","Néanmoins"],a:0,e:"« Ensuite » marque la succession chronologique."},
{f:"IB MYP",l:"PEI · Phase 3",s:"Réception",q:"Pour comprendre l'idée principale d'un document, il faut d'abord…",o:["traduire chaque mot","repérer le sujet, l'intention et les informations clés","ignorer le titre","lire uniquement la dernière phrase"],a:1,e:"La compréhension globale s'appuie sur le contexte, le sujet, l'intention et les indices essentiels."},
{f:"IB DP",l:"French B SL",s:"Production écrite",q:"Quel élément doit guider le choix du type de texte dans une tâche IB ?",o:["Uniquement la longueur","Le destinataire, le contexte et l'objectif","Le nombre de paragraphes seulement","Le temps verbal préféré"],a:1,e:"Le type de texte doit correspondre au destinataire, au contexte et à l'objectif de communication."},
{f:"IB DP",l:"French B HL",s:"Analyse",q:"Dans l'analyse d'un document, une interprétation solide doit…",o:["s'appuyer sur des indices précis","ignorer le contexte","affirmer sans preuve","résumer sans analyser"],a:0,e:"Une analyse défend une lecture en s'appuyant sur des choix de langue, de structure et de contexte."},
{f:"IB DP",l:"French ab initio SL",s:"Vocabulaire",q:"Quelle expression sert à demander poliment un renseignement ?",o:["Où est la gare, s'il vous plaît ?","Donne gare maintenant.","Gare être où hier ?","Je gare demain."],a:0,e:"« Où est… s'il vous plaît ? » est une question simple et polie."}
];
const cards = [
["A1","bonjour","hello / good morning","Bonjour, comment allez-vous ?"],["A1","une bibliothèque","a library","La bibliothèque est près de l'école."],["A2","avoir besoin de","to need","J'ai besoin d'un renseignement."],["A2","la veille","the day before","La veille, nous avions préparé nos affaires."],["B1","se rendre compte de","to realise","Je me suis rendu compte de mon erreur."],["B1","à condition que","provided that","Nous réussirons à condition que chacun participe."],["B2","remettre en question","to challenge / question","Cette étude remet en question une idée reçue."],["B2","nuancer","to qualify / add nuance","Il convient de nuancer cette affirmation."],["C1","un présupposé","a presupposition","Le présupposé mérite d'être explicité."],["C1","étayer une hypothèse","to substantiate a hypothesis","Les données permettent d'étayer cette hypothèse."],["C2","une équivalence fonctionnelle","a functional equivalence","La traduction recherche une équivalence fonctionnelle."],["C2","la polysémie","polysemy","La polysémie dépend souvent du contexte."],["IB MYP","prendre la parole","to speak / take the floor","Je prends la parole pour présenter mon idée."],["IB DP","le destinataire","the intended recipient","Le destinataire détermine le registre du texte."]
];
const prompts = {
"A1":"Présente-toi : indique ton prénom, ton âge, ton lieu de résidence et deux goûts.",
"A2":"Raconte une journée récente en utilisant le passé composé et trois marqueurs chronologiques.",
"B1":"Raconte un imprévu et explique comment tu as réagi. Utilise des connecteurs de cause et de conséquence.",
"B2":"Défends une position sur l'apprentissage numérique, puis présente une objection et une concession.",
"C1":"Analyse une affirmation publique en distinguant présupposés, faits, interprétations et marques de modalisation.",
"C2":"Explique une question complexe à deux publics différents en préservant les nuances et les limites.",
"PEI · Phase 1":"Présente-toi et décris une personne ou un objet de ton environnement.",
"PEI · Phase 2":"Décris une routine et raconte une activité récente avec des connecteurs simples.",
"PEI · Phase 3":"Compare deux expériences et justifie ton choix avec des exemples.",
"French B SL":"Rédige un texte adapté à un destinataire précis pour présenter un enjeu lié à l'un des thèmes du cours.",
"French B HL":"Analyse les perspectives d'un document et développe une réponse nuancée en tenant compte du contexte culturel.",
"French ab initio SL":"Écris un message simple pour organiser une sortie : lieu, date, heure et invitation."
};
const dictations = {
"A1":"Bonjour, je m'appelle Nadia et j'habite à Lyon.",
"A2":"Hier, nous sommes allés au marché avant de préparer le dîner.",
"B1":"Bien que le trajet ait été long, nous sommes arrivés à temps.",
"B2":"Cette mesure pourrait être efficace, à condition que son application soit équitable.",
"C1":"Il semblerait que cette interprétation repose sur un présupposé contestable.",
"C2":"La reformulation doit préserver les nuances sans reproduire mécaniquement la structure initiale.",
"PEI · Phase 1":"Bonjour, je m'appelle Adam et j'aime le français.",
"PEI · Phase 2":"Après les cours, je retrouve mes amis et nous faisons du sport.",
"PEI · Phase 3":"Même si le projet était difficile, notre équipe a trouvé une solution.",
"French B SL":"La diversité culturelle enrichit les échanges et transforme notre manière de voir le monde.",
"French B HL":"L'auteur construit son argumentation en opposant une perspective individuelle à des enjeux collectifs.",
"French ab initio SL":"Samedi, je voudrais visiter le musée avec mes amis."
};
function framework(){return $("framework").value}
function pathway(){return $("pathway").value}
function level(){return framework()==="CECRL"?$("level").value:pathway()}
function items(){return bank.filter(x=>x.f===framework() && (framework()==="CECRL"?x.l===level():x.l===pathway()))}
function record(kind,correct=null){progress.attempts++;if(correct!==null){progress.scored++;if(correct)progress.correct++;}progress.activities[kind]=(progress.activities[kind]||0)+1;progress.history.unshift({kind,date:new Date().toISOString(),correct});progress.history=progress.history.slice(0,40);localStorage.setItem(KEY,JSON.stringify(progress));renderProgress()}
function renderProgress(){ $("attempts").textContent=progress.attempts;$("accuracy").textContent=progress.scored?Math.round(progress.correct/progress.scored*100)+"%":"—";$("completed").textContent=Object.values(progress.activities).reduce((a,b)=>a+b,0);$("history").innerHTML=progress.history.length?progress.history.slice(0,6).map(x=>"<li>"+new Date(x.date).toLocaleDateString("fr-FR")+" · "+x.kind+(x.correct===null?"":x.correct?" · réussi":" · à retravailler")+"</li>").join(""):"<li>Aucune activité enregistrée pour le moment.</li>"}
function speak(text,rate=0.88){if(!("speechSynthesis" in window)){alert("La synthèse vocale n'est pas disponible dans ce navigateur.");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="fr-FR";u.rate=rate;const voices=speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase().startsWith("fr"));if(voice)u.voice=voice;speechSynthesis.speak(u)}
function chooseActivity(){const mode=$("activity").value;document.querySelectorAll("[data-mode]").forEach(el=>el.hidden=el.dataset.mode!==mode);if(mode==="quiz")newQuestion();if(mode==="cards")renderCard();if(mode==="dictation")$("dictationText").value="";if(mode==="writing"){ $("prompt").textContent=prompts[level()]||prompts.A1;loadDraft() }if(mode==="oral")$("oralPrompt").textContent=prompts[level()]||prompts.A1}
function newQuestion(){const list=items();if(!list.length){$("question").textContent="Aucune question disponible pour ce parcours.";return}current=list[Math.floor(Math.random()*list.length)];answered=false;$("question").textContent=current.q;$("category").textContent=current.s+" · "+current.l;$("options").innerHTML="";current.o.forEach((option,i)=>{const b=document.createElement("button");b.type="button";b.className="option";b.textContent=option;b.addEventListener("click",()=>answer(i,b));$("options").append(b)});$("quizFeedback").textContent="Choisis une réponse pour recevoir une explication.";$("nextQuestion").hidden=true}
function answer(i,button){if(answered)return;answered=true;const ok=i===current.a;document.querySelectorAll(".option").forEach((b,n)=>{b.disabled=true;if(n===current.a)b.classList.add("correct");if(n===i&&!ok)b.classList.add("incorrect")});$("quizFeedback").textContent=(ok?"Bonne réponse ! ":"Pas tout à fait. ")+current.e;$("quizFeedback").className=ok?"feedback good":"feedback bad";record("Quiz",ok);$("nextQuestion").hidden=false}
function renderCard(){const pool=cards.filter(c=>framework()==="CECRL"?c[0]===level():c[0]===framework());if(!pool.length){$("cardFront").textContent="Aucune carte pour ce parcours";return}cardIndex=(cardIndex+pool.length)%pool.length;const c=pool[cardIndex];$("cardLevel").textContent=c[0];$("cardFront").textContent=c[1];$("cardBack").textContent=c[2]+" · "+c[3];$("cardBack").hidden=!cardShown;$("flipCard").textContent=cardShown?"Masquer la réponse":"Voir la réponse"}
function normalize(s){return s.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"'").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
function loadDraft(){const k="flp-writing-"+framework()+"-"+level();$("writing").value=localStorage.getItem(k)||"";countWords()}
function countWords(){const n=$("writing").value.trim().split(/\s+/).filter(Boolean).length;$("wordCount").textContent=n+" mot(s)";localStorage.setItem("flp-writing-"+framework()+"-"+level(),$("writing").value)}
function updatePathway(){const isC=framework()==="CECRL";$("levelWrap").hidden=!isC;$("pathwayWrap").hidden=isC;const opts=framework()==="IB MYP"?["PEI · Phase 1","PEI · Phase 2","PEI · Phase 3"]:framework()==="IB DP"?["French B SL","French B HL","French ab initio SL"]:[];$("pathway").innerHTML=opts.map(x=>'<option value="'+x+'">'+x+"</option>").join("");chooseActivity()}
$("framework").addEventListener("change",updatePathway);$("level").addEventListener("change",chooseActivity);$("pathway").addEventListener("change",chooseActivity);$("activity").addEventListener("change",chooseActivity);
$("nextQuestion").addEventListener("click",newQuestion);
$("flipCard").addEventListener("click",()=>{cardShown=!cardShown;renderCard()});$("nextCard").addEventListener("click",()=>{cardIndex++;cardShown=false;renderCard();record("Vocabulaire",null)});
$("playDictation").addEventListener("click",()=>speak(dictations[level()]||dictations.A1,.78));
$("checkDictation").addEventListener("click",()=>{const expected=dictations[level()]||dictations.A1;const got=$("dictationText").value;const ok=normalize(got)===normalize(expected);$("dictationFeedback").textContent=ok?"Excellent : transcription exacte !":"Compare ta transcription avec la phrase, puis réessaie. Phrase attendue : "+expected;$("dictationFeedback").className=ok?"feedback good":"feedback bad";record("Dictée",ok)});
$("playOral").addEventListener("click",()=>speak(prompts[level()]||prompts.A1));
$("startSpeech").addEventListener("click",()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("speechFeedback").textContent="La reconnaissance vocale n'est pas prise en charge ici. Tu peux tout de même t'entraîner à voix haute.";return}if(recognition){recognition.stop();recognition=null;return}recognition=new SR();recognition.lang="fr-FR";recognition.interimResults=false;recognition.onresult=e=>{$("speechFeedback").textContent="Transcription reconnue : "+e.results[0][0].transcript;record("Expression orale",null)};recognition.onerror=e=>{$("speechFeedback").textContent="Reconnaissance indisponible : "+e.error};recognition.onend=()=>{recognition=null};$("speechFeedback").textContent="Parle maintenant en français…";recognition.start()});
$("writing").addEventListener("input",countWords);$("saveWriting").addEventListener("click",()=>{countWords();$("writingFeedback").textContent="Brouillon sauvegardé sur cet appareil.";record("Production écrite",null)});
$("finishWriting").addEventListener("click",()=>{const checks=[...document.querySelectorAll(".writingCheck")];const n=$("writing").value.trim().split(/\s+/).filter(Boolean).length;const ok=n>=35&&checks.every(x=>x.checked);$("writingFeedback").textContent=ok?"Autoévaluation validée. Relis encore la grammaire et la cohérence.":"Pour valider, écris au moins 35 mots et coche chaque critère après vérification.";record("Autoévaluation écrite",ok)});
$("resetProgress").addEventListener("click",()=>{if(!confirm("Effacer les statistiques de cet atelier sur cet appareil ?"))return;progress={attempts:0,scored:0,correct:0,activities:{},history:[]};localStorage.setItem(KEY,JSON.stringify(progress));renderProgress()});
$("exportProgress").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(progress,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="mon-progres-francais.json";a.click();URL.revokeObjectURL(url)});
renderProgress();updatePathway();chooseActivity();
})();