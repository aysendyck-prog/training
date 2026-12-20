/* Übungs-Animationen & Erklärungen für "Mein Training" – v2 */
(()=>{
const D=Math.PI/180,sn=a=>Math.sin(a*D),cs=a=>Math.cos(a*D);
const LEN={th:34,sh:32,ua:26,fa:24,to:46};
const add=(p,v,k=1)=>[p[0]+v[0]*k,p[1]+v[1]*k];
const rot=(u,a)=>[u[0]*cs(a)-u[1]*sn(a),u[0]*sn(a)+u[1]*cs(a)];
const nrm=v=>{const n=Math.hypot(v[0],v[1])||1;return[v[0]/n,v[1]/n]};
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
function pose(ex,p){return ex.M?(p<.5?lerp(ex.A,ex.M,p*2):lerp(ex.M,ex.B,(p-.5)*2)):lerp(ex.A,ex.B,p)}
function joints(ex,P){
  const fr=!!ex.front,H=P.hip,t=P.t||0;
  const S=P.sh||add(H,[sn(t),-cs(t)],LEN.to);
  const u=nrm([S[0]-H[0],S[1]-H[1]]);
  const N=add(S,u,6),head=add(N,rot(u,P.hn||0),10);
  const limb=(spec,root,l1,l2,sg)=>{
    if(spec.p)return[root,spec.p[0],spec.p[1]];
    if(spec.to){const[k,e]=ik(root,spec.to,l1,l2,spec.d||-1);return[root,k,e]}
    let a=spec.a,f=spec.f;if(ex.rel){a-=t;f-=t}
    const e=add(root,[sg*sn(a),cs(a)],l1);return[root,e,add(e,[sg*sn(f),cs(f)],l2)];
  };
  const arms=(P.arms||[]).map((s,i)=>{const sg=fr?(i?1:-1):1;return limb(s,fr?add(S,[sg*12,0]):S,LEN.ua,LEN.fa,sg)});
  const legs=(P.legs||[]).map((s,i)=>{const sg=fr?(i?1:-1):1;const l=limb(s,fr?add(H,[sg*7,0]):H,LEN.th,LEN.sh,sg);
    const d=nrm([l[2][0]-l[1][0],l[2][1]-l[1][1]]),fv=fr?[sg*6,1]:[d[1]*10,-d[0]*10];l.push(add(l[2],fv));return l});
  return{H,S,N,u,head,arms,legs,P};
}
const f1=n=>Math.round(n*10)/10;
const L=(a,b,c="eq",w)=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" class="${c}"${w?` stroke-width="${w}"`:""}/>`;
const C=(p,r,c="eq")=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="${c}"/>`;
const R=(x,y,w,h,c="eqf")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${c}"/>`;
const FLOOR=L([-40,150],[240,150],"gr");
function db(p,ang=0,len=16){const d=[cs(ang)*len/2,sn(ang)*len/2],a=add(p,d,-1),b=add(p,d),q=[-sn(ang)*5,cs(ang)*5];
  return L(a,b,"wt",3)+L(add(a,q),add(a,q,-1),"wt",6)+L(add(b,q),add(b,q,-1),"wt",6)}
const hand=(j,i=0)=>j.arms[i][2];
/* Körper zeichnen: Segmente mit natürlicher Dicke */
function body(j,ex,cls){
  let s="";const seg=(a,b,w)=>L(a,b,cls,w);
  const leg=l=>seg(l[0],l[1],10)+seg(l[1],l[2],7.5)+seg(l[2],l[3],5);
  const arm=a=>seg(a[0],a[1],7.5)+seg(a[1],a[2],6)+C(a[2],3.6,cls+" fill");
  const fr=ex.front,far=fr?[]:[1],near=fr?[0,1]:[0];
  const grp=(idx,f)=>idx.map(i=>f(i)).join("");
  s+=`<g class="farg">${grp(far,i=>j.legs[i]?leg(j.legs[i]):"")}${grp(far,i=>j.arms[i]?arm(j.arms[i]):"")}</g>`;
  if(fr)s+=grp(near,i=>j.legs[i]?leg(j.legs[i]):"");
  const c=j.P.c||0,mid=[(j.H[0]+j.S[0])/2-j.u[1]*c,(j.H[1]+j.S[1])/2+j.u[0]*c];
  s+=`<path d="M${f1(j.H[0])} ${f1(j.H[1])}Q${f1(mid[0])} ${f1(mid[1])} ${f1(j.S[0])} ${f1(j.S[1])}" class="${cls}" stroke-width="13"/>`;
  if(fr)s+=L(add(j.S,[-12,0]),add(j.S,[12,0]),cls,9)+L(add(j.H,[-7,0]),add(j.H,[7,0]),cls,11);
  s+=L(j.S,j.N,cls,7)+C(j.head,10,cls+" fill");
  if(!fr)s+=grp(near,i=>j.legs[i]?leg(j.legs[i]):"");
  s+=grp(near,i=>j.arms[i]?arm(j.arms[i]):"");
  return s;
}
function draw(ex,P){
  const j=joints(ex,P);
  return FLOOR+(ex.back?ex.back(j):"")+body(j,ex,"fg")+(ex.fore?ex.fore(j):"");
}
/* Bildausschnitt: auf die Bewegung zoomen */
const VB={};
function vbox(ex,k,big){
  const key=k+(big?"b":"");if(VB[key])return VB[key];
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const pt=p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])};
  for(let i=0;i<=8;i++){const j=joints(ex,pose(ex,i/8));[j.H,j.S].forEach(pt);pt(add(j.head,[-11,-11]));pt(add(j.head,[11,11]));
    j.arms.forEach(a=>a.forEach(pt));j.legs.forEach(l=>l.forEach(pt))}
  (ex.box||[]).forEach(pt);
  if(y1>128)y1=Math.max(y1,152);
  const pad=big?16:7;let w=x1-x0+pad*2,h=y1-y0+pad*2,cx=(x0+x1)/2,cy=(y0+y1)/2;
  if(big){w=Math.max(w,h*1.25)}else{w=h=Math.max(w,h)}
  return VB[key]=`${f1(cx-w/2)} ${f1(cy-h/2)} ${f1(w)} ${f1(h)}`;
}

