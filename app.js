{
// Tagesübersicht, Kalender, Ziele und Aussehen. Das Training steckt in training.js (window.TR).
const $=i=>document.getElementById(i);
const PH=[["tal","Tal","Aniket Doele","https://unsplash.com/photos/M6XC789HLe8"],["gipfel","Gipfel bei Nacht","Pexels","https://www.pexels.com/photo/photo-of-snow-capped-mountain-during-evening-2440024/"],["dolomiten","Dolomiten","Unsplash","https://unsplash.com/photos/yrwpJwDNSHE"],["steg","Steg am Abend","Unsplash","https://unsplash.com/photos/ces8_Bo7bhQ"],["see","Bergsee","Peter Thomas","https://unsplash.com/photos/Dxod5pdRtsk"],["brandung","Brandung","Nattu Adnan","https://unsplash.com/photos/Ai2TRdvI6gM"],["duenen","Dünen","David Emrich","https://unsplash.com/photos/A9mr3TPoj0k"],["canyon","Canyon","Ashim D’Silva","https://unsplash.com/photos/WeYamle9fDM"]];
const NAMES=["Basislager","Kompass","Gipfelbuch","Kommandobrücke","Heimathafen"];
const VIEWS=["heute","kalender","ziele","training"];
const IC={T:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',G:'<svg viewBox="0 0 24 24"><path d="M5 21V4M5 5h13l-3 4 3 4H5"/></svg>'};
const WD=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],MO=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const p2=n=>String(n).padStart(2,"0"),ds=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split("-").map(Number);return new Date(a,b-1,c)};
const today=()=>ds(new Date()),addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const long=s=>{const d=pd(s);return WD[d.getDay()]+", "+d.getDate()+". "+MO[d.getMonth()]};
const short=s=>s===today()?"Heute":s===addD(today(),1)?"Morgen":WD[pd(s).getDay()].slice(0,2)+", "+pd(s).getDate()+"."+(pd(s).getMonth()+1)+".";
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const copy=o=>JSON.parse(JSON.stringify(o));

let D={events:{},goals:{},home:{}},view="heute",day=today(),ym=today().slice(0,7),editE=null,editG=null,db=null,mode="load";

/* Speichern: jede Änderung geht einzeln in die Datenbank, Fehler werden wiederholt */
const Q={},pend=new Map(),LS="basislager-v1";let busy=false,tm;
const okTxt=()=>mode==="db"?"Gespeichert in deinem Konto, auf Handy und PC gleich.":"Nur in diesem Browser gespeichert.";
const say=t=>$("st2").textContent=t;
function put(path,data){const[c,id]=path.split("/");
  if(c==="meta")D.home=data;else if(data)D[c][id]=data;else delete D[c][id];
  Q[path]=data?copy(data):null;pend.set(path,Q[path]);clearTimeout(tm);tm=setTimeout(flush,300);say("Speichert …");draw()}
async function flush(){if(busy)return;busy=true;let err=false;
  for(const p of Object.keys(Q)){const d=Q[p];delete Q[p];
    try{if(mode==="local")localStorage.setItem(LS,JSON.stringify(D));else if(d)await db.doc(p).set(d);else await db.doc(p).delete();if(!(p in Q))pend.delete(p)}
    catch(e){err=true;if(!(p in Q))Q[p]=d}}
  busy=false;if(Object.keys(Q).length)tm=setTimeout(flush,err?3000:200);
  say(err?"Speichern hat nicht geklappt, neuer Versuch läuft …":okTxt())}

/* Was steht an einem Tag an? */
const onDay=(e,d)=>e.date===d||(e.rep==="w"&&d>e.date&&pd(d).getDay()===pd(e.date).getDay()&&!(e.skip||[]).includes(d));
const isOn=(e,d)=>onDay(e,d)&&!(e.skip||[]).includes(d);
function items(d){const o=[];
  for(const id in D.events){const e=D.events[id];if(isOn(e,d))o.push({k:"T",l:IC.T,id,t:e.title,s:[e.time?e.time+" Uhr":"",e.rep?"jede Woche":"",e.note].filter(Boolean).join(" · "),o:e.time||"00",ev:e})}
  for(const id in D.goals){const g=D.goals[id];if(g.due===d&&!g.done)o.push({k:"G",l:IC.G,t:g.title,s:"Ziel fällig",o:"zz"})}
  const u=window.TR?.info(d);if(u)o.push({k:u.unit,l:u.unit,t:"Einheit "+u.unit,s:u.state==="done"?"Training erledigt":u.state==="part"?"Training angefangen":"Training: "+u.name,o:"zy",plan:u.state==="plan",tr:1});
  return o.sort((a,b)=>a.o<b.o?-1:a.o>b.o?1:0)}
