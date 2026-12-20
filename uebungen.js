/* Übungs-Animationen & Erklärungen für "Mein Training" */
(()=>{
const D=Math.PI/180,sn=a=>Math.sin(a*D),cs=a=>Math.cos(a*D);
const LEN={th:34,sh:32,ua:26,fa:24,to:46};
const add=(p,v,k=1)=>[p[0]+v[0]*k,p[1]+v[1]*k];
function ik(r,t,l1,l2,dir){
  const dx=t[0]-r[0],dy=t[1]-r[1],d0=Math.hypot(dx,dy),mx=l1+l2-0.01,d=Math.min(Math.max(d0,Math.abs(l1-l2)+0.01),mx);
  const th=Math.atan2(dy,dx),c=Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))),a=th+dir*Math.acos(c);
  const k=[r[0]+l1*Math.cos(a),r[1]+l1*Math.sin(a)];
  if(d0<=mx)return[k,t.slice()];
  const b=Math.atan2(t[1]-k[1],t[0]-k[0]);return[k,[k[0]+l2*Math.cos(b),k[1]+l2*Math.sin(b)]];
}
function lerp(a,b,p){
  if(typeof a==="number")return a+(b-a)*p;
  if(Array.isArray(a))return a.map((x,i)=>lerp(x,b[i],p));
  if(a&&typeof a==="object"){const o={};for(const k in a)o[k]=k in b?lerp(a[k],b[k],p):a[k];return o}
  return a;
}
function joints(ex,P){
  const fr=!!ex.front,H=P.hip,t=P.t||0;
  const S=P.sh||add(H,[sn(t),-cs(t)],LEN.to);
  const v=[S[0]-H[0],S[1]-H[1]],n=Math.hypot(v[0],v[1])||1,u=[v[0]/n,v[1]/n];
  const head=add(S,u,15);
  const limb=(spec,root,l1,l2,sg)=>{
    if(spec.p)return[root,spec.p[0],spec.p[1]];
    if(spec.to){const[k,e]=ik(root,spec.to,l1,l2,spec.d||-1);return[root,k,e]}
    let a=spec.a,f=spec.f;if(ex.rel){a-=t;f-=t}
    const e=add(root,[sg*sn(a),cs(a)],l1);return[root,e,add(e,[sg*sn(f),cs(f)],l2)];
  };
  const arms=(P.arms||[]).map((s,i)=>{const sg=fr?(i?1:-1):1;return limb(s,fr?add(S,[sg*12,0]):S,LEN.ua,LEN.fa,sg)});
  const legs=(P.legs||[]).map((s,i)=>{const sg=fr?(i?1:-1):1;return limb(s,fr?add(H,[sg*7,0]):H,LEN.th,LEN.sh,sg)});
  return{H,S,u,head,arms,legs,P};
}
const f1=n=>Math.round(n*10)/10;
const L=(a,b,c="fg",w)=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="${c}"${w?` stroke-width="${w}"`:""}/>`;
const PL=(pts,c="fg")=>`<polyline points="${pts.map(p=>f1(p[0])+","+f1(p[1])).join(" ")}" class="${c}"/>`;
const C=(p,r,c="eq")=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="${c}"/>`;
const R=(x,y,w,h,c="eqf")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${c}"/>`;
const FLOOR=L([8,150],[192,150],"gr");
function db(p,ang=0,len=16){const d=[cs(ang)*len/2,sn(ang)*len/2],a=add(p,d,-1),b=add(p,d);return L(a,b,"wt",3)+L(add(a,[-sn(ang)*5,cs(ang)*5]),add(a,[sn(ang)*5,-cs(ang)*5]),"wt",5)+L(add(b,[-sn(ang)*5,cs(ang)*5]),add(b,[sn(ang)*5,-cs(ang)*5]),"wt",5)}
const hand=(j,i=0)=>j.arms[i][2];
function draw(ex,P){
  const j=joints(ex,P);let s=FLOOR+(ex.back?ex.back(j):"");
  const far=ex.front?[]:[1],near=ex.front?[0,1]:[0];
  const limbs=(idx,cls)=>idx.map(i=>j.legs[i]?PL(j.legs[i],cls):"").join("");
  const arms=(idx,cls)=>idx.map(i=>j.arms[i]?PL(j.arms[i],cls):"").join("");
  s+=limbs(far,"fg far")+arms(far,"fg far");
  /* Rumpf (optional gebogen) */
  const c=P.c||0,mid=[(j.H[0]+j.S[0])/2-j.u[1]*c,(j.H[1]+j.S[1])/2+j.u[0]*c];
  s+=`<path d="M${f1(j.H[0])} ${f1(j.H[1])}Q${f1(mid[0])} ${f1(mid[1])} ${f1(j.S[0])} ${f1(j.S[1])}" class="fg"/>`;
  if(ex.front)s+=L(add(j.S,[-12,0]),add(j.S,[12,0]))+L(add(j.H,[-7,0]),add(j.H,[7,0]));
  s+=limbs(near,"fg")+arms(near,"fg");
  s+=L(j.S,add(j.S,j.u,6))+C(j.head,9,"hd");
  if(ex.fore)s+=ex.fore(j);
  return s;
}

