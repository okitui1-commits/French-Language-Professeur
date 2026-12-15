(() => {
"use strict";
const $ = (id) => document.getElementById(id);
const KEY = "flp-interactive-v1";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {attempts:0,correct:0,activities:{},history:[]}; } catch { return {attempts:0,scored:0,correct:0,activities:{},history:[]}; } };
let progress = read(); if(typeof progress.scored!=="number") progress.scored=progress.attempts||0; let current = null, answered = false, cardIndex = 0, cardShown = false, recognition = null, questionQueue = [], questionQueueKey = "";
const pack=(f,l,s,rows)=>rows.map(([q,a,b,c,d,n,e])=>({f,l,s,q,o:[a,b,c,d],a:n,e}));
const bank=[
...pack("CECRL","A1","Grammaire",[
["Complète : ___ amie arrive ce soir.","Le","La","L'","Les",2,"Devant une voyelle, le féminin « la » devient « l' »."],
["Choisis : Nous ___ à Nairobi.","habite","habites","habitons","habitent",2,"Avec « nous », habiter prend la terminaison -ons."],
["Quelle question demande le prénom ?","Quel âge as-tu ?","Comment tu t'appelles ?","Où habites-tu ?","Quelle heure est-il ?",1,"« Comment tu t'appelles ? » demande le nom."],
["Complète : Tu ___ étudiant ?","est","es","suis","êtes",1,"Le verbe être avec « tu » est « es »."],
["Quel est le pluriel de « un journal » ?","des journals","des journales","des journaux","des journal",2,"Le pluriel de journal est journaux."],
["Choisis la préposition : J'habite ___ Kenya.","au","à la","aux","en le",0,"On dit « au Kenya » pour un pays masculin."],
["Complète : Je n'___ pas de voiture.","est","ai","as","avons",1,"La négation encadre le verbe : je n'ai pas."],
["Quelle formule est la plus polie ?","Donne-moi de l'eau.","Je veux eau.","De l'eau !","Je voudrais un verre d'eau, s'il vous plaît.",3,"« Je voudrais… s'il vous plaît » est une demande polie."]
]),
...pack("CECRL","A2","Grammaire et communication",[
["Hier, nous ___ un film français.","regardons","avons regardé","regarderons","regardions demain",1,"Le passé composé exprime ici une action terminée hier."],
["Quand j'étais petit, je ___ souvent chez ma grand-mère.","vais","suis allé","allais","irai",2,"L'imparfait décrit une habitude passée."],
["Remplace « les pommes » : Je ___ achète au marché.","lui","leur","les","en",2,"« Les pommes » est un complément d'objet direct pluriel : les."],
["Quel connecteur exprime l'opposition ?","Donc","Pourtant","Parce que","Ainsi",1,"« Pourtant » marque une opposition."],
["Complète : Nous allons ___ visiter le musée.","à","de","—","chez",2,"Après « aller » + infinitif, aucun article ne s'intercale : nous allons visiter."],
["Il fait froid, ___ prends mon manteau.","mais","alors","bien que","malgré",1,"« Alors » introduit une conséquence."],
["Choisis la phrase correcte.","Elle s'est levé tôt.","Elle a se levée tôt.","Elle s'est levée tôt.","Elle est se lever tôt.",2,"Le verbe pronominal se conjugue avec être au passé composé."],
["Pour demander son chemin, on dit…","Tu es où hier ?","Pouvez-vous m'indiquer la gare ?","Indique gare.","Je vais où demain hier ?",1,"Cette formule est correcte et polie."]
]),
...pack("CECRL","B1","Grammaire et argumentation",[
["Si nous avions davantage de temps, nous ___ le projet.","terminons","terminerons","terminerions","avons terminé",2,"Si + imparfait appelle le conditionnel présent."],
["Bien que cette solution ___ coûteuse, elle reste efficace.","est","sera","soit","était",2,"« Bien que » est suivi du subjonctif."],
["La personne ___ je t'ai parlé arrive demain.","que","dont","à laquelle","où",1,"Parler de quelqu'un : le pronom relatif est « dont »."],
["Il faut que vous ___ votre candidature avant lundi.","envoyez","envoyiez","enverrez","avez envoyé",1,"« Il faut que » exige le subjonctif : que vous envoyiez."],
["Quel connecteur introduit une conséquence ?","En revanche","En effet","Par conséquent","Bien que",2,"« Par conséquent » introduit un résultat."],
["Choisis la formulation la plus nuancée.","Cette mesure est toujours inutile.","Il est possible que cette mesure produise des effets positifs.","Tout le monde est d'accord.","C'est forcément la seule solution.",1,"La modalisation exprime une possibilité plutôt qu'une certitude absolue."],
["Dans un récit au passé, l'imparfait sert souvent à…","présenter le décor et les habitudes","annoncer un ordre futur","exprimer une action instantanée uniquement","remplacer tous les temps",0,"L'imparfait installe le cadre ou décrit une habitude."],
["« Malgré les difficultés, elle a persévéré » exprime…","une cause","une concession","une conséquence","un but",1,"« Malgré » introduit un obstacle qui n'empêche pas l'action."]
]),
...pack("CECRL","B2","Argumentation et précision",[
["Quelle formule introduit une concession structurée ?","D'abord et ensuite","Certes…, néanmoins…","En raison de","Autrement dit",1,"La structure reconnaît un argument puis en limite la portée."],
["Il est indispensable que les données ___ vérifiées.","sont","seront","soient","étaient",2,"« Il est indispensable que » appelle le subjonctif."],
["Quelle expression signifie « soutenir par des preuves » ?","Écarter une thèse","Étayer une thèse","Contredire sans motif","Éluder un sujet",1,"Étayer une thèse, c'est l'appuyer par des arguments et des preuves."],
["Le rapport auquel je fais référence… Le pronom « auquel » dépend de…","faire référence à","parler de","se souvenir de","venir chez",0,"On dit « faire référence à quelque chose »."],
["Quelle phrase exprime une hypothèse passée non réalisée ?","Si j'avais su, je serais venu.","Si je sais, je viendrai.","Quand je sais, je viens.","Je sais que je viendrai.",0,"Si + plus-que-parfait se combine avec le conditionnel passé."],
["Quel procédé renforce la cohésion d'un texte ?","Répéter la même phrase","Varier les reprises nominales et pronominales","Supprimer les connecteurs","Changer de sujet sans transition",1,"Les reprises évitent les répétitions tout en maintenant les référents."],
["« En dépit de » peut être remplacé par…","à cause de","malgré","grâce à","afin de",1,"« En dépit de » et « malgré » expriment la concession."],
["Dans une synthèse, il faut surtout…","juxtaposer les opinions","hiérarchiser et confronter les idées des sources","donner uniquement son avis","copier les documents",1,"Une synthèse organise les convergences et divergences sans juxtaposition mécanique."]
]),
...pack("CECRL","C1","Analyse du discours",[
["Dans « Il a enfin admis les faits », « enfin » suggère…","une action sans attente","une attente ou un retard antérieur","une négation","une certitude scientifique",1,"« Enfin » présuppose que l'événement était attendu."],
["Quelle formule marque une réserve méthodologique ?","Il est incontestable que","Les données semblent suggérer, sous réserve de…","Il va de soi que","Tout prouve définitivement que",1,"La réserve explicite les limites de l'interprétation."],
["La polyphonie discursive désigne…","l'absence de voix","la présence ou l'écho de plusieurs points de vue dans un discours","un texte sans auteur","une répétition sonore",1,"La polyphonie fait entendre différentes voix ou positions."],
["Quel énoncé contient une présupposition ?","Paul a cessé de fumer.","Paul lit un livre.","Paul arrivera demain.","Paul est peut-être là.",0,"« Cesser de » présuppose que l'habitude existait auparavant."],
["Dans un écrit académique, une source est correctement mobilisée si…","elle est citée sans lien avec l'argument","son apport et ses limites sont explicités","elle remplace l'analyse","elle est présentée comme incontestable",1,"L'analyse doit situer la portée et les limites de la source."],
["Quelle expression relève d'une modalisation prudente ?","Il est absolument certain","Il semblerait raisonnable d'envisager","Il ne fait aucun doute","C'est nécessairement vrai",1,"« Il semblerait » atténue le degré de certitude."],
["Une reformulation fidèle doit…","conserver l'idée et le degré de certitude","ajouter des faits","supprimer les réserves","changer la position de l'auteur",0,"La reformulation conserve le sens et la force de l'énoncé."],
["Quel connecteur introduit une restriction ?","De surcroît","Pour autant","En premier lieu","En définitive",1,"« Pour autant » marque une limite ou une restriction selon le contexte."]
]),
...pack("CECRL","C2","Maîtrise experte",[
["Quel adjectif signifie « qui peut être défendu par des arguments » ?","Plausible","Lacunaire","Accessoire","Péremptoire",0,"« Plausible » désigne une proposition raisonnable au vu des éléments."],
["Une litote consiste à…","exagérer","dire moins pour suggérer davantage","répéter une idée","inverser deux mots",1,"La litote atténue l'expression pour renforcer l'idée suggérée."],
["La polysémie désigne…","un mot sans sens","la pluralité de sens possibles d'une unité lexicale","une faute d'accord","une figure sonore",1,"Un mot polysémique possède plusieurs sens selon le contexte."],
["Quelle stratégie convient à une médiation experte ?","simplifier en effaçant les nuances","adapter le propos au public tout en préservant les distinctions","traduire mot à mot","omettre les incertitudes",1,"La médiation ajuste l'explication sans déformer le contenu."],
["Une antiphrase consiste à…","dire le contraire de ce que l'on veut faire entendre","répéter un son","décrire objectivement","accumuler des synonymes",0,"L'antiphrase fait entendre un sens contraire, souvent ironique."],
["Quelle notion désigne le choix d'un mot selon ses associations de sens ?","La connotation","La conjugaison","La ponctuation","La déclinaison",0,"La connotation correspond aux valeurs associées à un mot au-delà de son sens dénoté."],
["Dans une traduction littéraire, l'équivalence fonctionnelle vise à…","reproduire chaque mot","produire un effet comparable dans la langue cible","supprimer les références culturelles","conserver la syntaxe à tout prix",1,"L'équivalence fonctionnelle privilégie l'effet et la fonction du texte."],
["Une argumentation dialectique solide doit…","éviter les objections","examiner les objections et préciser la portée de sa thèse","accumuler les affirmations","confondre opinion et preuve",1,"La maîtrise experte intègre les objections et délimite les conclusions."]
]),
...pack("IB MYP","PEI · Phase 1","Interaction",[
["À « Comment tu t'appelles ? », quelle réponse convient ?","Je m'appelle Lina.","J'ai demain.","Parce que oui.","Il est huit heures.",0,"La question demande le prénom."],
["Choisis le bon article : ___ livre est intéressant.","La","Les","Le","L'",2,"Livre est masculin singulier : le livre."],
["Quelle expression sert à demander poliment ?","Donne ça.","Je voudrais un renseignement, s'il vous plaît.","Toi, ici.","C'est où hier ?",1,"La formule associe conditionnel de politesse et s'il vous plaît."],
["Quelle réponse correspond à « Où habites-tu ? »","J'ai quinze ans.","J'habite à Mombasa.","Je m'appelle Ali.","Il est lundi.",1,"La question porte sur le lieu de résidence."]
]),
...pack("IB MYP","PEI · Phase 2","Production",[
["Quel connecteur marque la succession ?","Cependant","Ensuite","Bien que","Néanmoins",1,"« Ensuite » organise les étapes dans le temps."],
["Complète : Hier, je ___ au cinéma.","vais","suis allé","irai","allais demain",1,"Le passé composé raconte une action terminée."],
["Quelle phrase décrit une habitude ?","La semaine dernière, j'ai voyagé.","D'habitude, je prends le bus.","Demain, je partirai.","Soudain, il est tombé.",1,"« D'habitude » introduit une habitude."],
["Pour comparer deux activités, on peut dire…","J'aime plus le sport que la danse.","Je suis sport hier.","La danse parce que demain.","Sport est très.",0,"La structure « plus… que » sert à comparer."]
]),
...pack("IB MYP","PEI · Phase 3","Réception et analyse",[
["Pour dégager l'idée principale d'un document, on repère d'abord…","chaque terminaison","le sujet, l'intention et les informations clés","uniquement les mots inconnus","la dernière ligne",1,"La compréhension globale s'appuie sur le contexte et l'intention."],
["Une justification convaincante doit…","présenter un exemple pertinent","répéter la question","éviter les preuves","changer de sujet",0,"Un exemple pertinent soutient l'argument."],
["Quel connecteur exprime une opposition ?","En outre","Toutefois","Ainsi","D'abord",1,"« Toutefois » introduit une opposition ou une réserve."],
["Une comparaison interculturelle équilibrée doit…","hiérarchiser les cultures","examiner plusieurs perspectives sans généraliser","ignorer le contexte","réduire une culture à un cliché",1,"L'analyse interculturelle évite les généralisations et considère les perspectives."]
]),
...pack("IB DP","French B SL","Production écrite",[
["Quel facteur détermine le type de texte dans une tâche IB ?","Le destinataire, le contexte et l'objectif","Uniquement le nombre de mots","Le temps verbal préféré","La longueur du titre",0,"Le type de texte dépend de la situation de communication."],
["Quelle organisation convient à un article argumentatif ?","Titre, introduction, arguments structurés, conclusion","Une seule phrase","Liste sans lien","Conclusion avant le sujet sans transition",0,"Un article organise le propos pour un lectorat et un objectif précis."],
["Quel registre convient à une lettre formelle ?","Salut !","Je vous prie de bien vouloir…","C'est trop cool","À plus",1,"La formule est adaptée à une correspondance formelle."],
["Une bonne réponse à une consigne IB doit…","traiter les points demandés et respecter le destinataire","réciter un texte mémorisé hors sujet","ignorer le contexte","utiliser le même format partout",0,"La réussite dépend de l'adéquation à la tâche."]
]),
...pack("IB DP","French B HL","Analyse et oral",[
["Une interprétation solide d'un document doit…","s'appuyer sur des indices précis","ignorer le contexte","affirmer sans preuve","résumer uniquement",0,"L'analyse relie les interprétations à des indices observables."],
["Pour analyser le point de vue d'un auteur, il faut étudier…","les choix lexicaux, le ton et la structure","la longueur du document uniquement","le nombre de paragraphes uniquement","la date seule",0,"Le point de vue se construit par plusieurs choix discursifs."],
["Dans l'oral individuel, une réponse développée doit…","décrire, analyser et relier au contexte culturel","énumérer des détails sans lien","lire un texte préparé","éviter les exemples",0,"L'oral associe description, interprétation et mise en contexte."],
["Quel marqueur introduit une nuance ?","Sans exception","Dans une certaine mesure","Il est évident que","Nécessairement",1,"Cette expression limite la portée d'une affirmation."]
]),
...pack("IB DP","French ab initio SL","Communication de base",[
["Quelle question demande un renseignement poliment ?","Où est la gare, s'il vous plaît ?","Gare maintenant.","Je gare demain.","Où gare hier ?",0,"La question est grammaticalement correcte et polie."],
["Complète : Je ___ un billet pour Paris.","voudrais","voudraient","voudrait","voudrons",0,"« Je voudrais » est une formule de demande polie."],
["Pour indiquer l'heure d'un rendez-vous, on écrit…","à huit heures","dans huit heure hier","le huit heures","sur huit",0,"On utilise « à » devant l'heure."],
["Quel message contient une invitation claire ?","Tu viens samedi à 15 h au parc ?","Samedi parc moi.","Tu es parc hier.","Parce que samedi.",0,"Le message précise le jour, l'heure et le lieu."]
])
];
const cards = [
["A1","bonjour","hello / good morning","Bonjour, comment allez-vous ?"],["A1","une bibliothèque","a library","La bibliothèque est près de l'école."],["A2","avoir besoin de","to need","J'ai besoin d'un renseignement."],["A2","la veille","the day before","La veille, nous avions préparé nos affaires."],["B1","se rendre compte de","to realise","Je me suis rendu compte de mon erreur."],["B1","à condition que","provided that","Nous réussirons à condition que chacun participe."],["B2","remettre en question","to challenge / question","Cette étude remet en question une idée reçue."],["B2","nuancer","to qualify / add nuance","Il convient de nuancer cette affirmation."],["C1","un présupposé","a presupposition","Le présupposé mérite d'être explicité."],["C1","étayer une hypothèse","to substantiate a hypothesis","Les données permettent d'étayer cette hypothèse."],["C2","une équivalence fonctionnelle","a functional equivalence","La traduction recherche une équivalence fonctionnelle."],["C2","la polysémie","polysemy","La polysémie dépend souvent du contexte."],["PEI · Phase 1","une salle de classe","a classroom","La salle de classe est grande."],["PEI · Phase 1","un camarade","a classmate","Mon camarade s’appelle Sami."],["PEI · Phase 2","d’habitude","usually","D’habitude, je prends le bus."],["PEI · Phase 2","ensuite","then / afterwards","Ensuite, nous faisons nos devoirs."],["PEI · Phase 3","un point de vue","a point of view","Je peux défendre un point de vue."],["PEI · Phase 3","une conséquence","a consequence","Cette décision a une conséquence importante."],["French B SL","le destinataire","the intended recipient","Le destinataire détermine le registre du texte."],["French B SL","un enjeu","an issue / stake","L’environnement est un enjeu collectif."],["French B HL","la perspective","the perspective","Le document présente une perspective singulière."],["French B HL","sous-entendre","to imply","L’auteur sous-entend une critique."],["French ab initio SL","un renseignement","information","Je voudrais un renseignement, s’il vous plaît."],["French ab initio SL","à gauche","on the left","La pharmacie est à gauche."]
];
cards.push(
["A1","un voisin / une voisine","a neighbour","Ma voisine habite au troisième étage."],["A1","un rendez-vous","an appointment","J'ai rendez-vous à dix heures."],["A1","d'abord","first","D'abord, je prends le petit-déjeuner."],["A1","près de","near","L'école est près de la gare."],
["A2","se dépêcher","to hurry","Nous devons nous dépêcher pour le train."],["A2","un imprévu","an unexpected event","Un imprévu a changé nos projets."],["A2","faire attention à","to pay attention to","Fais attention aux voitures."],["A2","un remboursement","a refund","Je voudrais demander un remboursement."],
["B1","remédier à","to remedy","Il faut remédier à cette difficulté."],["B1","à la suite de","following / as a result of","À la suite de la réunion, un plan a été adopté."],["B1","prendre en charge","to take responsibility for","L'équipe prend en charge le dossier."],["B1","un témoignage","a testimony","Son témoignage apporte un éclairage nouveau."],
["B2","une mesure incitative","an incentive measure","La mesure incitative encourage les transports doux."],["B2","contrebalancer","to counterbalance","Ces avantages contrebalancent certains risques."],["B2","un consensus","a consensus","Les partenaires sont parvenus à un consensus."],["B2","une marge de manœuvre","room for manoeuvre","La direction conserve une marge de manœuvre."],
["C1","une inférence","an inference","Cette inférence doit être justifiée par le texte."],["C1","un biais d'interprétation","an interpretive bias","Le biais d'interprétation modifie la lecture des résultats."],["C1","corroborer","to corroborate","Plusieurs sources corroborent cette hypothèse."],["C1","un contre-argument","a counterargument","Le contre-argument mérite une réponse précise."],
["C2","une aporie","an aporia / impasse","Le raisonnement débouche sur une aporie."],["C2","la dissonance","dissonance","La dissonance entre les registres est volontaire."],["C2","un implicite culturel","a cultural implication","L'implicite culturel exige une médiation."],["C2","une reformulation idiomatique","an idiomatic reformulation","La reformulation idiomatique préserve l'effet du texte."],
["PEI · Phase 1","une consigne","an instruction","Je lis la consigne avant de commencer."],["PEI · Phase 1","un emploi du temps","a timetable","Mon emploi du temps est affiché en classe."],
["PEI · Phase 2","un souvenir","a memory","Ce souvenir me fait sourire."],["PEI · Phase 2","un avantage","an advantage","Le travail en groupe présente un avantage."],
["PEI · Phase 3","une source fiable","a reliable source","Je vérifie si la source est fiable."],["PEI · Phase 3","un argument pertinent","a relevant argument","Cet argument est pertinent pour le débat."],
["French B SL","une campagne de sensibilisation","an awareness campaign","La campagne de sensibilisation vise les jeunes."],["French B SL","un lectorat","a readership","Le ton doit correspondre au lectorat."],
["French B HL","une mise en abyme","a mise en abyme","La mise en abyme complexifie le récit."],["French B HL","un procédé stylistique","a stylistic device","Ce procédé stylistique souligne l'ironie."],
["French ab initio SL","un aller-retour","a return ticket","Je voudrais un aller-retour pour demain."],["French ab initio SL","un plan de la ville","a city map","Je regarde le plan de la ville."]
);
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
function newQuestion(){const list=items();if(!list.length){$("question").textContent="Aucune question disponible pour ce parcours.";return}const key=framework()+"|"+level();if(questionQueueKey!==key||questionQueue.length===0){questionQueueKey=key;questionQueue=[...list];for(let i=questionQueue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[questionQueue[i],questionQueue[j]]=[questionQueue[j],questionQueue[i]]}}current=questionQueue.shift();answered=false;$("question").textContent=current.q;$("category").textContent=current.s+" · "+current.l;$("options").innerHTML="";current.o.forEach((option,i)=>{const b=document.createElement("button");b.type="button";b.className="option";b.textContent=option;b.addEventListener("click",()=>answer(i,b));$("options").append(b)});$("quizFeedback").textContent="Choisis une réponse pour recevoir une explication.";$("nextQuestion").hidden=true}
function answer(i,button){if(answered)return;answered=true;const ok=i===current.a;document.querySelectorAll(".option").forEach((b,n)=>{b.disabled=true;if(n===current.a)b.classList.add("correct");if(n===i&&!ok)b.classList.add("incorrect")});$("quizFeedback").textContent=(ok?"Bonne réponse ! ":"Pas tout à fait. ")+current.e;$("quizFeedback").className=ok?"feedback good":"feedback bad";record("Quiz",ok);$("nextQuestion").hidden=false}
function renderCard(){const pool=cards.filter(c=>framework()==="CECRL"?c[0]===level():c[0]===pathway());if(!pool.length){$("cardFront").textContent="Aucune carte pour ce parcours";return}cardIndex=(cardIndex+pool.length)%pool.length;const c=pool[cardIndex];$("cardLevel").textContent=c[0];$("cardFront").textContent=c[1];$("cardBack").textContent=c[2]+" · "+c[3];$("cardBack").hidden=!cardShown;$("flipCard").textContent=cardShown?"Masquer la réponse":"Voir la réponse"}
function normalize(s){return s.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’']/g,"'").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim()}
function loadDraft(){const k="flp-writing-"+framework()+"-"+level();$("writing").value=localStorage.getItem(k)||"";countWords()}
function minimumWords(){return ({"A1":20,"A2":40,"B1":80,"B2":120,"C1":180,"C2":250,"PEI · Phase 1":20,"PEI · Phase 2":40,"PEI · Phase 3":70,"French ab initio SL":80,"French B SL":150,"French B HL":200})[level()]||35}
function countWords(){const n=$("writing").value.trim().split(/\s+/).filter(Boolean).length;$("wordCount").textContent=n+" mot(s) · objectif indicatif : "+minimumWords()+" mots";localStorage.setItem("flp-writing-"+framework()+"-"+level(),$("writing").value)}
function updatePathway(){const isC=framework()==="CECRL";$("levelWrap").hidden=!isC;$("pathwayWrap").hidden=isC;const opts=framework()==="IB MYP"?["PEI · Phase 1","PEI · Phase 2","PEI · Phase 3"]:framework()==="IB DP"?["French B SL","French B HL","French ab initio SL"]:[];$("pathway").innerHTML=opts.map(x=>'<option value="'+x+'">'+x+"</option>").join("");chooseActivity()}
$("framework").addEventListener("change",updatePathway);$("level").addEventListener("change",chooseActivity);$("pathway").addEventListener("change",chooseActivity);$("activity").addEventListener("change",chooseActivity);
$("nextQuestion").addEventListener("click",newQuestion);
$("flipCard").addEventListener("click",()=>{cardShown=!cardShown;renderCard()});$("nextCard").addEventListener("click",()=>{cardIndex++;cardShown=false;renderCard();record("Vocabulaire",null)});
$("playDictation").addEventListener("click",()=>speak(dictations[level()]||dictations.A1,.78));
$("checkDictation").addEventListener("click",()=>{const expected=dictations[level()]||dictations.A1;const got=$("dictationText").value;const ok=normalize(got)===normalize(expected);$("dictationFeedback").textContent=ok?"Excellent : transcription exacte !":"Compare ta transcription avec la phrase, puis réessaie. Phrase attendue : "+expected;$("dictationFeedback").className=ok?"feedback good":"feedback bad";record("Dictée",ok)});
$("playOral").addEventListener("click",()=>speak(prompts[level()]||prompts.A1));
$("startSpeech").addEventListener("click",()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("speechFeedback").textContent="La reconnaissance vocale n'est pas prise en charge ici. Tu peux tout de même t'entraîner à voix haute.";return}if(recognition){recognition.stop();recognition=null;return}recognition=new SR();recognition.lang="fr-FR";recognition.interimResults=false;recognition.onresult=e=>{$("speechFeedback").textContent="Transcription reconnue : "+e.results[0][0].transcript;record("Expression orale",null)};recognition.onerror=e=>{$("speechFeedback").textContent="Reconnaissance indisponible : "+e.error};recognition.onend=()=>{recognition=null};$("speechFeedback").textContent="Parle maintenant en français…";recognition.start()});
$("writing").addEventListener("input",countWords);$("saveWriting").addEventListener("click",()=>{countWords();$("writingFeedback").textContent="Brouillon sauvegardé sur cet appareil.";record("Production écrite",null)});
$("finishWriting").addEventListener("click",()=>{const checks=[...document.querySelectorAll(".writingCheck")];const n=$("writing").value.trim().split(/\s+/).filter(Boolean).length;const ok=n>=minimumWords()&&checks.every(x=>x.checked);$("writingFeedback").textContent=ok?"Autoévaluation validée. Relis encore la grammaire et la cohérence.":"Pour valider, écris au moins "+minimumWords()+" mots pour ce parcours et coche chaque critère après vérification.";record("Autoévaluation écrite",ok)});
$("resetProgress").addEventListener("click",()=>{if(!confirm("Effacer les statistiques de cet atelier sur cet appareil ?"))return;progress={attempts:0,scored:0,correct:0,activities:{},history:[]};localStorage.setItem(KEY,JSON.stringify(progress));renderProgress()});
$("exportProgress").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(progress,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="mon-progres-francais.json";a.click();URL.revokeObjectURL(url)});
renderProgress();updatePathway();chooseActivity();
})();