const li=(i,pre)=>`<li><span class="k k${i.k}">${i.l}</span><div><b>${esc(i.t)}</b><small>${esc([pre,i.s].filter(Boolean).join(" · "))}</small></div>`;
const prog=g=>{const s=g.steps||[];return g.done?100:s.length?Math.round(s.filter(x=>x.d).length/s.length*100):0};
const goalIds=()=>Object.keys(D.goals).sort((a,b)=>{const x=D.goals[a],y=D.goals[b];return(!!x.done-!!y.done)||((x.due||"9999")<(y.due||"9999")?-1:(x.due||"9999")>(y.due||"9999")?1:a<b?-1:1)});

function drawHome(){const n=new Date(),h=n.getHours(),t=today();
  $("name").textContent=D.home.name||NAMES[0];
  $("hello").textContent=(h<5?"Gute Nacht":h<11?"Guten Morgen":h<18?"Hallo":"Guten Abend")+". "+long(t)+".";
  const a=items(t);$("hToday").innerHTML=a.length?a.map(i=>li(i)+"</li>").join(""):'<li class="none">Heute steht nichts an.</li>';
  const u=window.TR?.info(t);$("hTrain").textContent=u&&u.state!=="done"?"Einheit "+u.unit+(u.state==="part"?" weitermachen":" starten"):"Training öffnen";
  const m=!!window.TR?.mobi(t);$("hMobi").textContent=m?"✓ Mobi gemacht":"Mobi abhaken";$("hMobi").setAttribute("aria-pressed",m);
  const w=[];for(let i=1;i<8;i++){const d=addD(t,i);items(d).forEach(x=>w.push(li(x,short(d))+"</li>"))}
  $("hWeek").innerHTML=w.join("")||'<li class="none">Die nächsten Tage sind frei.</li>';
}

function drawCal(){const[y,m]=ym.split("-").map(Number),f=new Date(y,m-1,1),st=addD(ds(f),-((f.getDay()+6)%7)),t=today();
  const rows=Math.ceil(((f.getDay()+6)%7+new Date(y,m,0).getDate())/7);
  $("mTitle").textContent=MO[m-1]+" "+y;
  $("mg").innerHTML=["Mo","Di","Mi","Do","Fr","Sa","So"].map(x=>`<span>${x}</span>`).join("")+[...Array(rows*7)].map((_,i)=>{const d=addD(st,i),a=items(d);
    return`<button class="dc${d.slice(0,7)!==ym?" out":""}${d===t?" now":""}" data-act="day" data-v="${d}" aria-pressed="${d===day}" aria-label="${long(d)}${a.length?": "+esc(a.map(x=>x.t).join(", ")):""}"><span class="no">${pd(d).getDate()}</span><span class="evs">${a.slice(0,3).map(x=>`<span class="ev k${x.k}${x.plan?" plan":""}">${esc(x.t)}</span>`).join("")}${a.length>3?`<span class="more">+${a.length-3}</span>`:""}</span></button>`}).join("");
  $("dTitle").textContent=long(day);
  const a=items(day);
  $("dList").innerHTML=a.length?a.map(i=>li(i)+(i.ev?`<div class="bt"><button class="lnk" data-act="eedit" data-v="${esc(i.id)}">Bearbeiten</button>${i.ev.rep?`<button class="lnk" data-act="eskip" data-v="${esc(i.id)}">Nur diesen Tag streichen</button>`:""}<button class="lnk" data-act="edel" data-sure data-v="${esc(i.id)}">${i.ev.rep?"Ganze Serie löschen":"Löschen"}</button></div>`:i.tr?`<div class="bt"><button class="lnk" data-act="topen">Training ansehen</button></div>`:"")+"</li>").join(""):'<li class="none">Nichts eingetragen.</li>'}

