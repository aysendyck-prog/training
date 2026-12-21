// Trainingsplan A/B/C, übernommen aus „Mein Training“
{
const UNITS={A:"Quadrizeps, Oberkörper & Bizeps",B:"Posteriore Kette, Schultern & Trizeps",C:"Isolation, Arme & Brust"};
const EX={
A:[{id:"a1",k:"hack",n:"Hackenschmidt-Kniebeuge",alt:"oder tiefe Beinpresse",s:3,r:"6–8",kg:30,h:"25–30 kg"},
{id:"a2",k:"incl",n:"Schrägbankdrücken (Maschine)",s:3,r:"8–10",kg:15,h:"15 kg pro Seite"},
{id:"a3",k:"lat",n:"Breiter Latzug",s:3,r:"8–10",kg:50,h:"42,5 → 50 → 60 kg"},
{id:"a4",k:"prea",n:"Preacher Curls",s:3,r:"10–12",kg:21.25},
{id:"a5",k:"side",n:"Seitheben",alt:"Kabelzug oder Kurzhanteln",s:3,r:"10–12",h:"2 Scheiben + Zusatzgewicht"},
{id:"a6",k:"legr",n:"Bauch: Beinheben",alt:"Fokus unterer Bauch",s:3,r:"10–15",h:"Körpergewicht"}],
B:[{id:"b1",k:"back",n:"Back Extensions",s:3,r:"10–12"},
{id:"b2",k:"ohp",n:"Überkopf-/Schulterdrücken",s:3,r:"8–10"},
{id:"b3",k:"row",n:"Rudern am Kabelzug",alt:"enger Griff",s:3,r:"8–10",kg:50},
{id:"b4",k:"ohe",n:"Overhead Extensions",s:3,r:"10–12",kg:13},
{id:"b5",k:"legx",n:"Beinstrecker (Maschine)",s:3,r:"12–15",kg:57.5,h:"2–3 Sätze"},
{id:"b6",k:"plank",n:"Bauch: Plank / Sit-up",alt:"progressiv steigern",s:3,r:"12–15"}],
C:[{id:"c1",k:"bss",n:"Bulgarian Split Squats",alt:"mit Zusatzgewicht",s:3,r:"8–10 pro Bein",kg:5},
{id:"c2",k:"bench",n:"Flachbankdrücken (Langhantel)",s:3,r:"6–8",kg:15,h:"12,5–15 kg pro Seite"},
{id:"c3",k:"lat",n:"Breiter Latzug",alt:"oder Klimmzüge",s:3,r:"8–10",kg:50},
{id:"c4",k:"fly",n:"Butterfly",s:3,r:"10–12"},
{id:"c5",k:"prea",n:"Supersatz: Preacher Curls",s:2,r:"10–12",kg:21.25},
{id:"c6",k:"ohe",n:"Supersatz: Overhead Extensions",s:2,r:"10–12",kg:13},
{id:"c7",k:"pallof",n:"Bauch: Pallof Press",alt:"Kabelzug, Rumpfstabilität",s:3,r:"10–12 pro Seite"}]};
const EXTRA=[{id:"x1",k:"push",n:"Trizeps Pushdown",s:3,r:"nach Gefühl",kg:29.375,h:"28,75 + 0,625 kg"},
{id:"x2",k:"hammer",n:"Hammer Curls",s:3,r:"nach Gefühl",kg:12}];
const ALL=[...EX.A,...EX.B,...EX.C,...EXTRA];
const KEY={};ALL.forEach(e=>KEY[e.id]=e.k);
const WD=["So","Mo","Di","Mi","Do","Fr","Sa"],MON=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
const $=i=>document.getElementById(i);
const pad=n=>String(n).padStart(2,"0");
const ds=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split("-").map(Number);return new Date(a,b-1,c)};
const today=()=>ds(new Date());
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const num=v=>{const n=parseFloat(String(v??"").replace(",","."));return isFinite(n)?n:null};
const kgf=n=>n==null?"–":n.toLocaleString("de-DE",{maximumFractionDigits:3});
const nx=u=>({A:"B",B:"C",C:"A"})[u]||"A";
const copy=o=>JSON.parse(JSON.stringify(o));

let S={sessions:{},mobi:{},days:[1,3,5]};
let sel=today(),wk=0,db=null,mode="load";