/* ---------- Übungen ---------- */
const sideL=(a,b)=>[{to:a},{to:b}];
const SEAT={legs:[{p:[[84,118],[82,150]]},{p:[[116,118],[118,150]]}]};
const seatBack=j=>R(83,36,34,74)+R(72,108,56,8,"eqf2")+L([100,116],[100,150]);
const EXS={
hack:{n:"Hackenschmidt-Kniebeuge",m:"Quadrizeps, Po",
 A:{hip:[95,84],t:-8,legs:sideL([100,148],[100,148]),arms:[{a:40,f:190},{a:40,f:190}]},
 B:{hip:[80,119],t:-16,legs:sideL([100,148],[100,148]),arms:[{a:40,f:190},{a:40,f:190}]},
 back:j=>L([62,10],[88,150],"eq",4)+L([54,14],[80,154],"eq",2)+L(add(j.H,[-j.u[1]*-9,j.u[0]*-9]),add(j.S,[j.u[1]*9,-j.u[0]*9]),"pad",8)+C(add(j.S,[3,-2]),5,"pad2")+L([86,149],[126,141],"eq",5),
 box:[[62,10]],
 s:["Rücken und Po fest ans Polster, die Schulterpolster liegen auf den Schultern. Füße schulterbreit mittig auf die Plattform.","Langsam runter, bis die Oberschenkel mindestens waagerecht sind. Die Knie zeigen in Richtung Zehen.","Über die ganze Fußsohle kraftvoll hochdrücken, oben die Knie nicht ganz durchstrecken."],
 tip:"Fersen bleiben unten, Knie nicht nach innen fallen lassen."},
incl:{n:"Schrägbankdrücken (Maschine)",m:"obere Brust, vordere Schulter, Trizeps",
 A:{hip:[80,108],t:-25,legs:sideL([116,148],[116,148]),arms:[{a:-40,f:135},{a:-40,f:135}]},
 B:{hip:[80,108],t:-25,legs:sideL([116,148],[116,148]),arms:[{a:112,f:118},{a:112,f:118}]},
 back:j=>L([44,50],[72,116],"pad",9)+L([66,116],[98,116],"pad",8)+L([82,120],[82,150],"eq",4)+L([150,150],[150,20],"eq",4)+L([150,30],hand(j),"eq",3),
 fore:j=>{const h=hand(j),v=nrm([150-h[0],30-h[1]]);return L(add(h,rot(v,90),-7),add(h,rot(v,90),7),"wt",5)},
 box:[[44,50],[150,30]],
 s:["Sitz so einstellen, dass die Griffe etwa auf Höhe der oberen Brust sind.","Schulterblätter zusammen und nach unten ziehen, Brust raus.","Griffe nach vorne-oben drücken, bis die Arme fast gestreckt sind. Kontrolliert zurück, bis du eine Dehnung in der Brust spürst."],
 tip:"Ellbogen etwa 45° vom Körper weg, nicht ganz zur Seite."},
lat:{n:"Breiter Latzug",m:"Latissimus, oberer Rücken, Bizeps",front:1,
 A:{hip:[100,112],hn:0,legs:SEAT.legs,arms:[{a:155,f:168},{a:155,f:168}]},
 B:{hip:[100,112],hn:-8,legs:SEAT.legs,arms:[{a:62,f:176},{a:62,f:176}]},
 back:j=>R(72,110,56,8,"eqf2")+L([100,118],[100,150])+L([78,121],[122,121],"pad",7)+C([100,-28],6,"eq")+L([100,-22],[100,(hand(j,0)[1])],"cb"),
 fore:j=>L(add(hand(j,0),[-10,0]),add(hand(j,1),[10,0]),"wt",4)+L(add(hand(j,0),[-10,0]),add(hand(j,0),[-14,4]),"wt",4)+L(add(hand(j,1),[10,0]),add(hand(j,1),[14,4]),"wt",4),
 box:[[100,-30],[52,0],[148,0]],
 s:["Knie unter das Polster klemmen, Stange etwas breiter als schulterbreit greifen.","Leicht zurücklehnen, Brust raus.","Stange zur oberen Brust ziehen – die Ellbogen gehen nach unten und hinten.","Langsam nach oben lassen, bis die Arme gestreckt sind."],
 tip:"Aus dem Rücken ziehen, nicht mit Schwung aus dem Oberkörper."},
prea:{n:"Preacher Curls",m:"Bizeps",
 A:{hip:[70,108],t:22,hn:10,legs:sideL([100,148],[100,148]),arms:[{a:52,f:62},{a:52,f:62}]},
 B:{hip:[70,108],t:22,hn:10,legs:sideL([100,148],[100,148]),arms:[{a:52,f:168},{a:52,f:168}]},
 back:j=>L([88,78],[114,99],"pad",9)+L([106,98],[106,150],"eq",4)+L([94,150],[118,150],"eq",4)+L([56,112],[84,112],"pad",8)+L([70,116],[70,150],"eq",4),
 fore:j=>C(hand(j),7,"wtf")+C(hand(j),2.5,"hole"),
 s:["Oberarme komplett aufs Polster legen, die Achseln an der oberen Kante.","Gewicht hochcurlen, bis die Unterarme fast senkrecht stehen.","Langsam ablassen, bis die Arme fast gestreckt sind – unten nicht ins Gelenk fallen lassen."],
 tip:"Oberarme bleiben liegen, kein Schwung."},
side:{n:"Seitheben",m:"seitliche Schulter",front:1,
 A:{hip:[100,82],legs:sideL([93,148],[107,148]),arms:[{a:10,f:12},{a:10,f:12}]},
 B:{hip:[100,82],legs:sideL([93,148],[107,148]),arms:[{a:84,f:96},{a:84,f:96}]},
 fore:j=>db(hand(j,0),90,13)+db(hand(j,1),90,13),
 s:["Aufrecht stehen, Gewichte neben dem Körper, Ellbogen leicht gebeugt.","Arme seitlich bis etwa Schulterhöhe heben – die Ellbogen führen.","Kurz halten, langsam wieder absenken."],
 tip:"Schultern unten lassen (nicht zu den Ohren ziehen), kein Schwung."},
legr:{n:"Bauch: Beinheben",m:"unterer Bauch, Hüftbeuger",
 A:{hip:[100,140],t:-90,hn:-8,legs:[{a:90,f:90},{a:90,f:90}],arms:[{a:88,f:88},{a:88,f:88}]},
 B:{hip:[100,140],t:-90,hn:-14,legs:[{a:174,f:178},{a:174,f:178}],arms:[{a:88,f:88},{a:88,f:88}]},
 back:j=>L([30,149],[175,149],"pad",5),
 s:["Auf den Rücken legen, Arme neben dem Körper, unterer Rücken am Boden.","Die gestreckten Beine langsam bis senkrecht heben.","Langsam wieder absenken und kurz über dem Boden stoppen."],
 tip:"Der untere Rücken bleibt am Boden – wenn er hohl wird, Knie leicht beugen. Geht auch hängend an der Stange."},
back:{n:"Back Extensions",m:"unterer Rücken, Po, hintere Oberschenkel",rel:1,
 A:{hip:[100,95],t:116,hn:20,legs:sideL([56,142],[56,142]),arms:[{a:30,f:150},{a:30,f:150}]},
 B:{hip:[100,95],t:48,hn:0,legs:sideL([56,142],[56,142]),arms:[{a:30,f:150},{a:30,f:150}]},
 back:j=>L([86,108],[108,90],"pad",10)+L([97,104],[74,150],"eq",4)+L([66,150],[42,132],"eq",4)+C([50,136],5,"pad2"),
 s:["Hüfte so aufs Polster, dass du dich frei nach vorne beugen kannst. Füße fest unter die Rolle.","Arme vor der Brust kreuzen und mit geradem Rücken nach unten beugen.","Aus Po und unterem Rücken hochkommen, bis der Körper eine Linie bildet."],
 tip:"Oben nicht ins Hohlkreuz überstrecken."},
ohp:{n:"Schulterdrücken",m:"Schultern, Trizeps",front:1,
 A:{hip:[100,112],legs:SEAT.legs,arms:[{a:96,f:178},{a:96,f:178}]},
 B:{hip:[100,112],legs:SEAT.legs,arms:[{a:160,f:172},{a:160,f:172}]},
 back:seatBack,fore:j=>db(hand(j,0),0,13)+db(hand(j,1),0,13),box:[[100,-20]],
 s:["Sitzend oder stehend: Gewichte auf Schulterhöhe, Ellbogen unter den Händen.","Gerade nach oben drücken, bis die Arme fast gestreckt sind.","Kontrolliert zurück auf Schulterhöhe."],
 tip:"Bauch fest, kein Hohlkreuz."},
row:{n:"Rudern am Kabelzug",m:"mittlerer Rücken, Latissimus, Bizeps",
 A:{hip:[70,124],t:14,hn:6,legs:sideL([128,128],[128,128]),arms:[{a:82,f:86},{a:82,f:86}]},
 B:{hip:[70,124],t:-6,hn:0,legs:sideL([128,128],[128,128]),arms:[{a:-48,f:92},{a:-48,f:92}]},
 back:j=>L([46,132],[96,132],"pad",8)+L([70,136],[70,150],"eq",4)+L([136,108],[132,146],"pad",6)+L(hand(j),[180,124],"cb")+R(176,96,16,54,"eqf2")+C([180,124],4,"eq"),
 fore:j=>L(add(hand(j),[0,-7]),add(hand(j),[0,7]),"wt",5),
 box:[[186,120]],
 s:["Aufrecht sitzen, Füße gegen die Platte, Knie leicht gebeugt.","Griff zum Bauch ziehen, Ellbogen eng am Körper nach hinten.","Schulterblätter am Ende zusammendrücken, dann die Arme langsam wieder nach vorne."],
 tip:"Oberkörper bleibt ruhig – nicht mit Schwung nach hinten kippen."},
ohe:{n:"Overhead Extensions",m:"Trizeps (v. a. langer Kopf)",
 A:{hip:[100,84],legs:sideL([104,148],[96,148]),arms:[{a:166,f:-30},{a:166,f:-30}]},
 B:{hip:[100,84],legs:sideL([104,148],[96,148]),arms:[{a:166,f:-186},{a:166,f:-186}]},
 fore:j=>{const a=j.arms[0],v=nrm([a[2][0]-a[1][0],a[2][1]-a[1][1]]);return db(add(hand(j),v,4),Math.atan2(v[1],v[0])/D,14)},
 s:["Gewicht (Kurzhantel oder Seil) mit beiden Händen über den Kopf.","Die Oberarme bleiben neben dem Kopf – nur die Unterarme senken sich hinter den Kopf.","Wieder strecken, bis die Arme gerade sind."],
 tip:"Ellbogen zeigen nach vorne/oben, nicht weit nach außen."},
legx:{n:"Beinstrecker (Maschine)",m:"Quadrizeps",
 A:{hip:[80,108],t:-12,legs:[{a:88,f:8},{a:88,f:8}],arms:[{a:12,f:24},{a:12,f:24}]},
 B:{hip:[80,108],t:-12,legs:[{a:88,f:84},{a:88,f:84}],arms:[{a:12,f:24},{a:12,f:24}]},
 back:j=>L([60,60],[70,110],"pad",9)+L([64,115],[112,115],"pad",8)+L([84,119],[84,150],"eq",4)+C([113,111],3,"eq")+L([113,111],add(j.legs[0][2],[0,0]),"eq",3),
 fore:j=>{const l=j.legs[0],v=nrm([l[2][0]-l[1][0],l[2][1]-l[1][1]]);return C(add(add(l[2],v,-4),rot(v,-90),6),5.5,"pad2")},
 s:["Rücken ans Polster, Knie auf Höhe des Drehpunkts, die Rolle vorne an den Unterschenkeln über den Füßen.","Beine strecken, oben kurz halten und den Oberschenkel anspannen.","Langsam wieder absenken."],
 tip:"Gesäß bleibt im Sitz, an den Griffen festhalten."},
plank:{n:"Bauch: Plank",m:"gesamter Rumpf",T:3600,
 A:{hip:[95,129],t:78,hn:12,legs:sideL([31,146],[31,146]),arms:[{a:0,f:90},{a:0,f:90}]},
 B:{hip:[95,126],t:79,hn:12,legs:sideL([31,146],[31,146]),arms:[{a:0,f:90},{a:0,f:90}]},
 back:j=>L([10,151],[185,151],"pad",4),
 s:["Unterarme unter den Schultern, Beine gestreckt, auf den Zehen.","Der Körper bildet eine gerade Linie vom Kopf bis zu den Fersen.","Bauch und Po fest anspannen, ruhig weiteratmen und halten."],
 tip:"Hüfte nicht durchhängen lassen und nicht hochschieben. Steigern über die Zeit – oder als Alternative Sit-ups."},
bss:{n:"Bulgarian Split Squats",m:"Quadrizeps, Po",
 A:{hip:[100,84],t:6,legs:[{to:[122,148]},{to:[52,104]}],arms:[{a:-4,f:-2},{a:-4,f:-2}]},
 B:{hip:[94,113],t:14,legs:[{to:[122,148]},{to:[52,104]}],arms:[{a:-4,f:-2},{a:-4,f:-2}]},
 back:j=>L([22,110],[62,110],"pad",8)+L([28,114],[28,150],"eq",4)+L([56,114],[56,150],"eq",4),
 fore:j=>db(hand(j),90,13),box:[[22,110]],
 s:["Hinteren Fuß mit dem Spann auf eine Bank legen, der vordere Fuß steht gut einen großen Schritt davor.","Gerade nach unten absenken, bis das hintere Knie fast den Boden berührt.","Über die vordere Ferse wieder hochdrücken."],
 tip:"Vorderes Knie zeigt in Richtung Zehen. Den Oberkörper leicht nach vorne zu neigen ist okay."},
bench:{n:"Flachbankdrücken (Langhantel)",m:"Brust, vordere Schulter, Trizeps",
 A:{hip:[112,112],t:-90,legs:sideL([148,148],[148,148]),arms:[{a:30,f:176},{a:30,f:176}]},
 B:{hip:[112,112],t:-90,legs:sideL([148,148],[148,148]),arms:[{a:176,f:180},{a:176,f:180}]},
 back:j=>L([34,121],[128,121],"pad",8)+L([58,125],[58,150],"eq",4)+L([116,125],[116,150],"eq",4)+L([42,150],[42,52],"eq",4)+L([36,60],[50,60],"eq",4),
 fore:j=>C(hand(j),11,"wtf")+C(hand(j),3,"hole"),box:[[36,52]],
 s:["Auf die Bank legen, Augen unter der Stange, Füße fest am Boden.","Schulterblätter zusammenziehen, Stange etwas breiter als schulterbreit greifen.","Stange kontrolliert zur unteren Brust senken, dann nach oben drücken."],
 tip:"Ellbogen nicht ganz zur Seite, Po bleibt auf der Bank. Bei schwerem Gewicht mit Sicherung oder Partner."},
fly:{n:"Butterfly",m:"Brust",front:1,
 A:{hip:[100,112],legs:SEAT.legs,arms:[{p:[[62,68],[60,42]]},{p:[[138,68],[140,42]]}]},
 B:{hip:[100,112],legs:SEAT.legs,arms:[{p:[[84,72],[92,46]]},{p:[[116,72],[108,46]]}]},
 back:seatBack,fore:j=>L(add(j.arms[0][1],[0,4]),add(j.arms[0][2],[0,-4]),"pad2",9)+L(add(j.arms[1][1],[0,4]),add(j.arms[1][2],[0,-4]),"pad2",9),
 s:["Sitz so einstellen, dass die Griffe auf Brusthöhe sind, Rücken ans Polster.","Die Arme leicht gebeugt in einem Bogen vor der Brust zusammenführen.","Kurz anspannen, dann langsam zurück, bis du eine Dehnung in der Brust spürst."],
 tip:"Schultern bleiben unten und hinten."},
pallof:{n:"Bauch: Pallof Press",m:"Rumpf, seitlicher Bauch",T:3400,
 A:{hip:[100,83],legs:sideL([106,148],[94,148]),arms:[{a:-28,f:112},{a:-28,f:112}]},
 B:{hip:[100,83],legs:sideL([106,148],[94,148]),arms:[{a:84,f:88},{a:84,f:88}]},
 back:j=>R(22,24,14,126,"eqf2")+C([36,58],4,"eq")+`<line x1="36" y1="58" x2="${f1(hand(j)[0])}" y2="${f1(hand(j)[1])}" class="cb" stroke-dasharray="3 3"/>`,
 fore:j=>C(hand(j),5,"wtf"),
 box:[[22,24]],
 s:["Seitlich zum Kabelzug stellen, Griff auf Brusthöhe mit beiden Händen an die Brust.","Arme gerade nach vorne strecken – das Kabel zieht dich zur Seite, du hältst dagegen.","2 Sekunden halten, zurück zur Brust. Danach Seite wechseln."],
 tip:"Hüfte und Schultern bleiben gerade, nicht mitdrehen."},
push:{n:"Trizeps Pushdown",m:"Trizeps",
 A:{hip:[96,84],t:10,hn:12,legs:sideL([102,148],[94,148]),arms:[{a:-8,f:148},{a:-8,f:148}]},
 B:{hip:[96,84],t:10,hn:12,legs:sideL([102,148],[94,148]),arms:[{a:-8,f:4},{a:-8,f:4}]},
 back:j=>R(146,-22,16,172,"eqf2")+C([146,-6],4,"eq")+L([146,-6],add(hand(j),[0,-6]),"cb"),
 fore:j=>L(add(hand(j),[0,-6]),add(hand(j),[-3,6]),"wt",4)+L(add(hand(j),[0,-6]),add(hand(j),[4,6]),"wt",4),
 box:[[150,-10]],
 s:["Vor den Kabelzug stellen, Griff oder Seil oben greifen.","Oberarme eng am Körper fixieren.","Nur die Unterarme nach unten strecken, unten kurz anspannen, langsam zurück."],
 tip:"Die Ellbogen wandern nicht nach vorne."},
hammer:{n:"Hammer Curls",m:"Bizeps, Unterarme",
 A:{hip:[100,84],legs:sideL([104,148],[96,148]),arms:[{a:-3,f:2},{a:-3,f:2}]},
 B:{hip:[100,84],legs:sideL([104,148],[96,148]),arms:[{a:-3,f:152},{a:-3,f:152}]},
 fore:j=>{const a=j.arms[0],v=nrm([a[2][0]-a[1][0],a[2][1]-a[1][1]]);return db(hand(j),Math.atan2(v[1],v[0])/D+90,14)},
 s:["Kurzhanteln neutral greifen – die Daumen zeigen nach vorne.","Oberarme bleiben am Körper, die Hanteln Richtung Schulter curlen.","Langsam wieder ablassen."],
 tip:"Kein Schwung aus dem Rücken."}
};
/* Mobi */
const MOBI=[
{k:"m1",n:"Katze-Kuh",d:"8–10 langsame Wiederholungen",T:4400,
 A:{hip:[70,101],t:90,c:8,hn:-28,legs:[{p:[[70,146],[38,147]]},{p:[[70,146],[38,147]]}],arms:[{a:0,f:0},{a:0,f:0}]},
 B:{hip:[70,104],t:90,c:-10,hn:50,legs:[{p:[[70,146],[38,147]]},{p:[[70,146],[38,147]]}],arms:[{a:0,f:0},{a:0,f:0}]},
 back:j=>L([20,151],[150,151],"pad",4),
 s:["Vierfüßlerstand: Hände unter den Schultern, Knie unter der Hüfte.","Ausatmen: Rücken rund machen, Kinn zur Brust.","Einatmen: Rücken sanft durchhängen lassen, Blick nach vorne."]},
{k:"m2",n:"Hüftbeuger-Dehnung",d:"30–45 s pro Seite",T:4200,
 A:{hip:[86,104],t:0,legs:[{to:[130,148]},{p:[[72,146],[40,147]]}],arms:[{a:8,f:18},{a:8,f:18}]},
 B:{hip:[100,109],t:-5,legs:[{to:[130,148]},{p:[[72,146],[40,147]]}],arms:[{a:8,f:18},{a:8,f:18}]},
 back:j=>L([60,151],[86,151],"pad",5),
 s:["Kniestand: ein Knie am Boden (Polster drunter), der andere Fuß steht vorne.","Po anspannen und die Hüfte langsam nach vorne schieben, bis es vorne an der Hüfte des hinteren Beins zieht.","Oberkörper aufrecht, nicht ins Hohlkreuz."]},
{k:"m3",n:"90/90 Scheibenwischer",d:"8–10 pro Seite",front:1,T:4400,
 A:{hip:[100,138],legs:[{p:[[66,132],[78,147]]},{p:[[86,126],[122,147]]}],arms:[{a:28,f:30},{a:28,f:30}]},
 M:{hip:[100,138],legs:[{p:[[84,106],[78,147]]},{p:[[116,106],[122,147]]}],arms:[{a:28,f:30},{a:28,f:30}]},
 B:{hip:[100,138],legs:[{p:[[114,126],[78,147]]},{p:[[134,132],[122,147]]}],arms:[{a:28,f:30},{a:28,f:30}]},
 back:j=>L([40,151],[160,151],"pad",4),
 s:["Aufrecht sitzen, Hände hinter dem Körper abstützen, Füße weiter als hüftbreit aufgestellt.","Beide Knie langsam zur einen Seite sinken lassen, dann zur anderen.","Oberkörper bleibt aufrecht – die Bewegung kommt aus der Hüfte."]},
{k:"m4",n:"World's Greatest Stretch",d:"5 pro Seite",T:4000,
 A:{hip:[85,115],t:55,hn:20,legs:[{to:[125,148]},{to:[22,147]}],arms:[{a:4,f:4},{a:4,f:4}]},
 B:{hip:[85,115],t:55,hn:-70,legs:[{to:[125,148]},{to:[22,147]}],arms:[{a:178,f:180},{a:4,f:4}]},
 s:["Großer Ausfallschritt, die Hand auf der Innenseite des vorderen Fußes abstellen.","Den anderen Arm zur Decke aufdrehen und mit dem Blick folgen.","Kurz halten, zurück und wiederholen."]},
{k:"m5",n:"Glute Bridge",d:"10–12 Wiederholungen",T:3400,
 A:{hip:[98,140],sh:[54,142],legs:sideL([128,148],[128,148]),arms:[{p:[[68,146],[88,146]]},{p:[[68,146],[88,146]]}]},
 B:{hip:[98,110],sh:[54,140],legs:sideL([128,148],[128,148]),arms:[{p:[[68,146],[88,146]]},{p:[[68,146],[88,146]]}]},
 back:j=>L([20,151],[150,151],"pad",4),
 s:["Auf den Rücken legen, Füße hüftbreit aufstellen.","Po anspannen und die Hüfte hochschieben, bis Knie, Hüfte und Schultern eine Linie bilden.","Oben 2 Sekunden halten, langsam absenken."]},
{k:"m6",n:"Kosaken-Squat",d:"6–8 pro Seite",front:1,T:4400,
 A:{hip:[78,118],legs:[{to:[50,148],d:1},{to:[150,148],d:-1}],arms:[{a:22,f:212},{a:22,f:212}]},
 M:{hip:[100,94],legs:[{to:[50,148],d:1},{to:[150,148],d:-1}],arms:[{a:22,f:212},{a:22,f:212}]},
 B:{hip:[122,118],legs:[{to:[50,148],d:1},{to:[150,148],d:-1}],arms:[{a:22,f:212},{a:22,f:212}]},
 s:["Breiter Stand, Fußspitzen leicht nach außen.","Zur Seite in ein Bein absinken, das andere Bein bleibt gestreckt.","Über die Mitte zur anderen Seite wechseln. Die Ferse des gebeugten Beins bleibt am Boden."]}
];
const ALLX=Object.assign({},EXS);MOBI.forEach(m=>ALLX[m.k]=m);
window.__UEBUNGEN={EXS,MOBI,draw,pose,vbox};