function drawGoals(){const f=document.activeElement,keep=f?.dataset?.step!==undefined?{id:f.dataset.step,v:f.value,s:f.selectionStart}:null,dr={};
  document.querySelectorAll("[data-step]").forEach(e=>dr[e.dataset.step]=e.value);
  const ids=goalIds();
  $("gs").innerHTML=ids.length?ids.map(i=>{const g=D.goals[i],p=prog(g),late=g.due&&!g.done&&g.due<today();
    return`<section data-goal="${esc(i)}" class="p g${g.done?" fin2":""}"><h2>${esc(g.title)}</h2><p class="m${late?" late":""}">${esc(g.area)}${g.due?" · "+(late?"war fällig am ":"bis ")+pd(g.due).toLocaleDateString("de-DE"):""}${g.done?" · geschafft":""}</p>${g.why?`<p class="m">${esc(g.why)}</p>`:""}
    <div class="bar2" role="img" aria-label="${p} Prozent"><i style="width:${p}%"></i></div><p class="m">${(g.steps||[]).length?`${g.steps.filter(x=>x.d).length} von ${g.steps.length} Schritten`:"Noch keine Schritte. Zerleg das Ziel in kleine Teile."}</p>
    ${(g.steps||[]).map((s,n)=>`<div class="st${s.d?" on":""}"><label><input type="checkbox" data-chk="${esc(i)}" data-n="${n}"${s.d?" checked":""}><span>${esc(s.t)}</span></label><button class="lnk" data-act="sdel" data-v="${esc(i)}" data-n="${n}" aria-label="Schritt ${esc(s.t)} entfernen">✕</button></div>`).join("")}
    ${g.done?"":`<form class="add" data-sf="${esc(i)}"><input data-step="${esc(i)}" maxlength="140" autocomplete="off" placeholder="Nächster Schritt" aria-label="Nächster Schritt für ${esc(g.title)}"><button class="btn alt">Dazu</button></form>`}
    <div class="acts"><button class="btn${g.done?" alt":""}" data-act="gdone" data-v="${esc(i)}">${g.done?"Wieder öffnen":"Geschafft"}</button><button class="lnk" data-act="gedit" data-v="${esc(i)}">Bearbeiten</button><button class="lnk" data-act="gdel" data-sure data-v="${esc(i)}">Löschen</button></div></section>`}).join(""):'<section class="p"><h2>Was willst du als Erstes schaffen?</h2><p class="none">Leg dein erstes Ziel an. Mit Datum erscheint es auch im Kalender.</p></section>';
  document.querySelectorAll("[data-step]").forEach(e=>{if(dr[e.dataset.step])e.value=dr[e.dataset.step];if(keep&&e.dataset.step===keep.id){e.focus({preventScroll:true});try{e.setSelectionRange(keep.s,keep.s)}catch(x){}}})}

function drawBg(){const b=D.home.bg||"auto",i=PH.findIndex(p=>p[0]===b),n=Math.floor(Date.UTC(...today().split("-").map((x,k)=>k===1?x-1:+x))/864e5);
  const src="img/"+PH[i<0?n%PH.length:i][0]+".jpg";if($("bgimg").getAttribute("src")!==src)$("bgimg").src=src;
  $("bgs").querySelectorAll("button").forEach(e=>e.setAttribute("aria-pressed",e.dataset.v===(i<0?"auto":b)));
  if(document.activeElement!==$("n-name"))$("n-name").value=D.home.name||NAMES[0]}
function draw(){drawHome();drawCal();drawGoals();drawBg();onScroll()}
window.TRchg=()=>{if(mode!=="load"){drawHome();drawCal()}};

/* Eine Seite: Leiste markiert den sichtbaren Bereich, das Trainings-Dock erscheint nur beim Plan */
const go=id=>$(id).scrollIntoView();
function spy(){let v=VIEWS[0];for(const x of VIEWS)if($(x).getBoundingClientRect().top<innerHeight*.4)v=x;
  if(v!==view||!document.querySelector(".tabs [aria-current]")){view=v;document.querySelectorAll(".tabs a").forEach(a=>a.getAttribute("href")==="#"+v?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"))}
  const c=$("card").getBoundingClientRect();document.body.classList.toggle("tr",c.top<innerHeight*.6&&c.bottom>innerHeight*.5)}
let tick=0;const onScroll=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;spy()})};
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);
const DL=["dE","dG","dS"],openD=i=>{if(!$(i).open)$(i).showModal()},closeD=()=>DL.forEach(i=>$(i).open&&$(i).close());
DL.forEach(i=>$(i).addEventListener("click",e=>{if(e.target===$(i)&&i==="dS")$(i).close()}));