const unitEx=u=>EX[u]||EX.A;
const hasProg=s=>!!s&&(s.done||Object.values(s.sets||{}).some(a=>a.some(Boolean)));
const planned=d=>S.days.includes(pd(d).getDay());
const sorted=()=>Object.keys(S.sessions).sort();
function lastBefore(d){const k=sorted().filter(x=>x<d&&hasProg(S.sessions[x]));return k.length?S.sessions[k[k.length-1]].unit:null}
function predict(){const p={},t=today();let n=nx(lastBefore(t));
  for(let i=0;i<60;i++){const d=addD(t,i),s=S.sessions[d];
    if(s&&s.unit){if(!hasProg(s))p[d]=s.unit;n=nx(s.unit)}else if(planned(d)){p[d]=n;n=nx(n)}}
  return p}
let PRED={};
const unitOf=d=>S.sessions[d]?.unit||PRED[d]||nx(lastBefore(d));
function sessFor(d){return S.sessions[d]||(S.sessions[d]={date:d,unit:unitOf(d),sets:{},w:{},x:{},note:"",done:false})}
function lastW(k,before){const ks=sorted().filter(x=>x<before).reverse();
  for(const d of ks){const w=S.sessions[d].w||{};for(const id in w){if(KEY[id]===k&&num(w[id])!=null)return num(w[id])}}return null}
const ph=(ex,d)=>lastW(ex.k,d)??ex.kg??null;
function count(s,u){let done=0,tot=0;unitEx(u).forEach(e=>{tot+=e.s;done+=((s?.sets?.[e.id])||[]).filter(Boolean).length});return{done,tot}}
function label(d){const t=today();if(d===t)return"Heute";if(d===addD(t,-1))return"Gestern";if(d===addD(t,1))return"Morgen";
  const x=pd(d);return WD[x.getDay()]+", "+x.getDate()+". "+MON[x.getMonth()]}
function monday(off){const d=pd(today());d.setDate(d.getDate()-((d.getDay()+6)%7)+off*7);return ds(d)}

function renderTop(){try{drawTop()}finally{window.TRchg?.()}}
function drawTop(){
  PRED=predict();
  const t=today(),m=monday(wk),days=[...Array(7)].map((_,i)=>addD(m,i));
  const a=pd(days[0]),b=pd(days[6]);
  $("wkTitle").textContent=wk===0?"Diese Woche":a.getDate()+". "+MON[a.getMonth()]+" – "+b.getDate()+". "+MON[b.getMonth()];
  $("week").innerHTML=days.map(d=>{const s=S.sessions[d],x=pd(d);let c="day",l="·",u="";
    if(hasProg(s)){u=s.unit;l=s.done?"✓":s.unit;c+=s.done?" done":" part"}
    else if(d<t&&planned(d)){c+=" miss";l=""}
    else if(PRED[d]){u=PRED[d];l=u;c+=" plan"}
    if(d===t)c+=" today";if(d===sel)c+=" sel";
    return`<button class="${c} u${u}" data-d="${d}" aria-label="${label(d)}${u?", Einheit "+u:""}"><small>${WD[x.getDay()]}</small><span class="n">${x.getDate()}</span><span class="b">${l}</span></button>`}).join("");
  $("mobis").innerHTML=days.map(d=>`<button class="mobi" data-m="${d}" aria-pressed="${!!S.mobi[d]}" aria-label="Mobi ${label(d)}">${S.mobi[d]?"✓ Mobi":"Mobi"}</button>`).join("");
  const cur=[...Array(7)].map((_,i)=>addD(monday(0),i));
  $("stWeek").textContent=cur.filter(d=>S.sessions[d]?.done).length+" / "+cur.filter(planned).length;
  $("stTotal").textContent=Object.values(S.sessions).filter(s=>s.done).length;
  const nd=Object.keys(PRED).sort().find(d=>!S.sessions[d]?.done);
  $("stNext").textContent=nd?PRED[nd]:"–";
  $("stNextL").textContent=nd?label(nd).replace(/^(Heute|Morgen|Gestern)$/,s=>s.toLowerCase()):"als Nächstes";
  if(mode!=="load"){const x=pd(t);$("sub").textContent=""}
}