/* ---------- Übungen ---------- */
const sideL=(a,b)=>[{to:a},{to:b}];
const EXS={
hack:{n:"Hackenschmidt-Kniebeuge",m:"Quadrizeps, Po",
 A:{hip:[95,84],t:-8,legs:sideL([100,150],[100,150]),arms:[{a:30,f:182},{a:30,f:182}]},
 B:{hip:[82,118],t:-16,legs:sideL([100,150],[100,150]),arms:[{a:30,f:182},{a:30,f:182}]},
 back:j=>L([58,30],[80,150],"eq")+L(add(j.H,[-j.u[1]*-8,j.u[0]*-8]),add(j.S,[j.u[1]*8,-j.u[0]*8]),"pad",7)+R(88,146,34,5),
 s:["Rücken und Po fest ans Polster, die Schulterpolster liegen auf den Schultern. Füße schulterbreit mittig auf die Plattform.","Langsam runter, bis die Oberschenkel mindestens waagerecht sind. Die Knie zeigen in Richtung Zehen.","Über die ganze Fußsohle kraftvoll hochdrücken, oben die Knie nicht ganz durchstrecken."],
 tip:"Fersen bleiben unten, Knie nicht nach innen fallen lassen."},
incl:{n:"Schrägbankdrücken (Maschine)",m:"obere Brust, vordere Schulter, Trizeps",
 A:{hip:[80,105],t:-25,legs:sideL([118,150],[118,150]),arms:[{a:-35,f:140},{a:-35,f:140}]},
 B:{hip:[80,105],t:-25,legs:sideL([118,150],[118,150]),arms:[{a:115,f:115},{a:115,f:115}]},
 back:j=>L([45,52],[72,112],"pad",7)+L([68,112],[96,112],"pad",7)+L([82,116],[82,150],"eq"),
 fore:j=>C(hand(j),4,"wtf"),
 s:["Sitz so einstellen, dass die Griffe etwa auf Höhe der oberen Brust sind.","Schulterblätter zusammen und nach unten ziehen, Brust raus.","Griffe nach vorne-oben drücken, bis die Arme fast gestreckt sind. Kontrolliert zurück, bis du eine Dehnung in der Brust spürst."],
 tip:"Ellbogen etwa 45° vom Körper weg, nicht ganz zur Seite."},
lat:{n:"Breiter Latzug",m:"Latissimus, oberer Rücken, Bizeps",
 A:{hip:[85,105],t:-12,legs:sideL([120,150],[120,150]),arms:[{a:172,f:172},{a:172,f:172}]},
 B:{hip:[85,105],t:-12,legs:sideL([120,150],[120,150]),arms:[{a:-15,f:172},{a:-15,f:172}]},
 back:j=>L([70,109],[100,109],"pad",7)+L([85,113],[85,150],"eq")+L([108,86],[124,86],"pad",6)+L([84,-14],hand(j),"cb"),
 fore:j=>L(add(hand(j),[-16,0]),add(hand(j),[16,0]),"wt",3),
 s:["Knie unter das Polster klemmen, Stange etwas breiter als schulterbreit greifen.","Leicht zurücklehnen, Brust raus.","Stange zur oberen Brust ziehen – die Ellbogen gehen nach unten und hinten.","Langsam nach oben lassen, bis die Arme gestreckt sind."],
 tip:"Aus dem Rücken ziehen, nicht mit Schwung aus dem Oberkörper."},
prea:{n:"Preacher Curls",m:"Bizeps",
 A:{hip:[70,105],t:20,legs:sideL([100,150],[100,150]),arms:[{a:50,f:58},{a:50,f:58}]},
 B:{hip:[70,105],t:20,legs:sideL([100,150],[100,150]),arms:[{a:50,f:165},{a:50,f:165}]},
 back:j=>L([86,73],[110,93],"pad",7)+L([102,92],[102,150],"eq")+L([58,109],[82,109],"pad",7)+L([70,113],[70,150],"eq"),
 fore:j=>db(hand(j),90,14),
 s:["Oberarme komplett aufs Polster legen, die Achseln an der oberen Kante.","Gewicht hochcurlen, bis die Unterarme fast senkrecht stehen.","Langsam ablassen, bis die Arme fast gestreckt sind – unten nicht ins Gelenk fallen lassen."],
 tip:"Oberarme bleiben liegen, kein Schwung."},
side:{n:"Seitheben",m:"seitliche Schulter",front:1,
 A:{hip:[100,84],legs:sideL([90,150],[110,150]),arms:[{a:9,f:9},{a:9,f:9}]},
 B:{hip:[100,84],legs:sideL([90,150],[110,150]),arms:[{a:86,f:92},{a:86,f:92}]},
 fore:j=>db(hand(j,0),90,12)+db(hand(j,1),90,12),
 s:["Aufrecht stehen, Gewichte neben dem Körper, Ellbogen leicht gebeugt.","Arme seitlich bis etwa Schulterhöhe heben – die Ellbogen führen.","Kurz halten, langsam wieder absenken."],
 tip:"Schultern unten lassen (nicht zu den Ohren ziehen), kein Schwung."},
legr:{n:"Bauch: Beinheben",m:"unterer Bauch, Hüftbeuger",
 A:{hip:[95,141],t:-90,legs:[{a:90,f:90},{a:90,f:90}],arms:[{a:90,f:90},{a:90,f:90}]},
 B:{hip:[95,141],t:-90,legs:[{a:172,f:176},{a:172,f:176}],arms:[{a:90,f:90},{a:90,f:90}]},
 back:j=>L([20,148],[180,148],"pad",4),
 s:["Auf den Rücken legen, Arme neben dem Körper, unterer Rücken am Boden.","Die gestreckten Beine langsam bis senkrecht heben.","Langsam wieder absenken und kurz über dem Boden stoppen."],
 tip:"Der untere Rücken bleibt am Boden – wenn er hohl wird, Knie leicht beugen. Geht auch hängend an der Stange."},
back:{n:"Back Extensions",m:"unterer Rücken, Po, hintere Oberschenkel",rel:1,
 A:{hip:[100,95],t:128,legs:sideL([55,145],[55,145]),arms:[{a:30,f:150},{a:30,f:150}]},
 B:{hip:[100,95],t:48,legs:sideL([55,145],[55,145]),arms:[{a:30,f:150},{a:30,f:150}]},
 back:j=>L([86,106],[106,90],"pad",9)+L([96,104],[76,150],"eq")+L([48,140],[58,150],"eq")+C([52,138],4,"wtf"),
 s:["Hüfte so aufs Polster, dass du dich frei nach vorne beugen kannst. Füße fest unter die Rolle.","Arme vor der Brust kreuzen und mit geradem Rücken nach unten beugen.","Aus Po und unterem Rücken hochkommen, bis der Körper eine Linie bildet."],
 tip:"Oben nicht ins Hohlkreuz überstrecken."},
ohp:{n:"Schulterdrücken",m:"Schultern, Trizeps",front:1,
 A:{hip:[100,84],legs:sideL([90,150],[110,150]),arms:[{a:95,f:178},{a:95,f:178}]},
 B:{hip:[100,84],legs:sideL([90,150],[110,150]),arms:[{a:162,f:172},{a:162,f:172}]},
 fore:j=>db(hand(j,0),0,12)+db(hand(j,1),0,12),
 s:["Sitzend oder stehend: Gewichte auf Schulterhöhe, Ellbogen unter den Händen.","Gerade nach oben drücken, bis die Arme fast gestreckt sind.","Kontrolliert zurück auf Schulterhöhe."],
 tip:"Bauch fest, kein Hohlkreuz."},
row:{n:"Rudern am Kabelzug",m:"mittlerer Rücken, Latissimus, Bizeps",
 A:{hip:[70,124],t:10,legs:sideL([130,130],[130,130]),arms:[{a:84,f:86},{a:84,f:86}]},
 B:{hip:[70,124],t:-6,legs:sideL([130,130],[130,130]),arms:[{a:-42,f:90},{a:-42,f:90}]},
 back:j=>L([50,130],[92,130],"pad",7)+L([136,112],[136,146],"pad",5)+L(hand(j),[176,122],"cb")+R(172,110,14,40,"eq"),
 fore:j=>L(add(hand(j),[0,-6]),add(hand(j),[0,6]),"wt",3),
 s:["Aufrecht sitzen, Füße gegen die Platte, Knie leicht gebeugt.","Griff zum Bauch ziehen, Ellbogen eng am Körper nach hinten.","Schulterblätter am Ende zusammendrücken, dann die Arme langsam wieder nach vorne."],
 tip:"Oberkörper bleibt ruhig – nicht mit Schwung nach hinten kippen."},
ohe:{n:"Overhead Extensions",m:"Trizeps (v. a. langer Kopf)",
 A:{hip:[100,84],legs:sideL([100,150],[100,150]),arms:[{a:165,f:-28},{a:165,f:-28}]},
 B:{hip:[100,84],legs:sideL([100,150],[100,150]),arms:[{a:165,f:-188},{a:165,f:-188}]},
 fore:j=>db(hand(j),90,14),
 s:["Gewicht (Kurzhantel oder Seil) mit beiden Händen über den Kopf.","Die Oberarme bleiben neben dem Kopf – nur die Unterarme senken sich hinter den Kopf.","Wieder strecken, bis die Arme gerade sind."],
 tip:"Ellbogen zeigen nach vorne/oben, nicht weit nach außen."},
legx:{n:"Beinstrecker (Maschine)",m:"Quadrizeps",
 A:{hip:[80,108],t:-12,legs:[{a:88,f:6},{a:88,f:6}],arms:[{a:15,f:20},{a:15,f:20}]},
 B:{hip:[80,108],t:-12,legs:[{a:88,f:82},{a:88,f:82}],arms:[{a:15,f:20},{a:15,f:20}]},
 back:j=>L([62,62],[70,108],"pad",7)+L([66,112],[112,112],"pad",7)+L([84,116],[84,150],"eq"),
 fore:j=>C(add(j.legs[0][2],[5,-4]),5,"wtf"),
 s:["Rücken ans Polster, Knie auf Höhe des Drehpunkts, die Rolle vorne an den Unterschenkeln über den Füßen.","Beine strecken, oben kurz halten und den Oberschenkel anspannen.","Langsam wieder absenken."],
 tip:"Gesäß bleibt im Sitz, an den Griffen festhalten."},
plank:{n:"Bauch: Plank",m:"gesamter Rumpf",T:3400,
 A:{hip:[95,131],t:78,legs:sideL([30,148],[30,148]),arms:[{a:0,f:90},{a:0,f:90}]},
 B:{hip:[95,128],t:79,legs:sideL([30,148],[30,148]),arms:[{a:0,f:90},{a:0,f:90}]},
 back:j=>L([20,152],[180,152],"pad",4),
 s:["Unterarme unter den Schultern, Beine gestreckt, auf den Zehen.","Der Körper bildet eine gerade Linie vom Kopf bis zu den Fersen.","Bauch und Po fest anspannen, ruhig weiteratmen und halten."],
 tip:"Hüfte nicht durchhängen lassen und nicht hochschieben. Steigern über die Zeit – oder als Alternative Sit-ups."},
bss:{n:"Bulgarian Split Squats",m:"Quadrizeps, Po",
 A:{hip:[100,84],t:6,legs:[{to:[120,150]},{to:[50,106]}],arms:[{a:-4,f:-4},{a:-4,f:-4}]},
 B:{hip:[94,113],t:12,legs:[{to:[120,150]},{to:[50,106]}],arms:[{a:-4,f:-4},{a:-4,f:-4}]},
 back:j=>L([22,108],[60,108],"pad",7)+L([30,112],[30,150],"eq")+L([52,112],[52,150],"eq"),
 fore:j=>db(hand(j),90,12),
 s:["Hinteren Fuß mit dem Spann auf eine Bank legen, der vordere Fuß steht gut einen großen Schritt davor.","Gerade nach unten absenken, bis das hintere Knie fast den Boden berührt.","Über die vordere Ferse wieder hochdrücken."],
 tip:"Vorderes Knie zeigt in Richtung Zehen. Den Oberkörper leicht nach vorne zu neigen ist okay."},
bench:{n:"Flachbankdrücken (Langhantel)",m:"Brust, vordere Schulter, Trizeps",
 A:{hip:[112,112],t:-90,legs:sideL([150,150],[150,150]),arms:[{a:28,f:178},{a:28,f:178}]},
 B:{hip:[112,112],t:-90,legs:sideL([150,150],[150,150]),arms:[{a:178,f:180},{a:178,f:180}]},
 back:j=>L([36,120],[128,120],"pad",7)+L([60,124],[60,150],"eq")+L([115,124],[115,150],"eq")+L([44,150],[44,56],"eq")+L([38,64],[50,64],"eq"),
 fore:j=>C(hand(j),9,"wtf")+C(hand(j),3,"hd"),
 s:["Auf die Bank legen, Augen unter der Stange, Füße fest am Boden.","Schulterblätter zusammenziehen, Stange etwas breiter als schulterbreit greifen.","Stange kontrolliert zur unteren Brust senken, dann nach oben drücken."],
 tip:"Ellbogen nicht ganz zur Seite, Po bleibt auf der Bank. Bei schwerem Gewicht mit Sicherung oder Partner."},
fly:{n:"Butterfly",m:"Brust",front:1,
 A:{hip:[100,84],legs:sideL([93,150],[107,150]),arms:[{p:[[62,40],[60,14]]},{p:[[138,40],[140,14]]}]},
 B:{hip:[100,84],legs:sideL([93,150],[107,150]),arms:[{p:[[86,46],[95,20]]},{p:[[114,46],[105,20]]}]},
 fore:j=>L(j.arms[0][1],j.arms[0][2],"pad",6)+L(j.arms[1][1],j.arms[1][2],"pad",6),
 s:["Sitz so einstellen, dass die Griffe auf Brusthöhe sind, Rücken ans Polster.","Die Arme leicht gebeugt in einem Bogen vor der Brust zusammenführen.","Kurz anspannen, dann langsam zurück, bis du eine Dehnung in der Brust spürst."],
 tip:"Schultern bleiben unten und hinten."},
pallof:{n:"Bauch: Pallof Press",m:"Rumpf, seitlicher Bauch",T:3200,
 A:{hip:[90,84],legs:sideL([96,150],[88,150]),arms:[{a:-25,f:105},{a:-25,f:105}]},
 B:{hip:[90,84],legs:sideL([96,150],[88,150]),arms:[{a:86,f:88},{a:86,f:88}]},
 back:j=>R(22,40,12,110,"eq")+`<line x1="34" y1="60" x2="${f1(hand(j)[0])}" y2="${f1(hand(j)[1])}" class="cb" stroke-dasharray="3 3"/>`,
 fore:j=>C(hand(j),4,"wtf"),
 s:["Seitlich zum Kabelzug stellen, Griff auf Brusthöhe mit beiden Händen an die Brust.","Arme gerade nach vorne strecken – das Kabel zieht dich zur Seite, du hältst dagegen.","2 Sekunden halten, zurück zur Brust. Danach Seite wechseln."],
 tip:"Hüfte und Schultern bleiben gerade, nicht mitdrehen."},
push:{n:"Trizeps Pushdown",m:"Trizeps",
 A:{hip:[96,84],t:8,legs:sideL([100,150],[100,150]),arms:[{a:-6,f:150},{a:-6,f:150}]},
 B:{hip:[96,84],t:8,legs:sideL([100,150],[100,150]),arms:[{a:-6,f:6},{a:-6,f:6}]},
 back:j=>R(150,-16,14,166,"eq")+L([150,-8],hand(j),"cb"),
 fore:j=>L(add(hand(j),[-5,0]),add(hand(j),[5,0]),"wt",3),
 s:["Vor den Kabelzug stellen, Griff oder Seil oben greifen.","Oberarme eng am Körper fixieren.","Nur die Unterarme nach unten strecken, unten kurz anspannen, langsam zurück."],
 tip:"Die Ellbogen wandern nicht nach vorne."},
hammer:{n:"Hammer Curls",m:"Bizeps, Unterarme",
 A:{hip:[100,84],legs:sideL([100,150],[100,150]),arms:[{a:-3,f:2},{a:-3,f:2}]},
 B:{hip:[100,84],legs:sideL([100,150],[100,150]),arms:[{a:-3,f:150},{a:-3,f:150}]},
 fore:j=>{const a=j.arms[0],ang=Math.atan2(a[2][1]-a[1][1],a[2][0]-a[1][0])/D;return db(hand(j),ang+90,13)},
 s:["Kurzhanteln neutral greifen – die Daumen zeigen nach vorne.","Oberarme bleiben am Körper, die Hanteln Richtung Schulter curlen.","Langsam wieder ablassen."],
 tip:"Kein Schwung aus dem Rücken."}
};
/* Mobi */
const MOBI=[
{k:"m1",n:"Katze-Kuh",d:"8–10 langsame Wiederholungen",T:4200,
 A:{hip:[70,100],t:90,c:9,legs:[{p:[[70,146],[38,148]]},{p:[[70,146],[38,148]]}],arms:[{a:0,f:0},{a:0,f:0}]},
 B:{hip:[70,104],t:90,c:-8,legs:[{p:[[70,146],[38,148]]},{p:[[70,146],[38,148]]}],arms:[{a:0,f:0},{a:0,f:0}]},
 s:["Vierfüßlerstand: Hände unter den Schultern, Knie unter der Hüfte.","Ausatmen: Rücken rund machen, Kinn zur Brust.","Einatmen: Rücken sanft durchhängen lassen, Blick nach vorne."]},
{k:"m2",n:"Hüftbeuger-Dehnung",d:"30–45 s pro Seite",T:4000,
 A:{hip:[88,104],t:0,legs:[{to:[132,150]},{p:[[74,146],[42,148]]}],arms:[{a:10,f:20},{a:10,f:20}]},
 B:{hip:[100,108],t:-4,legs:[{to:[132,150]},{p:[[74,146],[42,148]]}],arms:[{a:10,f:20},{a:10,f:20}]},
 s:["Kniestand: ein Knie am Boden (Polster drunter), der andere Fuß steht vorne.","Po anspannen und die Hüfte langsam nach vorne schieben, bis es vorne an der Hüfte des hinteren Beins zieht.","Oberkörper aufrecht, nicht ins Hohlkreuz."]},
{k:"m3",n:"90/90 Scheibenwischer",d:"8–10 pro Seite",front:1,T:3600,
 A:{hip:[100,138],legs:[{p:[[66,128],[74,148]]},{p:[[84,120],[126,148]]}],arms:[{a:20,f:30},{a:20,f:30}]},
 B:{hip:[100,138],legs:[{p:[[116,120],[74,148]]},{p:[[134,128],[126,148]]}],arms:[{a:20,f:30},{a:20,f:30}]},
 s:["Aufrecht sitzen, Hände hinter dem Körper abstützen, Füße weiter als hüftbreit aufgestellt.","Beide Knie langsam zur einen Seite sinken lassen, dann zur anderen.","Oberkörper bleibt aufrecht – die Bewegung kommt aus der Hüfte."]},
{k:"m4",n:"World's Greatest Stretch",d:"5 pro Seite",T:3800,
 A:{hip:[85,115],t:55,legs:[{to:[125,150]},{to:[22,148]}],arms:[{a:4,f:4},{a:4,f:4}]},
 B:{hip:[85,115],t:55,legs:[{to:[125,150]},{to:[22,148]}],arms:[{a:178,f:180},{a:4,f:4}]},
 s:["Großer Ausfallschritt, die Hand auf der Innenseite des vorderen Fußes abstellen.","Den anderen Arm zur Decke aufdrehen und mit dem Blick folgen.","Kurz halten, zurück und wiederholen."]},
{k:"m5",n:"Glute Bridge",d:"10–12 Wiederholungen",
 A:{hip:[96,141],sh:[52,142],legs:sideL([130,150],[130,150]),arms:[{p:[[66,146],[84,146]]},{p:[[66,146],[84,146]]}]},
 B:{hip:[96,112],sh:[52,140],legs:sideL([130,150],[130,150]),arms:[{p:[[66,146],[84,146]]},{p:[[66,146],[84,146]]}]},
 s:["Auf den Rücken legen, Füße hüftbreit aufstellen.","Po anspannen und die Hüfte hochschieben, bis Knie, Hüfte und Schultern eine Linie bilden.","Oben 2 Sekunden halten, langsam absenken."]},
{k:"m6",n:"Kosaken-Squat",d:"6–8 pro Seite",front:1,T:4000,
 A:{hip:[78,118],legs:[{to:[52,150],d:1},{to:[148,150],d:-1}],arms:[{a:20,f:210},{a:20,f:210}]},
 B:{hip:[122,118],legs:[{to:[52,150],d:1},{to:[148,150],d:-1}],arms:[{a:20,f:210},{a:20,f:210}]},
 s:["Breiter Stand, Fußspitzen leicht nach außen.","Zur Seite in ein Bein absinken, das andere Bein bleibt gestreckt.","Über die Mitte zur anderen Seite wechseln. Die Ferse des gebeugten Beins bleibt am Boden."]}
];
const ALLX=Object.assign({},EXS);MOBI.forEach(m=>ALLX[m.k]=m);
window.__UEBUNGEN={EXS,MOBI,draw,lerp};