/* Suche: findet Termine, Ziele, Schritte und Übungen, sonst wird der Text neu eingetragen */
let hits=[],hi=0;
const nextOf=e=>{if(!e.rep)return e.date;for(let i=0;i<60;i++){const d=addD(today(),i);if(isOn(e,d))return d}return e.date};
function find(){const raw=$("q").value.trim(),q=raw.toLowerCase(),R=$("res");hi=0;if(!q){R.hidden=true;hits=[];return}
  const m=s=>String(s||"").toLowerCase().includes(q);hits=[];
  for(const id in D.events){const e=D.events[id];if(m(e.title)||m(e.note)){const d=nextOf(e);hits.push({k:"T",l:IC.T,t:e.title,s:long(d)+(e.time?", "+e.time+" Uhr":""),f(){ACT.day(d);go("kalender")}})}}
  for(const id in D.goals){const g=D.goals[id],s=(g.steps||[]).find(x=>m(x.t));if(m(g.title)||m(g.why)||s)hits.push({k:"G",l:IC.G,t:g.title,s:s?"Schritt: "+s.t:"Ziel, "+prog(g)+" %",f(){document.querySelector(`[data-goal="${CSS.escape(id)}"]`)?.scrollIntoView({block:"center"})}})}
  (window.TR?.ex||[]).filter(x=>m(x.n)).forEach(x=>hits.push({k:x.u,l:x.x?"+":x.u,t:x.n,s:x.x?"Extra-Übung":"Übung in Einheit "+x.u,f(){window.TR.openEx(x.id,x.u,x.x)}}));
  hits=hits.slice(0,8);
  hits.push({k:"",l:"+",t:"„"+raw+"“ als Termin eintragen",s:"Neuer Termin",f(){ACT.newev();val("e-title",raw)}},{k:"",l:"+",t:"„"+raw+"“ als Ziel anlegen",s:"Neues Ziel",f(){ACT.newgoal();val("g-title",raw)}});
  R.innerHTML=hits.map((h,i)=>`<button data-hit="${i}" class="${i?"":"on"}"><span class="k k${h.k}">${h.l}</span><span><b>${esc(h.t)}</b><small>${esc(h.s)}</small></span></button>`).join("");R.hidden=false;R.scrollTop=0}
function pick(i){const h=hits[i];if(!h)return;$("q").value="";$("q").blur();find();h.f()}
$("q").addEventListener("input",find);$("q").addEventListener("focus",find);
$("q").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();pick(hi)}else if(e.key==="Escape"){$("q").value="";find()}
  else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&hits.length){e.preventDefault();hi=(hi+(e.key==="ArrowDown"?1:hits.length-1))%hits.length;$("res").querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("on",i===hi);if(i===hi)b.scrollIntoView({block:"nearest"})})}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-hit]");if(b)pick(+b.dataset.hit);else if(!e.target.closest(".find"))$("res").hidden=true});

const val=(i,v)=>$(i).value=v??"";
function resetE(){editE=null;$("ef").reset();val("e-date",day);$("efT").textContent="Neuer Termin";$("efB").textContent="Eintragen"}
function resetG(){editG=null;$("gf").reset();$("gfT").textContent="Neues Ziel";$("gfB").textContent="Ziel anlegen"}
const modeE=id=>{editE=id;$("efT").textContent="Termin bearbeiten";$("efB").textContent="Speichern"};
const modeG=id=>{editG=id;$("gfT").textContent="Ziel bearbeiten";$("gfB").textContent="Speichern"};
const mon=n=>{const[y,m]=ym.split("-").map(Number);ym=ds(new Date(y,m-1+n,1)).slice(0,7);drawCal()};