function exRow(e,s,d,opt){
  const a=(s?.sets?.[e.id])||[],w=s?.w?.[e.id]??"",p=ph(e,d),lw=lastW(e.k,d),all=a.filter(Boolean).length>=e.s;
  const info=[lw!=null?"zuletzt <b>"+kgf(lw)+" kg</b>":(e.kg!=null?"Start "+kgf(e.kg)+" kg":""),e.h?"Plan: "+esc(e.h):""].filter(Boolean).join(" · ");
  return`<li class="ex${all?" all":""}" data-xid="${e.id}"><div class="nm"><b>${esc(e.n)}</b><small>${e.s} × ${esc(e.r)}${e.alt?" · "+esc(e.alt):""}</small></div>
  <label class="kg"><input class="wi" id="w-${d}-${e.id}" data-w="${e.id}" inputmode="decimal" autocomplete="off" value="${esc(w)}" placeholder="${p!=null?kgf(p):"–"}" aria-label="Gewicht ${esc(e.n)} in kg">kg</label>
  <div class="sets">${[...Array(e.s)].map((_,i)=>`<button class="set" data-ex="${e.id}" data-i="${i}" data-opt="${opt?1:0}" aria-pressed="${!!a[i]}" aria-label="Satz ${i+1}">${i+1}</button>`).join("")}</div>
  ${info?`<div class="ls">${info}</div>`:""}</li>`}

function renderCard(){
  const card=$("card"),f=document.activeElement;
  if(f&&card.contains(f)&&/INPUT|TEXTAREA/.test(f.tagName)){renderProg();return}
  const d=sel,s=S.sessions[d],u=unitOf(d),{done,tot}=count(s,u),pct=Math.round(done/tot*100);
  const rest=!s&&!planned(d)?'<span class="tag">Ruhetag laut Plan</span>':"";
  const xd=EXTRA.some(e=>(s?.sets?.[e.id]||[]).some(Boolean));
  card.className="p card u"+u;
  card.innerHTML=`<div class="ch"><div class="letter">${u}</div><h2>${label(d)}${rest}</h2><p>Einheit ${u} · ${UNITS[u]}</p>
  <div class="chips"><span>Einheit:</span>${["A","B","C"].map(x=>`<button class="chip u${x}" data-u="${x}" aria-pressed="${x===u}">${x}</button>`).join("")}</div>
  <div class="prog"><div class="bar"><i id="pbar" style="width:${pct}%"></i></div><span id="ptxt">${done} / ${tot} Sätze</span></div></div>
  <ul class="exs">${unitEx(u).map(e=>exRow(e,s,d)).join("")}</ul>
  <details${xd?" open":""}><summary>Extras (optional): Trizeps Pushdown, Hammer Curls</summary><ul class="exs">${EXTRA.map(e=>exRow(e,s,d,1)).join("")}</ul></details>
  <div class="foot"><textarea id="note-${d}" data-note placeholder="Notiz zum Training (wie lief's, was steigern?)" aria-label="Notiz">${esc(s?.note||"")}</textarea></div>`;
  renderDock();
}
function renderDock(){const s=S.sessions[sel],u=unitOf(sel),{done,tot}=count(s,u);
  $("dock").className="dock u"+u;
  $("dock").innerHTML=`<div class="in"><div class="t"><span><b>Einheit ${u}</b> · ${label(sel)} · ${done}/${tot} Sätze</span><div class="bar"><i style="width:${Math.round(done/tot*100)}%"></i></div></div>
  <button class="fin${s?.done?" is":""}" id="fin">${s?.done?"✓ Erledigt":"Abschließen"}</button></div>`}
function renderProg(){const s=S.sessions[sel],u=unitOf(sel),{done,tot}=count(s,u);
  const b=$("pbar"),t=$("ptxt");if(b)b.style.width=Math.round(done/tot*100)+"%";if(t)t.textContent=done+" / "+tot+" Sätze";renderDock()}