/* ---------- Animation ---------- */
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
function svg(k,cls){return`<svg class="ua ${cls||""}" data-k="${k}" viewBox="0 -22 200 180" aria-hidden="true"></svg>`}
let t0=performance.now();
function frame(now){
  document.querySelectorAll("svg.ua").forEach(el=>{
    const ex=ALLX[el.dataset.k];if(!ex)return;
    if(el.offsetParent===null&&!el.closest(".ua-sheet"))return;
    const T=ex.T||2800,x=RM?0.5:((now-t0)%T)/T;
    let p=(1-Math.cos(2*Math.PI*x))/2;p=p*p*(3-2*p);
    el.innerHTML=draw(ex,lerp(ex.A,ex.B,p));
  });
  requestAnimationFrame(frame);
}

/* ---------- Styles ---------- */
const st=document.createElement("style");
st.textContent=`
svg.ua{display:block;width:100%;height:auto}
svg.ua .fg{fill:none;stroke:var(--ink);stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
svg.ua .far{opacity:.35}
svg.ua .hd{fill:var(--card);stroke:var(--ink);stroke-width:4.5}
svg.ua .gr{stroke:var(--line);stroke-width:3;stroke-linecap:round}
svg.ua .eq{fill:none;stroke:var(--mut);stroke-width:3;stroke-linecap:round;opacity:.55}
svg.ua .eqf{fill:var(--mut);opacity:.35}
svg.ua .pad{stroke:var(--mut);stroke-linecap:round;opacity:.45}
svg.ua .cb{stroke:var(--mut);stroke-width:1.5;opacity:.8}
svg.ua .wt{stroke:var(--u,var(--acc));stroke-linecap:round}
svg.ua .wtf{fill:var(--u,var(--acc))}
.ex.has-ua{grid-template-columns:52px minmax(0,1fr) auto;grid-template-areas:"ua nm nm" "kg kg sets" "ls ls ls"}
.ua-th{grid-area:ua;width:52px;height:52px;padding:0;border:1.5px solid var(--line);border-radius:12px;background:var(--soft);overflow:hidden;align-self:start}
.ua-th svg{width:100%;height:100%}
.ua-more{display:inline-block;margin-top:2px;padding:0;border:0;background:none;color:var(--u,var(--acc));font-size:14px;font-weight:600}
.ua-bg{position:fixed;inset:0;z-index:50;background:#0b0f1c99;display:flex;align-items:flex-end;justify-content:center;animation:uaf .2s}
.ua-sheet{position:relative;background:var(--card);color:var(--ink);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(22px + env(safe-area-inset-bottom));animation:uas .25s ease-out}
.ua-sheet h3{font-size:26px;margin:0 40px 2px 0}
.ua-sheet .ua-sub{color:var(--mut);font-size:14px;margin:0 0 10px}
.ua-big{background:var(--soft);border-radius:16px;padding:6px;margin-bottom:12px}
.ua-big svg{max-height:240px;margin:0 auto}
.ua-sheet ol{margin:0 0 10px;padding-left:22px}.ua-sheet li{margin-bottom:6px}
.ua-tip{background:color-mix(in srgb,var(--acc) 12%,transparent);border-radius:12px;padding:10px 12px;font-size:15px}
.ua-x{position:absolute;right:14px;top:12px;width:40px;height:40px;border-radius:50%;border:0;background:var(--soft);font-size:22px;line-height:1}
.ua-mlist{list-style:none;padding:0!important;margin:0 0 14px}
.ua-mlist>li{display:grid;grid-template-columns:72px minmax(0,1fr);gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--line);align-items:start}
.ua-mlist .ua-th{width:72px;height:72px}
.ua-mlist b{font-size:17px}.ua-mlist small{display:block;color:var(--mut)}
.ua-mlist details{grid-column:1/-1;border:0}.ua-mlist summary{padding:4px 0;color:var(--acc);font-size:14px}
.ua-mlist ol{margin:6px 0 0}
.ua-tog{width:100%;height:52px;border:0;border-radius:12px;background:var(--acc);color:#fff;font:700 20px "Barlow Condensed",sans-serif}
.ua-tog.is{background:var(--soft);color:var(--ink)}
@keyframes uaf{from{opacity:0}}@keyframes uas{from{transform:translateY(40px);opacity:0}}
`;
document.head.appendChild(st);