const ACT={
  train(){window.TR?.open(today());$("card").scrollIntoView()},topen(){window.TR?.open(day);$("card").scrollIntoView()},mobi(){window.TR?.toggleMobi(today())},
  newev(){resetE();openD("dE");$("e-title").focus()},newgoal(){resetG();openD("dG");$("g-title").focus()},settings(){drawBg();openD("dS")},close:closeD,
  mprev(){mon(-1)},mnext(){mon(1)},mnow(){day=today();ym=day.slice(0,7);drawCal()},
  day(v){day=v;ym=v.slice(0,7);drawCal();document.querySelector(`.dc[data-v="${v}"]`)?.focus({preventScroll:true})},
  eedit(v){const e=D.events[v];if(!e)return;modeE(v);val("e-title",e.title);val("e-date",e.date);val("e-time",e.time);val("e-rep",e.rep);val("e-note",e.note);openD("dE")},
  eskip(v){const e=copy(D.events[v]);e.skip=[...(e.skip||[]),day];put("events/"+v,e)},
  edel(v){put("events/"+v,null)},
  gdone(v){const g=copy(D.goals[v]);g.done=!g.done;put("goals/"+v,g)},gdel(v){put("goals/"+v,null)},
  gedit(v){const g=D.goals[v];modeG(v);val("g-title",g.title);val("g-area",g.area);val("g-due",g.due);val("g-why",g.why);openD("dG")},
  sdel(v,n){const g=copy(D.goals[v]);g.steps.splice(+n,1);put("goals/"+v,g)},
  bg(v){put("meta/home",{...D.home,bg:v})},nm(v){put("meta/home",{...D.home,name:v});val("n-name",v)}};
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-act]");if(!b)return;
  const free=["train","topen","settings","close","newev","newgoal","mprev","mnext","mnow","day"];if(mode==="load"&&!free.includes(b.dataset.act))return;
  if("sure"in b.dataset&&!b.dataset.ok){b.dataset.ok=1;const t=b.textContent;b.textContent="Wirklich löschen?";setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent=t}},4000);return}
  ACT[b.dataset.act](b.dataset.v,b.dataset.n)});
document.addEventListener("change",ev=>{const c=ev.target;if(c.dataset.chk&&mode!=="load"){const g=copy(D.goals[c.dataset.chk]);g.steps[+c.dataset.n].d=c.checked;put("goals/"+c.dataset.chk,g);document.querySelector(`[data-chk="${c.dataset.chk}"][data-n="${c.dataset.n}"]`)?.focus({preventScroll:true})}
  if(c.id==="n-name"&&mode!=="load"){const n=c.value.trim()||NAMES[0];put("meta/home",{...D.home,name:n})}});
document.addEventListener("submit",ev=>{ev.preventDefault();if(mode==="load"){say("Einen Moment, die Daten laden noch …");return}
  const f=ev.target;
  if(f.id==="ef"){const t=$("e-title").value.trim();if(!t)return;const o=editE?D.events[editE]||{}:{},id=editE||uid();day=$("e-date").value;ym=day.slice(0,7);
    const e={title:t,date:day,time:$("e-time").value,rep:$("e-rep").value,note:$("e-note").value.trim(),skip:o.date===day?o.skip||[]:[]};resetE();closeD();put("events/"+id,e)}
  else if(f.id==="gf"){const t=$("g-title").value.trim();if(!t)return;const o=editG?D.goals[editG]||{}:{},id=editG||uid();
    const g={steps:[],done:false,...copy(o),title:t,area:$("g-area").value,due:$("g-due").value,why:$("g-why").value.trim()};resetG();closeD();put("goals/"+id,g)}
  else if(f.dataset.sf){const i=f.querySelector("input"),t=i.value.trim();if(!t)return;i.value="";const g=copy(D.goals[f.dataset.sf]);g.steps=[...(g.steps||[]),{t,d:false}];put("goals/"+f.dataset.sf,g);document.querySelector(`[data-step="${f.dataset.sf}"]`)?.focus({preventScroll:true})}});