function renderStats(){
  const ks=sorted(),seen=new Set(),out=[];
  for(const e of ALL){if(seen.has(e.k))continue;seen.add(e.k);
    const pts=[];if(e.kg!=null)pts.push(e.kg);
    ks.forEach(d=>{const w=S.sessions[d].w||{};for(const id in w)if(KEY[id]===e.k&&num(w[id])!=null)pts.push(num(w[id]))});
    if(!pts.length)continue;
    const cur=pts[pts.length-1],st=pts[0],df=cur-st,mx=Math.max(...pts),mn=Math.min(...pts),u=EX.A.includes(e)?"A":EX.B.includes(e)?"B":EX.C.includes(e)?"C":"A";
    const sp=pts.slice(-12).map(v=>`<i style="height:${mx===mn?60:20+80*(v-mn)/(mx-mn)}%"></i>`).join("");
    out.push(`<div class="pr u${u}"><b>${esc(e.n.replace("Supersatz: ",""))}</b><span class="big">${kgf(cur)} kg</span> <span class="d${df>0?" up":""}">${df>0?"+"+kgf(df)+" kg seit Start":df<0?kgf(df)+" kg seit Start":pts.length>1?"gleich wie Start":"Startwert"}</span><div class="spark">${sp}</div></div>`)}
  $("prog").innerHTML=out.join("")||'<div class="empty">Noch keine Gewichte.</div>';
  const h=ks.filter(d=>hasProg(S.sessions[d])).reverse().slice(0,12);
  $("hist").innerHTML=h.length?h.map(d=>{const s=S.sessions[d],{done,tot}=count(s,s.unit);
    return`<button class="hrow u${s.unit}" data-h="${d}"><span class="l">${s.unit}</span><span><span class="p">${label(d)}</span><small>${UNITS[s.unit]}</small></span><span class="p">${s.done?"✓":Math.round(done/tot*100)+" %"}</span></button>`}).join(""):'<div class="empty">Noch kein Training eingetragen. Hak oben deinen ersten Satz ab.</div>';
  $("dayset").innerHTML=[1,2,3,4,5,6,0].map(i=>`<button data-day="${i}" aria-pressed="${S.days.includes(i)}">${WD[i]}</button>`).join("");
}
function renderAll(){renderTop();renderCard();renderStats()}

/* speichern */
const Q={},pend=new Set();let busy=false,tm=null;
const LS="mein-training-v1";
function status(t){const e=$("status");e.textContent=t;e.hidden=!/nicht|langsam|unterbrochen/.test(t)}
const savedTxt=()=>mode==="db"?"Gespeichert in deinem Konto – auf Handy und PC gleich.":"Nur in diesem Browser gespeichert.";
function put(p,data){Q[p]=copy(data);pend.add(p);clearTimeout(tm);tm=setTimeout(flush,500);status("Speichert …")}
async function flush(){if(busy)return;busy=true;let err=false;
  if(mode==="local"){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){err=true}for(const p in Q){delete Q[p];pend.delete(p)}}
  else for(const p of Object.keys(Q)){const d=Q[p];delete Q[p];
    try{await db.doc(p).set(d);if(!Q[p])pend.delete(p)}catch(e){err=true;if(!Q[p])Q[p]=d}}
  busy=false;
  if(Object.keys(Q).length)tm=setTimeout(flush,err?3000:300);
  status(err?"Speichern hat nicht geklappt – versuche es erneut …":savedTxt())}
const saveS=d=>put("sessions/"+d,S.sessions[d]);

/* bedienen */
document.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||mode==="load"||!b.closest("#v-training"))return;
  if(b.dataset.d){sel=b.dataset.d;renderTop();renderCard();return}
  if(b.dataset.h){sel=b.dataset.h;const m=monday(0),diff=Math.floor((pd(sel)-pd(m))/864e5);wk=Math.floor(diff/7);renderTop();renderCard();$("card").scrollIntoView({behavior:"smooth",block:"start"});return}
  if(b.id==="prev"){wk--;renderTop();return}
  if(b.id==="next"){wk++;renderTop();return}
  if(b.dataset.m){const d=b.dataset.m;S.mobi[d]=!S.mobi[d];put("mobi/"+d,{date:d,on:S.mobi[d]});renderTop();return}
  if(b.dataset.day){const i=+b.dataset.day;S.days=S.days.includes(i)?S.days.filter(x=>x!==i):[...S.days,i].sort();put("meta/settings",{days:S.days});renderAll();return}
  if(b.dataset.u){const s=sessFor(sel);s.unit=b.dataset.u;saveS(sel);renderAll();return}
  if(b.dataset.ex){const s=sessFor(sel),id=b.dataset.ex,i=+b.dataset.i;s.sets=s.sets||{};s.w=s.w||{};
    const a=s.sets[id]=(s.sets[id]||[]).slice();a[i]=!a[i];
    const e=ALL.find(x=>x.id===id);
    if(a[i]&&!String(s.w[id]??"").trim()){const p=ph(e,sel);if(p!=null)s.w[id]=kgf(p)}
    if(b.dataset.opt!=="1"){const{done,tot}=count(s,s.unit);if(done>=tot)s.done=true;else if(!a[i])s.done=false}
    saveS(sel);renderAll();return}
  if(b.id==="fin"){const s=sessFor(sel);s.done=!s.done;saveS(sel);renderAll();if(s.done)document.getElementById("training").scrollIntoView()}
});
document.addEventListener("input",ev=>{const t=ev.target;if(mode==="load")return;
  if(t.dataset.w){const s=sessFor(sel);s.w=s.w||{};s.w[t.dataset.w]=t.value.trim();saveS(sel)}
  else if("note"in t.dataset){const s=sessFor(sel);s.note=t.value;saveS(sel)}
});
document.addEventListener("focusout",ev=>{if(ev.target.dataset?.w!==undefined)setTimeout(()=>{if(!$("card").contains(document.activeElement)){renderTop();renderStats()}},0)});