/* ---------- Fenster (Sheet) ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
let lastFocus=null;
function openSheet(html,uCls){
  closeSheet();lastFocus=document.activeElement;
  const bg=document.createElement("div");bg.className="ua-bg "+(uCls||"");
  bg.innerHTML=`<div class="ua-sheet" role="dialog" aria-modal="true">${html}<button class="ua-x" aria-label="Schließen">×</button></div>`;
  bg.addEventListener("click",e=>{if(e.target===bg||e.target.closest(".ua-x"))closeSheet()});
  document.body.appendChild(bg);document.body.style.overflow="hidden";
  bg.querySelector(".ua-x").focus({preventScroll:true});
}
function closeSheet(){const b=document.querySelector(".ua-bg");if(b){b.remove();document.body.style.overflow="";if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}}
addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()});
const steps=x=>`<ol>${x.s.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>`;
function openEx(k,name,uCls){
  const x=EXS[k];if(!x)return;
  openSheet(`<h3>${esc(name||x.n)}</h3><p class="ua-sub">Trainiert: ${esc(x.m)}</p><div class="ua-big">${svg(k)}</div>
  <b>So geht's</b>${steps(x)}<div class="ua-tip"><b>Achte drauf:</b> ${esc(x.tip)}</div>`,uCls);
}
function openMobi(d){
  const btn=document.querySelector(`.mobi[data-m="${d}"]`),on=btn&&btn.getAttribute("aria-pressed")==="true";
  const lbl=btn?(btn.getAttribute("aria-label")||"").replace(/^Mobi\s*/,""):"";
  openSheet(`<h3>Mobi-Routine</h3><p class="ua-sub">Fokus Hüfte · ca. 10 Minuten${lbl?" · "+esc(lbl):""}</p>
  <ul class="ua-mlist">${MOBI.map(m=>`<li><div class="ua-th">${svg(m.k)}</div><div><b>${esc(m.n)}</b><small>${esc(m.d)}</small></div>
  <details><summary>So geht's</summary>${steps(m)}</details></li>`).join("")}</ul>
  <button class="ua-tog${on?" is":""}" data-mt="${d}">${on?"✓ Mobi erledigt – rückgängig":"Mobi als erledigt abhaken"}</button>`);
}
let pass=false;
document.addEventListener("click",e=>{
  if(pass)return;
  const tog=e.target.closest(".ua-tog");
  if(tog){const d=tog.dataset.mt,b=document.querySelector(`.mobi[data-m="${d}"]`);closeSheet();if(b){pass=true;b.click();pass=false}return}
  const m=e.target.closest("button.mobi");
  if(m&&m.dataset.m){e.stopImmediatePropagation();e.preventDefault();openMobi(m.dataset.m);return}
  const o=e.target.closest("[data-ua]");
  if(o){e.stopImmediatePropagation();const li=o.closest(".ex"),card=o.closest(".card");
    openEx(o.dataset.ua,li?li.querySelector(".nm b").textContent.replace(/\s*✓$/,""):"",card?[...card.classList].find(c=>/^u[ABC]$/.test(c)):"")}
},true);

/* ---------- Übungszeilen ergänzen ---------- */
const NAME2K={"Hackenschmidt":"hack","Schrägbank":"incl","Latzug":"lat","Preacher":"prea","Seitheben":"side","Beinheben":"legr",
  "Back Extension":"back","Schulterdrücken":"ohp","Überkopf":"ohp","Rudern":"row","Overhead":"ohe","Beinstrecker":"legx",
  "Plank":"plank","Bulgarian":"bss","Flachbank":"bench","Butterfly":"fly","Pallof":"pallof","Pushdown":"push","Hammer":"hammer"};
function keyFor(name){for(const a in NAME2K)if(name.includes(a))return NAME2K[a];return null}
function decorate(){
  document.querySelectorAll(".ex:not(.has-ua)").forEach(li=>{
    const b=li.querySelector(".nm b");if(!b)return;const k=keyFor(b.textContent);if(!k)return;
    li.classList.add("has-ua");
    const th=document.createElement("button");th.className="ua-th";th.dataset.ua=k;th.setAttribute("aria-label","Animation und Erklärung: "+b.textContent);
    th.innerHTML=svg(k);li.prepend(th);
    const more=document.createElement("button");more.className="ua-more";more.dataset.ua=k;more.textContent="So geht's ›";
    li.querySelector(".nm").appendChild(more);
  });
}
const cardEl=document.getElementById("card");
new MutationObserver(decorate).observe(cardEl||document.body,cardEl?{childList:true,subtree:true}:{childList:true,subtree:true});
decorate();requestAnimationFrame(frame);
})();
/* Nachtrag: Layout Mobi-Liste & Hinweistext */
(()=>{const s=document.createElement("style");s.textContent=".ua-mlist .ua-th{grid-area:auto;width:84px;height:84px}.ua-mlist>li{grid-template-columns:84px minmax(0,1fr)}";document.head.appendChild(s);
  const h=[...document.querySelectorAll("body *")].find(e=>e.children.length===0&&/Mobi-Routine am Morgen abhaken/.test(e.textContent));
  if(h)h.textContent="Zweite Reihe: Mobi antippen – Übungen ansehen und abhaken.";})();