$("bgs").innerHTML='<button data-act="bg" data-v="auto"><img src="img/steg-s.jpg" alt=""><span>Jeden Tag ein anderes</span></button>'+PH.map(p=>`<button data-act="bg" data-v="${p[0]}"><img src="img/${p[0]}-s.jpg" alt="" loading="lazy"><span>${p[1]}</span></button>`).join("");
$("sug").innerHTML=NAMES.map(n=>`<button class="btn alt" data-act="nm" data-v="${n}">${n}</button>`).join("");
$("cred").innerHTML="Fotos: "+PH.map(p=>`${p[1]}: <a href="${p[3]}">${p[2]}</a>`).join(" · ");

/* Laden */
const FLD=["e-title","e-date","e-time","e-rep","e-note","g-title","g-area","g-due","g-why"];
function ready(m){if(mode!=="load")return;mode=m;say(okTxt());draw()}
function local(){if(mode!=="load")return;try{const x=JSON.parse(localStorage.getItem(LS)||"null");if(x)D={...D,...x}}catch(e){}ready("local")}
async function start(h){
  h=h||{};if(h.day){day=h.day;ym=h.ym||ym}
  draw();val("e-date",day);
  if(h.f)FLD.forEach((i,n)=>val(i,h.f[n]));if(h.editE)modeE(h.editE);if(h.editG)modeG(h.editG);
  window.claude?.hot?.snapshot?.(()=>({y:scrollY,dl:DL.find(i=>$(i).open),day,ym,editE,editG,f:FLD.map(i=>$(i).value),tr:window.TR?.pos()}));
  window.TR?.start(h.tr);
  if(DL.includes(h.dl))openD(h.dl);if(h.y)scrollTo({top:h.y,behavior:"instant"});else if(VIEWS.includes(location.hash.slice(1)))go(location.hash.slice(1));spy();
  const slow=setTimeout(()=>{if(mode==="load")say("Verbindung ist langsam, lädt noch …")},10000);
  try{db=await window.claude?.use?.("db")}catch(e){db=null}
  if(!db){clearTimeout(slow);local();return}
  const got={},mark=k=>{got[k]=1;if(got.events&&got.goals&&got.home){clearTimeout(slow);ready("db")}};
  const fail=()=>say(mode==="load"?"Laden hat nicht geklappt. Bitte die Seite neu öffnen.":"Verbindung unterbrochen. Bitte die Seite neu öffnen.");
  for(const c of["events","goals"])db.collection(c).onSnapshot(sn=>{const o={};sn.docs.forEach(x=>o[x.id]=copy(x.data()));
    pend.forEach((d,p)=>{const[k,id]=p.split("/");if(k===c){if(d)o[id]=d;else delete o[id]}});D[c]=o;
    if(!sn.metadata?.fromCache)mark(c);if(mode!=="load")draw()},fail);
  db.doc("meta/home").onSnapshot(sn=>{if(!pend.has("meta/home"))D.home=sn.exists?copy(sn.data()):{};if(!sn.metadata?.fromCache)mark("home");drawBg();drawHome()},fail)}
/* Backup: Training und Kalender/Ziele in einer Datei. Alte Trainings-Backups gehen auch. */
const TK="mein-training-v1",rd=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
$("bkDown").onclick=()=>{const b=new Blob([JSON.stringify({...(rd(TK)||{sessions:{},mobi:{},days:[1,3,5]}),basislager:D},null,1)],{type:"application/json"}),l=document.createElement("a");
  l.href=URL.createObjectURL(b);l.download="basislager-backup-"+today()+".json";document.body.appendChild(l);l.click();l.remove();$("bkMsg").textContent="Backup erstellt."};
$("bkUp").onchange=async ev=>{const f=ev.target.files[0];if(!f)return;
  try{const x=JSON.parse(await f.text());if(!x||!x.sessions||typeof x.sessions!=="object")throw 0;
    localStorage.setItem(TK,JSON.stringify({sessions:x.sessions,mobi:x.mobi||{},days:Array.isArray(x.days)?x.days:[1,3,5]}));
    const b=x.basislager;if(b)localStorage.setItem(LS,JSON.stringify({events:b.events||{},goals:b.goals||{},home:b.home||{}}));location.reload()}
  catch(e){$("bkMsg").textContent="Diese Datei ist kein gültiges Backup."}ev.target.value=""};
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
const H=window.claude?.hot;H?.ready?H.ready(start):start(H?.data);
}