/* ---------- Animation ---------- */
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
function svg(k,big){const ex=ALLX[k];return`<svg class="ua" data-k="${k}" viewBox="${vbox(ex,k,big)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>`}
const t0=performance.now();
function frame(now){
  document.querySelectorAll("svg.ua").forEach(el=>{
    const ex=ALLX[el.dataset.k];if(!ex)return;
    if(el.offsetParent===null&&!el.closest(".ua-sheet"))return;
    const T=ex.T||3000,x=RM?0.5:((now-t0)%T)/T;
    let p=(1-Math.cos(2*Math.PI*x))/2;p=p*p*(3-2*p);
    el.innerHTML=draw(ex,pose(ex,p));
  });
  requestAnimationFrame(frame);
}

/* ---------- Styles ---------- */
const st=document.createElement("style");
st.textContent=`
svg.ua{display:block;width:100%;height:auto;overflow:hidden}
svg.ua .fg{fill:none;stroke:var(--ink);stroke-linecap:round;stroke-linejoin:round}
svg.ua .fg.fill{fill:var(--ink);stroke:none}
svg.ua .farg{opacity:.4}
svg.ua .gr{stroke:var(--line);stroke-width:3;stroke-linecap:round}
svg.ua .eq{fill:none;stroke:var(--mut);stroke-width:3;stroke-linecap:round;opacity:.6}
svg.ua .eqf{fill:var(--mut);opacity:.22}
svg.ua .eqf2{fill:var(--mut);opacity:.4}
svg.ua .pad{stroke:var(--mut);stroke-linecap:round;opacity:.5}
svg.ua .pad2{fill:var(--mut);stroke:var(--mut);stroke-linecap:round;opacity:.75}
svg.ua .cb{stroke:var(--mut);stroke-width:1.5;opacity:.9}
svg.ua .wt{stroke:var(--u,var(--acc));stroke-linecap:round}
svg.ua .wtf{fill:var(--u,var(--acc))}
svg.ua .hole{fill:var(--soft)}
svg.ua .lbl{font:600 11px Barlow,sans-serif;fill:var(--mut)}
.ex.has-ua{grid-template-columns:64px minmax(0,1fr) auto;grid-template-areas:"ua nm nm" "kg kg sets" "ls ls ls"}
.ua-th{grid-area:ua;width:64px;height:64px;padding:2px;border:1.5px solid var(--line);border-radius:14px;background:var(--soft);overflow:hidden;align-self:start}
.ua-th svg{width:100%;height:100%}
.ua-more{display:inline-block;margin-top:2px;padding:0;border:0;background:none;color:var(--u,var(--acc));font-size:14px;font-weight:600}
.ua-bg{position:fixed;inset:0;z-index:50;background:#0b0f1c99;display:flex;align-items:flex-end;justify-content:center;animation:uaf .2s}
.ua-sheet{position:relative;background:var(--card);color:var(--ink);width:100%;max-width:560px;max-height:88vh;overflow:auto;border-radius:22px 22px 0 0;padding:18px 18px calc(22px + env(safe-area-inset-bottom));animation:uas .25s ease-out}
.ua-sheet h3{font-size:26px;margin:0 40px 2px 0}
.ua-sheet .ua-sub{color:var(--mut);font-size:14px;margin:0 0 10px}
.ua-big{background:var(--soft);border-radius:16px;padding:8px;margin-bottom:12px}
.ua-big svg{max-height:260px;margin:0 auto}
.ua-sheet ol{margin:0 0 10px;padding-left:22px}.ua-sheet li{margin-bottom:6px}
.ua-tip{background:color-mix(in srgb,var(--acc) 12%,transparent);border-radius:12px;padding:10px 12px;font-size:15px}
.ua-x{position:absolute;right:14px;top:12px;width:40px;height:40px;border-radius:50%;border:0;background:var(--soft);font-size:22px;line-height:1}
.ua-mlist{list-style:none;padding:0!important;margin:0 0 14px}
.ua-mlist>li{display:grid;grid-template-columns:88px minmax(0,1fr);gap:4px 12px;padding:10px 0;border-bottom:1px solid var(--line);align-items:start}
.ua-mlist .ua-th{grid-area:auto;width:88px;height:88px}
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
  openSheet(`<h3>${esc(name||x.n)}</h3><p class="ua-sub">Trainiert: ${esc(x.m)}</p><div class="ua-big">${svg(k,1)}</div>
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
  const h=[...document.querySelectorAll("body *")].find(e=>e.children.length===0&&/Mobi-Routine am Morgen abhaken/.test(e.textContent));
  if(h)h.textContent="Zweite Reihe: Mobi antippen – Übungen ansehen und abhaken.";
}
const cardEl=document.getElementById("card");
new MutationObserver(()=>decorate()).observe(cardEl||document.body,{childList:true});
decorate();requestAnimationFrame(frame);
})();