/* laden */
function ready(m){if(mode!=="load")return;mode=m;document.querySelector(".top").classList.remove("wait");status(savedTxt());renderAll()}
function local(){if(mode!=="load")return;try{const x=JSON.parse(localStorage.getItem(LS)||"null");if(x)S={...S,...x}}catch(e){}ready("local")}
function start(h){
  if(h&&h.sel){sel=h.sel;wk=h.wk|0}
  document.querySelector(".top").classList.add("wait");renderAll();
  let got={},timer=setTimeout(()=>{if(mode==="load")status("Verbindung ist langsam – lädt noch …")},10000);
  const mark=k=>{got[k]=1;if(got.s&&got.m&&got.c){clearTimeout(timer);ready("db")}};
  (async()=>{try{db=await window.claude?.use?.("db")}catch(e){db=null}
    if(!db){clearTimeout(timer);local();return}
    const fail=()=>{clearTimeout(timer);if(mode==="load"){db=null;local()}else status("Verbindung unterbrochen – Änderungen werden später gespeichert.")};
    db.collection("sessions").onSnapshot(sn=>{sn.docs.forEach(x=>{if(!pend.has("sessions/"+x.id))S.sessions[x.id]=copy(x.data())});
      if(!sn.metadata?.fromCache)mark("s");if(mode!=="load")renderAll();else renderTop()},fail);
    db.collection("mobi").onSnapshot(sn=>{sn.docs.forEach(x=>{if(!pend.has("mobi/"+x.id))S.mobi[x.id]=!!x.data().on});
      if(!sn.metadata?.fromCache)mark("m");if(mode!=="load")renderTop()},fail);
    db.doc("meta/settings").onSnapshot(sn=>{if(sn.exists&&!pend.has("meta/settings")){const d=sn.data().days;if(Array.isArray(d))S.days=d.filter(n=>Number.isInteger(n)&&n>=0&&n<7)}
      if(!sn.metadata?.fromCache)mark("c");if(mode!=="load")renderAll()},fail);
  })();
}
// Schnittstelle für app.js
const weekOf=d=>Math.floor(Math.round((pd(d)-pd(monday(0)))/864e5)/7);
window.TR={start,pos:()=>({sel,wk}),mobi:d=>!!S.mobi[d],
  info(d){if(mode==="load")return null;const s=S.sessions[d];if(hasProg(s))return{unit:s.unit,state:s.done?"done":"part",name:UNITS[s.unit]};return PRED[d]?{unit:PRED[d],state:"plan",name:UNITS[PRED[d]]}:null},
  open(d){sel=d;wk=weekOf(d);renderTop();renderCard()},
  ex:["A","B","C"].flatMap(u=>EX[u].map(e=>({id:e.id,n:e.n,u}))).concat(EXTRA.map(e=>({id:e.id,n:e.n,u:"A",x:1}))),
  openEx(id,u,x){if(!x){const d=[today(),...Object.keys(PRED).sort()].find(d=>unitOf(d)===u&&(S.sessions[d]||PRED[d]));if(d){sel=d;wk=weekOf(d)}}
    renderTop();renderCard();const e=document.querySelector(`[data-xid="${id}"]`);if(!e)return;const o=e.closest("details");if(o)o.open=true;
    e.classList.add("hit");setTimeout(()=>e.classList.remove("hit"),2500);e.scrollIntoView({block:"center"})},
  toggleMobi(d){if(mode==="load")return;S.mobi[d]=!S.mobi[d];put("mobi/"+d,{date:d,on:S.mobi[d]});renderTop()}};
}
