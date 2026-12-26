// Bereich „Essen“: Wochenplan, Einkaufsliste, Vorräte und Rezepte. Katalog und Rezepte stehen in rezepte.js (window.KOCHBUCH).
// Rechenweg: Plan minus Vorräte = Einkaufsliste. Eingekauftes wandert in die Vorräte, Gekochtes wird dort abgezogen.
{
const {I,A,R:REZ}=window.KOCHBUCH,$=i=>document.getElementById(i),BOX=window.BOX;
const WD=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
const p2=n=>String(n).padStart(2,"0"),ds=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split("-").map(Number);return new Date(a,b-1,c)};
const today=()=>ds(new Date()),addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)},gap=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const dm=s=>pd(s).getDate()+"."+(pd(s).getMonth()+1)+".",dayN=s=>s===today()?"Heute":s===addD(today(),1)?"Morgen":WD[pd(s).getDay()];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),copy=o=>JSON.parse(JSON.stringify(o));
const REG={g:"Obst & Gemüse",b:"Brot & Backwaren",f:"Fleisch & Wurst",k:"Kühlregal",v:"Nudeln, Reis & Co.",d:"Dosen & Soßen",w:"Gewürze & Öl",t:"Tiefkühl",s:"Sonstiges"};
const ORT={K:"Kühlschrank",T:"Tiefkühler",V:"Vorratsschrank"},SL={m:"Mittag",a:"Abend"};
const PL={Packung:"Packungen",Dose:"Dosen",Glas:"Gläser",Flasche:"Flaschen",Kugel:"Kugeln",Schale:"Schalen",Topf:"Töpfe",Tube:"Tuben",Rolle:"Rollen",Scheibe:"Scheiben",Zehe:"Zehen",Netz:"Netze",Knolle:"Knollen",Beutel:"Beutel"};
const sv=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ART={pfanne:sv('<circle cx="9.5" cy="12" r="6.5"/><path d="M16 12h6M6.5 12a3 3 0 0 1 3-3"/>'),topf:sv('<path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM2.5 12.5H5M19 12.5h2.5M9 7V4M12 7V4M15 7V4"/>'),nudeln:sv('<path d="M3 12h18a9 9 0 0 1-18 0zM8 12V4M12 12V4M16 12V4M6 5.5l13-2"/>'),ofen:sv('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.01M11 6.5h.01M7 13h10v4H7z"/>'),salat:sv('<path d="M3 12h18a9 9 0 0 1-18 0zM7 12c-2-5 3-7 5-4 1-4 7-3 6 4"/>'),brot:sv('<path d="M4 11a8 5 0 0 1 16 0zM3.5 14.5c2 1.600 3.500-1.300 5.700 0s3.600 1.300 5.600 0 3.700-1.200 5.700 0M5 18h14"/>')};
const SWAP=sv('<path d="M4 9h13l-3-4M20 15H7l3 4"/>'),HEART=sv('<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>'),CHECK=sv('<path d="m5 12 5 5 9-10"/>'),PLUS=sv('<path d="M12 5v14M5 12h14"/>');

/* Zutaten erkennen und Mengen umrechnen */
const slug=s=>s.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"x";
function keyOf(name){const s=name.toLowerCase().replace(/\(.*?\)/g,"").replace(/\s+/g," ").trim();
  const hit=x=>A[x]||A[x.replace(/(en|n|e|s)$/,"")]||A[x+"n"]||A[x+"en"]||A[x+"e"];
  if(hit(s))return hit(s);const w=s.split(/[\s-]+/);
  if(w.length>1&&!/^(getrocknete|vegane?r?s?|gefüllte|süße)$/.test(w[0]))for(let i=1;i<w.length;i++){const k=hit(w.slice(i).join(" "));if(k)return k}
  return slug(s)}
const UN={g:"g",gr:"g",gramm:"g",kg:"kg",kilo:"kg",kilogramm:"kg",ml:"ml",milliliter:"ml",l:"l",liter:"l",cl:"cl",el:"EL",esslöffel:"EL",tl:"TL",teelöffel:"TL",stück:"x",stk:"x",st:"x",
  packung:"Packung",packungen:"Packung",pck:"Packung",pkg:"Packung",päckchen:"Packung",paket:"Packung",pakete:"Packung",beutel:"Packung",tüte:"Packung",tüten:"Packung",netz:"Packung",karton:"Packung",dose:"Packung",dosen:"Packung",glas:"Packung",gläser:"Packung",becher:"Packung",flasche:"Packung",flaschen:"Packung",tube:"Packung",tuben:"Packung",kugel:"Packung",kugeln:"Packung",schale:"Packung",schalen:"Packung",rolle:"Packung",rollen:"Packung",bund:"Packung",topf:"Packung",tafel:"Packung",tafeln:"Packung",kiste:"Packung",
  scheibe:"x",scheiben:"x",zehe:"x",zehen:"x",knolle:"Knolle",knollen:"Knolle",kopf:"x",köpfe:"x"};
const NW={ein:1,eine:1,einen:1,einem:1,einer:1,eins:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12,zwanzig:20,halbe:.5,halber:.5,halben:.5,halbes:.5,"eine halbe":.5,"einen halben":.5,"ein halbes":.5,"ein halber":.5,anderthalb:1.5,eineinhalb:1.5,zweihundert:200,dreihundert:300,vierhundert:400,fünfhundert:500,hundert:100};
const NUM="\\d+(?:[.,]\\d+)?|[½¼¾]|\\d+/\\d+|"+Object.keys(NW).sort((a,b)=>b.length-a.length).join("|"),UNI=Object.keys(UN).sort((a,b)=>b.length-a.length).join("|");
const numV=s=>{s=s.toLowerCase();if(s in NW)return NW[s];if("½¼¾".includes(s))return{"½":.5,"¼":.25,"¾":.75}[s];if(s.includes("/")){const[a,b]=s.split("/");return +b?a/b:0}return parseFloat(s.replace(",","."))};
// Rechnet auf die Grundeinheit der Zutat um. q bleibt null, wenn die Menge nicht vergleichbar ist.
function base(k,q,u){const i=I[k];if(q==null||!(q>0))return{q:null,u:i?i.u:"x"};
  if(u==="kg"){q*=1000;u="g"}else if(u==="l"){q*=1000;u="ml"}else if(u==="cl"){q*=10;u="ml"}else if(u==="EL"){q*=12;u="g"}else if(u==="TL"){q*=4;u="g"}
  if(!i)return{q,u:u==="Knolle"?"x":u||"x"};
  if(u==="Knolle")return i.k==="knoblauch"?{q:q*10,u:"x"}:{q:i.s?i.u==="x"?q:q*i.s:null,u:i.u};
  const w=u==="g"||u==="ml";
  if(i.u==="x")return w?{q:i.s?q/i.s:null,u:"x"}:u==="Packung"?{q:i.pk?q*i.pk:null,u:"x"}:{q,u:"x"};
  if(w)return{q,u:i.u};if(!u&&q>=20)return{q,u:i.u};
  if(u==="Packung")return{q:i.pk?q*i.pk:null,u:i.u};
  return{q:i.s&&i.pn!=="Bund"?q*i.s:i.pk?q*i.pk:null,u:i.u}}
function parse1(raw){let t=raw.replace(/\s+/g," ").trim(),x="",q=null,u="",m;
  if(m=t.match(/[\s(]*(?:haltbar bis|mhd|bis)\s*(?:zum\s+)?(\d{1,2})\.\s?(\d{1,2})\.?(\d{4}|\d{2})?\)?\s*$/i)){const n=new Date();let y=m[3]?+m[3]+(m[3].length===2?2000:0):n.getFullYear();const d=new Date(y,m[2]-1,+m[1]);
    if(d.getMonth()===m[2]-1){if(!m[3]&&gap(ds(d),today())>60)d.setFullYear(y+1);x=ds(d);t=t.slice(0,m.index).trim()}}
  t=t.replace(/^(?:[-•*–]\s*|(?:noch|auch|etwas|ein paar|ein bisschen|bitte|ca\.?|circa)\s+)+/i,"");
  if(m=t.match(new RegExp("^(\\d+)\\s*[x×]\\s*(\\d+(?:[.,]\\d+)?)\\s*("+UNI+")\\.?\\s+(.+)$","i"))){q=+m[1]*numV(m[2]);u=UN[m[3].toLowerCase()];t=m[4]}
  else if(m=t.match(new RegExp("^("+NUM+")\\s*[x×]?\\s*(?:("+UNI+")\\.?)?\\s+(.+)$","i"))){q=numV(m[1]);u=m[2]?UN[m[2].toLowerCase()]:"";t=m[3]}
  else if(m=t.match(new RegExp("^(.+?)[\\s,:]+(\\d+(?:[.,]\\d+)?|[½¼¾])\\s*[x×]?\\s*("+UNI+")?\\.?$","i"))){t=m[1];q=numV(m[2]);u=m[3]?UN[m[3].toLowerCase()]:""}
  t=t.replace(/^(?:von|vom|an)\s+/i,"").replace(/[\s,.;:]+$/,"").trim();if(!t)return null;
  const k=keyOf(t),b=base(k,q,u);return{n:(t[0].toUpperCase()+t.slice(1)).slice(0,80),k,q:b.q,u:b.u,x}}
const cutNum=(s,frei)=>{const r=new RegExp("\\s+(?=(?:"+NUM+")\\s*(?:(?:"+UNI+")\\.?\\s+)?(?!(?:"+UNI+"|prozent|"+NUM+")(?![a-zäöüß]))[a-zäöüß]{2,})","gi"),st=new RegExp("^\\s*(?:"+NUM+")(?![a-zäöüß])","i"),end=new RegExp("(?:^|\\s)(?:"+NUM+"|x|×|bis|mhd)$","i");
  let o="",i=0,m;while(m=r.exec(s)){const seg=s.slice(i,m.index);if(!end.test(seg)&&(st.test(seg)||frei)){o+=seg+"\n";i=m.index+m[0].length}}return o+s.slice(i)};
const parseAll=(s,frei)=>s.split(/\n|;/).map(x=>cutNum(x,frei)).join("\n").split(/\n|;|,(?!\d)|(?<!\d),|\s+und\s+/i).map(x=>x.trim()).filter(Boolean).map(parse1).filter(Boolean).slice(0,60);
const de=n=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
const frac=q=>{const g=Math.floor(q+.001),r=q-g,f=Math.abs(r-.5)<.06?"½":Math.abs(r-.25)<.06?"¼":Math.abs(r-.75)<.06?"¾":"";return f?(g||"")+f:String(Math.max(1,Math.round(q)))};
function fq(q,u,plain){if(q==null)return"";if(u==="g"||u==="ml"){const r=q>=200?Math.round(q/10)*10:Math.max(1,Math.round(q));return r>=1000&&r%1000===0?r/1000+(u==="g"?" kg":" l"):r+" "+u}
  return u==="x"?frac(q)+(plain?"":" Stück"):frac(q)+" "+(q>1.01?PL[u]||u:u)}
const nameQ=(g,q)=>{const s=fq(q,g.u,1);return(s?s+" ":"")+g.n};

/* Daten: ein Dokument je Tag, Vorrat, Zettel-Eintrag, Häkchen und eigenem Rezept. Änderungen überleben Funklöcher wie im Rest der Seite. */
const COL=["meals","pantry","shop","ticks","recipes","prices","codes"],LS="basislager-essen-v1";
let S={meals:{},pantry:{},shop:{},ticks:{},recipes:{},prices:{},codes:{},meta:{}},db=null,mode="load",live=false,busy=false,tm,rcache={};
const Q={},T={},pend=new Map(),O=BOX.mine(/^(meals|pantry|shop|ticks|recipes|prices|codes)\/|^meta\/essen$/);
const apply=(p,d)=>{const[c,id]=p.split("/");if(c==="meta")S.meta=d?copy(d):{};else if(d)S[c][id]=copy(d);else delete S[c][id]};
for(const p in O){pend.set(p,O[p].d);apply(p,O[p].d)}
const state=()=>{$("esSt").textContent=mode==="load"?"Essen lädt …":pend.size?(navigator.onLine&&mode==="db"?"Speichert …":"Offline: auf diesem Gerät gemerkt, wird später hochgeladen."):""};
const read=p=>{const[c,id]=p.split("/");return c==="meta"?S.meta:S[c][id]};
function save(list){const t=Date.now(),old=[];for(const[p,d]of list){const o=read(p);old.push([p,o?copy(o):null]);const v=d?{...copy(d),at:t}:null;apply(p,v);Q[p]=v;T[p]=t;delete O[p];BOX.add(p,t,v);pend.set(p,v)}
  BOX.keep(LS,S);clearTimeout(tm);tm=setTimeout(flush,250);state();draw();return old}
async function flush(){if(busy||mode!=="db")return;busy=true;let err=false;
  for(const p of Object.keys(Q)){const d=Q[p],t=T[p];delete Q[p];try{if(d)await db.doc(p).set(d);else await db.doc(p).delete();BOX.done(p,t);if(!(p in Q))pend.delete(p)}catch(e){err=true;if(!(p in Q))Q[p]=d}}
  busy=false;if(Object.keys(Q).length)tm=setTimeout(flush,err?3000:200);state()}
function settle(p,srv){const r=O[p];if(!r)return;delete O[p];if(srv&&srv.at>r.t){pend.delete(p);BOX.done(p,r.t);return}Q[p]=r.d;T[p]=r.t;clearTimeout(tm);tm=setTimeout(flush,100)}
addEventListener("online",()=>{clearTimeout(tm);flush();state()});addEventListener("offline",state);
// Hinweis am unteren Rand, auf Wunsch mit „Rückgängig“
let tt=0,tact=[];
function toast(msg,old,extra){const e=$("esT");tact=[];if(extra)tact.push(extra);if(old)tact.push(["Rückgängig",()=>{save(old);toast("Rückgängig gemacht.")}]);
  e.innerHTML=`<span>${esc(msg)}</span>${tact.map((a,i)=>`<button data-es="tact" data-v="${i}">${esc(a[0])}</button>`).join("")}`;
  try{if(e.matches(":popover-open"))e.hidePopover();e.showPopover()}catch(x){}clearTimeout(tt);tt=setTimeout(()=>{try{e.hidePopover()}catch(x){}},tact.length?8000:4000)}

/* Einstellungen und Rezepte */
const cfg=()=>({n:3,sl:"ma",reste:true,max:0,veg:false,no:"",kc:0,fav:{},hide:{},hz:7,...S.meta});
const setCfg=o=>save([["meta/essen",{...S.meta,...o}]]);
function rez(id){if(!id)return null;if(REZ[id])return norm(REZ[id]);const o=S.recipes[id];if(!o)return null;const c=rcache[id];if(c&&c.src===o)return c.r;
  const per=Math.max(1,+o.per||1),ing=String(o.ing||"").split("\n").map(parse1).filter(Boolean).map(g=>({n:g.n,k:g.k,q:g.q==null?null:g.q/per,u:g.u}));
  const r={id,n:o.n,min:+o.min||30,art:ART[o.art]?o.art:"topf",d:!!o.d,m:o.m!==false,a:o.a!==false,own:1,nw:+o.kc>0?[Math.round(+o.kc),null]:null,ing,st:String(o.st||"").split("\n").map(s=>s.replace(/^\s*\d+[.)]\s*/,"").trim()).filter(Boolean)};finish(r);rcache[id]={src:o,r};return r}
function norm(r){if(!r.done){r.ing=r.ing.map(g=>{const i=I[g.n.toLowerCase()];return{n:i.n,k:i.k,q:g.q??null,u:i.u}});finish(r)}return r}
function finish(r){r.done=1;r.veg=!r.ing.some(g=>I[g.k]?.c==="f"||/fleisch|wurst|speck|salami|hähnchen|hack|fisch|lachs|garnele/i.test(g.n));
  const main=r.ing.find(g=>I[g.k]?.c==="f");r.kind=main?main.k.startsWith("pute")?"pute":main.k:"veg";
  if(r.nw)return;let kc=0,pr=0;for(const g of r.ing){if(g.q==null){if(g.k==="öl")kc+=40;continue}const i=I[g.k];if(!i||g.u!==i.u)return;const w=(i.u==="x"?g.q*i.s:g.q)/100;kc+=w*i.kc;pr+=w*i.pr}
  if(kc>50)r.nw=[Math.round(kc/10)*10,Math.round(pr)]}
/* Kalorien: Stufe l macht ein Gericht kleiner oder größer. Zuerst über die Beilage, damit das Eiweiß bleibt, ohne Beilage über die ganze Portion. */
const BEI=new Set(["reis","vollkornnudeln","mie-nudeln","lasagneplatten","couscous","kartoffeln","süßkartoffeln","gnocchi","tortellini","vollkornbrot","toastbrot","haferflocken","pizzateig"]),ZIEL={0:"Egal",450:"Weniger",550:"Mittel",700:"Mehr"},acache=new WeakMap;
function adj(r,l){l=Math.max(-1,Math.min(2,l|0));if(!r||!l)return r;let c=acache.get(r);if(!c)acache.set(r,c={});if(c[l])return c[l];
  const bei=r.ing.filter(g=>g.q!=null&&BEI.has(g.k)),f=bei.length?1+l/3:[.85,1,1.2,1.4][l+1],o={...r,l,bei:bei.map(g=>g.n)};
  o.ing=r.ing.map(g=>g.q!=null&&(!bei.length||BEI.has(g.k))?{...g,q:g.q*f}:g);
  if(r.nw){if(bei.length){let k=0,p=0;for(const g of bei){k+=g.q*(f-1)*I[g.k].kc/100;p+=g.q*(f-1)*I[g.k].pr/100}o.nw=[Math.round((r.nw[0]+k)/10)*10,r.nw[1]==null?null:Math.round(r.nw[1]+p)]}else o.nw=[Math.round(r.nw[0]*f/10)*10,r.nw[1]==null?null:Math.round(r.nw[1]*f)]}
  return c[l]=o}
/* Ganze Mengen: aufs ganze Gericht gerechnet wird jede Zutat zu ganzen Stücken, Scheiben, Packungen oder glatten Gramm. Kalorien ziehen mit. */
function packs(k,q){const i=I[k],G=i.gr||[i.pk];let b=null;const go=(j,l,s)=>{if(s>=q*.95||l.length>=12){if(s>=q*.95&&(!b||s<b.s||(s===b.s&&l.length<b.l.length)))b={s,l};return}for(let x=j;x<G.length;x++)go(x,[...l,G[x]],s+G[x])};
  if(G.length===1||q>G[G.length-1]*5){const g=G[G.length-1],n=Math.max(1,Math.ceil(q/g-.05));return{s:n*g,l:Array(n).fill(g)}}go(0,[],0);return b}
const packT=(k,l)=>{const i=I[k],n=l.length,w=n+" "+(n>1?PL[i.pn]||i.pn:i.pn);if(i.u==="x")return i.k==="knoblauch"?w:`${w} (${l.reduce((a,b)=>a+b)} Stück)`;const u=[...new Set(l)];return w+(i.gr||i.pn==="Netz"?` (${u.length>1?l.map(x=>fq(x,i.u)).join(" + "):(n>1?"je ":"")+fq(u[0],i.u)})`:"")};
const gcache=new WeakMap;
function ganzQ(g,q){const i=I[g.k];
  if(g.u==="x"){const n=Math.max(1,Math.round(q));return{q:n,w:g.k==="knoblauch"?n+(n>1?" Zehen":" Zehe"):""}}
  if(i?.ganz){let b=null;const G=i.gr||[i.pk];const top=Math.min(6,Math.ceil(q/G[0])+1);const go=(j,l,s)=>{if(l.length&&s>=q*.7&&s<=q*(g.k==="mais"?3.3:1.4)&&(!b||Math.abs(s-q)<Math.abs(b.s-q)-1||(Math.abs(s-q)<=Math.abs(b.s-q)+1&&l.length<b.l.length)))b={s,l};if(l.length<top&&s<q*1.4)for(let x=j;x<G.length;x++)go(x,[...l,G[x]],s+G[x])};go(0,[],0);
    if(b)return{q:b.s,w:packT(g.k,b.l)}}
  if(i&&i.s&&(i.c==="g"||i.c==="b"||g.k==="gewürzgurken")){const n=Math.max(1,Math.round(q/i.s));return{q:n*i.s,w:n+(i.c==="b"?n>1?" Scheiben":" Scheibe":i.pn==="Bund"?" Bund":" Stück")}}
  return{q:Math.max(10,q>=300?Math.round(q/50)*50:Math.round(q/10)*10)}}
function gz(r,l,n){r=adj(r,l);if(!r)return r;let c=gcache.get(r);if(!c)gcache.set(r,c={});if(c[n])return c[n];const o={...r};let k=0,p=0;
  o.ing=r.ing.map(g=>{if(g.q==null)return g;const z=ganzQ(g,g.q*n),i=I[g.k];if(i&&g.u===i.u){const d=(z.q/n-g.q)*(i.u==="x"?i.s:1)/100;k+=d*i.kc;p+=d*i.pr}return{...g,q:z.q/n,w:z.w||""}});
  if(r.nw)o.nw=[Math.round((r.nw[0]+k)/10)*10,r.nw[1]==null?null:Math.round(r.nw[1]+p)];return c[n]=o}
const mt=(g,n)=>g.w||fq(g.q*n,g.u);
function fit(r){const t=cfg().kc;const n=cfg().n,w=l=>gz(r,l,n).nw[0];if(!t||!r.nw||Math.abs(w(0)-t)<=50)return 0;let b=0,d=Math.abs(w(0)-t);for(const l of[-1,1,2]){const x=Math.abs(w(l)-t);if(x<d-10){d=x;b=l}}return b}
const neu=(r,n,o)=>{const l=fit(r);return{r:r.id,n,...(l?{l}:{}),...o}};
/* Preise: je Markt aus preise.js, eigene und gescannte Preise gehen vor */
const {MK,preis,slug:ps,basis}=window.PREISE,MS=Object.keys(MK),eur=n=>n.toLocaleString("de-DE",{style:"currency",currency:"EUR"}),eu0=n=>Math.round(n)+" €";
const pr=(m,k)=>preis(m,k,S.prices,today());
const kosten=(m,l)=>{let s=0,o=0,b=0;for(const x of l){const p=x.b!=null&&I[x.k]&&(x.u==null||x.u===I[x.k].u)?pr(m,x.k):null;if(!p){o++;continue}const c=p.p*x.b;s+=c;if(p.q!=="s")b+=c}return{s,o,b}};
let laden="";            // gewählter Markt für die Anzeige, leer = der günstigste
const rang=l=>MS.map(m=>({m,...kosten(m,l)})).sort((a,b)=>a.s-b.s);
const markt=()=>MK[laden]?laden:K?.best||"aldi";
// Preis pro Portion nach verbrauchter Menge, plus 10 Cent für Öl und Gewürze
function portion(r,m=markt()){if(!r)return null;let s=0,o=0;for(const g of r.ing){if(g.q==null)continue;const p=I[g.k]&&g.u===I[g.k].u?pr(m,g.k):null;if(p)s+=p.p*g.q;else o++}if(!s)return null;return{s:s+(r.ing.some(g=>g.q==null)?.1:0),o}}
const poT=r=>{const p=portion(r);return p?(p.o?"ab ":"")+eur(p.s):""};
function merke(m,l,q,x=""){if(!MK[m]||!l.length)return null;const d=copy(S.prices[m]||{items:{}});delete d.at;d.items=d.items||{};for(const e of l)d.items[ps(e.k)]={p:e.p,q,x:e.x||x,...(e.ab?{ab:e.ab}:{}),...(e.url?{url:e.url}:{}),am:today()};return["prices/"+m,d]}
const all=()=>[...Object.keys(REZ),...Object.keys(S.recipes)].map(rez).filter(Boolean);
const noes=c=>String(c.no||"").toLowerCase().split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean);
function allowed(r,c){if(c.hide[r.id]||(c.veg&&!r.veg))return false;
  for(const w0 of noes(c)){const w=w0.replace(/[\s-]+/g,"")in A||all().some(q=>q.ing.some(g=>g.n.toLowerCase()===w0.replace(/[\s-]+/g,"")))?w0.replace(/[\s-]+/g,""):w0,s=w.length>3?w.replace(/(en|n|e|s)$/,""):w;if(s.length>2&&r.n.toLowerCase().includes(s))return false;const wk=keyOf(w);
    if(r.ing.some(g=>g.k===wk||s.length>2&&(g.n.toLowerCase().includes(s)||(I[g.k]?.al||[]).some(a=>a.includes(s)))))return false}return true}
const meal=(d,s)=>S.meals[d]?.[s]||null,title=x=>x.t||rez(x.r)?.n||"Gelöschtes Rezept";
// Reste zählen nur, solange am Abend davor wirklich dasselbe Gericht steht
const isRest=(d,s)=>{const x=meal(d,s),y=meal(addD(d,-1),"a");return s==="m"&&!!x?.rest&&!!x.r&&y?.r===x.r};
// Gericht einer Mahlzeit mit angepassten Mengen. Reste haben dieselbe Größe wie am Abend davor.
const rm=(d,s)=>{if(isRest(d,s)){d=addD(d,-1);s="a"}const x=meal(d,s);return x?.r?gz(rez(x.r),x.l,cookN(d,s)):null};
const kcal=(d,s)=>{const x=meal(d,s);if(!x)return 0;if(x.t){const m=x.t.match(/(\d{2,4})\s*kcal/i);return m?+m[1]:0}return rm(d,s)?.nw?.[0]||0};
const cookN=(d,s)=>{const x=meal(d,s),n=x.n||cfg().n,t=addD(d,1);return n+(s==="a"&&isRest(t,"m")?meal(t,"m").n||cfg().n:0)};
const open1=(d,s)=>{const t=today(),h=new Date().getHours();return d>t||(d===t&&(s==="m"?h<15:h<22))};
const daySet=(d,o)=>{const x={...(S.meals[d]||{}),...o};delete x.at;for(const k in x)if(!x[k])delete x[k];return["meals/"+d,Object.keys(x).length?x:null]};

/* Bestand und Bedarf */
function stock(){const m={};for(const id in S.pantry){const p=S.pantry[id],e=m[p.k]||(m[p.k]={q:0,unk:false,x:""});if(p.q==null||(I[p.k]&&p.u!==I[p.k].u))e.unk=true;else{e.q+=p.q;e.u=p.u}if(p.x&&(!e.x||p.x<e.x))e.x=p.x}return m}
// Nimmt aus dem Bestand, was da ist. Rückgabe: fehlende Menge, bei unklarer Menge "?"
function take(st,g,q){const e=st[g.k];if(!e)return q;if(e.u&&e.u!==g.u)return"?";const t=Math.min(e.q,q);e.q-=t;const f=q-t;return f>q*.05?(e.unk?"?":f):0}
function check(r,n,st=stock()){const o={miss:[],unk:[],tot:0,exp:0};for(const g of r.ing){if(g.q==null)continue;o.tot++;const x=st[g.k]?.x,f=take(st,g,g.q*n);if(f==="?")o.unk.push(g);else if(f)o.miss.push({...g,f});if(f!==g.q*n&&x&&gap(today(),x)<=5)o.exp++}return o}
const statT=(c)=>!c.miss.length?"alles da":c.miss.length===c.tot?"noch nichts da":c.miss.length===1?"es fehlt: "+c.miss[0].n:c.miss.length+" Zutaten fehlen";
function compute(){const st=stock(),t=today(),hz=cfg().hz,av={},need={},bas={},unk={};
  for(let i=0;i<35;i++){const d=addD(t,i);for(const s of["m","a"]){const x=meal(d,s);if(!x||x.ok||!x.r||isRest(d,s)||!open1(d,s))continue;const r=rm(d,s);if(!r)continue;const n=cookN(d,s),c={miss:[],unk:[],tot:0};av[d+s]=c;
    for(const g of r.ing){if(g.q==null){if(i<hz)bas[g.k]=g.n;continue}c.tot++;const q=g.q*n,f=take(st,g,q);if(f==="?"){c.unk.push(g);if(i<hz)unk[g.k]=g.n}else if(f)c.miss.push(g);
      if(i<hz){const key=g.k+"|"+g.u,e=need[key]||(need[key]={k:g.k,n:I[g.k]?.n||g.n,u:g.u,need:0,q:0,by:new Set});e.need+=q;if(typeof f==="number")e.q+=f;if(f&&f!=="?"){e.by.add(r.n);e.day=i}}}}}
  const list=[];for(const key in need){const e=need[key];if(e.q>e.need*.05)list.push({...e,id:slug(e.k+(I[e.k]?"":"-"+e.u)),...buy(e.k,e.q,e.u),by:[...e.by]})}
  return{av,list,bas,unk}}
// Aus dem Bedarf wird, was man wirklich ins Regal greift: ganze Packungen oder gerundete lose Ware
function buy(k,q,u){const i=I[k],nt="gebraucht: "+(k==="knoblauch"?Math.ceil(q)+" Zehen":fq(u==="x"?Math.ceil(q-.1):q,u));
  if(i&&(i.pk||i.gr)){const p=packs(k,q);return{b:p.s,t:packT(k,p.l),nt:Math.abs(p.s-q)<=p.s*.05?"":nt}}
  if(i&&u!=="x"&&i.s){const n=Math.max(1,Math.ceil(q/i.s-.1));return{b:n*i.s,t:n+" Stück",nt:""}}
  if(u==="g"||u==="ml"){const b=Math.ceil(q/50-.05)*50||50;return{b,t:fq(b,u),nt:""}}
  const b=Math.max(1,Math.ceil(q-.1));return{b,t:fq(b,u),nt:""}}
// Neue Ware einsortieren: gleiche Sorte ohne Datum wird zusammengezählt
function stow(items,ohne=new Set){const w={};for(const x of items){const i=I[x.k],p=x.p||i?.p||"V";
    let id=!x.x&&x.q!=null&&Object.keys({...S.pantry,...w}).find(j=>{if(ohne.has(j))return false;const y=w[j]||S.pantry[j];return y&&y.k===x.k&&y.u===x.u&&y.p===p&&!y.x&&y.q!=null});
    if(id){const y=w[id]||S.pantry[id];w[id]={...y,q:y.q+x.q}}else{w[uid()]={n:x.n,k:x.k,q:x.q??null,u:x.u,p,x:x.x||""}}}
  return Object.keys(w).map(id=>["pantry/"+id,w[id]])}
function consume(r,n){const w={},used=[];for(const g of r.ing){if(g.q==null)continue;let q=g.q*n;
    for(const id of Object.keys(S.pantry).filter(j=>S.pantry[j].k===g.k&&S.pantry[j].u===g.u&&S.pantry[j].q!=null).sort((a,b)=>(S.pantry[a].x||"9")<(S.pantry[b].x||"9")?-1:1)){
      if(q<=0)break;const cur=id in w?w[id]:S.pantry[id];if(!cur)continue;const t=Math.min(cur.q,q),rest=cur.q-t;q-=t;const was=copy(S.pantry[id]);delete was.at;used.push({id,q:t,was});w[id]=rest<(g.u==="x"?.1:2)?null:{...cur,q:rest}}}
  return{w:Object.keys(w).map(id=>["pantry/"+id,w[id]]),used}}

/* Planen: gewichtete Zufallswahl. Vorräte (vor allem bald ablaufende) ziehen an, Wiederholungen stoßen ab. */
function choose(d,s,st,ban,M){const c=cfg(),hist={};for(const x in M)for(const y of["m","a"]){const z=M[x][y];if(z?.r&&!(x===d&&y===s)){const g=Math.abs(gap(x,d));if(!(z.r in hist)||g<hist[z.r])hist[z.r]=g}}
  const near=[M[d]?.m,M[d]?.a,M[addD(d,-1)]?.a].map(x=>x&&rez(x.r)?.kind),pool=all().filter(r=>r[s]&&allowed(r,c)&&!ban.has(r.id)&&(!c.max||r.min<=c.max));let best=null,bs=-99;
  for(const r0 of pool){const r=gz(r0,fit(r0),c.n),k=check(r,c.n,copy(st)),h=hist[r.id]??99;let p=Math.random()*1.1+(k.tot?(k.tot-k.miss.length)/k.tot:0)*1.6+Math.min(2,k.exp)+(c.fav[r.id]?.7:0)+(r.plan?.25:0);
    p-=h<7?5:h<14?1.6:h<28?.8:0;if(r.kind!=="veg"&&near.includes(r.kind))p-=.7;if(c.kc)p-=r.nw?Math.min(3.5,Math.max(0,Math.abs(r.nw[0]-c.kc)-50)/35)+(r.l?.25:0):1;if(p>bs){bs=p;best=r0}}
  return best}
function plan(redo){const c=cfg(),M=copy(S.meals),st=stock(),from=addD(today(),off*7),ch=new Set;let n=0;
  if(redo)for(let i=0;i<7;i++){const d=addD(from,i);for(const s of["m","a"]){const x=M[d]?.[s];if(x&&x.r&&!x.ok&&!x.fix&&open1(d,s)){delete M[d][s];ch.add(d)}}}
  for(let i=0;i<7;i++){const d=addD(from,i);for(const s of["m","a"]){if(!c.sl.includes(s)||!open1(d,s)||M[d]?.[s])continue;const y=M[addD(d,-1)]?.a,yr=y&&!y.ok&&rez(y.r);let x;
    if(s==="m"&&c.reste&&yr&&yr.d&&open1(addD(d,-1),"a")&&Math.random()<.7)x={r:yr.id,n:c.n,rest:true};
    else{const r=choose(d,s,st,new Set,M);if(!r)continue;x=neu(r,c.n);check(gz(r,x.l,c.n),c.n,st)}
    M[d]={...(M[d]||{}),[s]:x};ch.add(d);n++}}
  if(!n){toast(all().some(r=>allowed(r,c))?"Hier ist schon alles geplant.":"Kein Rezept passt zu deinen Einstellungen.");return}
  const old=save([...ch].map(d=>{const x={...M[d]};delete x.at;return["meals/"+d,Object.keys(x).length?x:null]}));toast(n===1?"1 Mahlzeit geplant.":n+" Mahlzeiten geplant.",old)}
const seen={};
function swap(d,s){const x=meal(d,s);if(!x||x.ok)return;const b=seen[d+s]||(seen[d+s]=new Set),pick=()=>choose(d,s,stock(),new Set([...b,x.r]),S.meals);if(x.r)b.add(x.r);let r=pick();if(!r){b.clear();r=pick()}
  if(!r){toast("Kein anderes Rezept passt zu deinen Einstellungen.");return}set(d,s,neu(r,x.n||cfg().n),"Getauscht: "+r.n)}
// Setzt eine Mahlzeit. Hängen am nächsten Mittag Reste daran, ziehen die mit um.
function set(d,s,x,msg){const w=[],t=addD(d,1),nx=meal(t,"m"),had=s==="a"&&isRest(t,"m")&&!nx.ok;
  if(had&&x?.r!==meal(d,s)?.r){const r=x&&rez(x.r);w.push(daySet(t,{m:r&&r.d?{r:r.id,n:nx.n,rest:true}:null}))}
  w.push(daySet(d,{[s]:x}));const old=save(w);if(msg)toast(msg,old)}
function cooked(d,s){const x=meal(d,s);if(!x)return;
  if(x.ok){const w=[],seenId={};for(const u of x.used||[]){const c=seenId[u.id]||S.pantry[u.id];seenId[u.id]=c?{...c,q:(c.q||0)+u.q}:{...u.was,q:u.q}}
    for(const id in seenId){const y={...seenId[id]};delete y.at;w.push(["pantry/"+id,y])}
    const y={...x};delete y.ok;delete y.used;save([daySet(d,{[s]:y}),...w]);toast("Wieder offen"+(w.length?", Zutaten sind zurück in den Vorräten.":"."));return}
  const r=!isRest(d,s)&&rm(d,s),u=r?consume(r,cookN(d,s)):{w:[],used:[]},old=save([daySet(d,{[s]:{...x,ok:true,...(u.used.length?{used:u.used}:{})}}),...u.w]);
  toast(r?u.used.length?"Gekocht. Die Zutaten sind aus den Vorräten abgezogen.":"Als gekocht markiert.":"Abgehakt.",old)}

/* Anzeige */
let tab="plan",off=0,K=null,rf="alle",M=null,ck=null,pk=null,vid=null,rid=null;
const TABS={plan:"Wochenplan",shop:"Einkaufsliste",vor:"Vorräte",rez:"Rezepte"};
const kcT=r=>r?.nw?`${r.nw[0]} kcal`:"",nwT=r=>r.nw?`ca. ${r.nw[0]} kcal${r.nw[1]==null?"":`, ${r.nw[1]} g Protein`}`:"Kalorien unbekannt";
const tile=(r,c="")=>`<span class="k kE ${c}">${ART[r?.art]||ART.topf}</span>`;
function draw(){K=compute();{const l=korb();K.rang=rang(l);K.best=K.rang[0].m}const fo=document.activeElement?.dataset,fs=fo&&(fo.es?`[data-es="${fo.es}"][data-v="${CSS.escape(fo.v||"")}"]`:fo.tick?`[data-tick="${CSS.escape(fo.tick)}"]`:"");
  const n=K.list.filter(e=>!ticked(e)).length+Object.values(S.shop).filter(x=>!x.d).length,v=Object.keys(S.pantry).length;
  $("esTabs").innerHTML=Object.keys(TABS).map(t=>`<button role="tab" id="et-${t}" aria-controls="es-${t}" aria-selected="${t===tab}" data-es="tab" data-v="${t}">${TABS[t]}${t==="shop"&&n?`<i>${n}</i>`:t==="vor"&&v?`<i class="ru">${v}</i>`:""}</button>`).join("");
  for(const t in TABS)$("es-"+t).hidden=t!==tab;
  ({plan:drawPlan,shop:drawShop,vor:drawVor,rez:drawRez})[tab]();if($("dM").open)drawMeal();if($("dP").open)drawPick();if(fs&&document.activeElement===document.body)document.querySelector(fs)?.focus({preventScroll:true});window.BLchg?.()}
const extras=d=>(window.BLitems?.(d)||[]).filter(i=>i.k!=="G").slice(0,3).map(i=>`<small class="ex2 k${i.k}"><i></i>${esc((i.ev?.time?i.ev.time+" ":"")+i.t)}</small>`).join("");
function cell(d,s){const x=meal(d,s),gone=!open1(d,s),v=d+"|"+s;
  if(!x)return`<button class="em leer" aria-label="${SL[s]}essen für ${dayN(d)}, ${dm(d)} planen" data-es="pick" data-v="${v}"${gone?' data-old="1"':""}>${PLUS}<span>${SL[s]}</span></button>`;
  const r=rm(d,s),re=isRest(d,s),c=K.av[d+s],kt=kcal(d,s)?kcal(d,s)+" kcal":"";
  const sub=[x.ok?"Gekocht":x.t?"Eigener Eintrag":re?"Reste von gestern":r?r.min+" Min.":"",kt||(x.t?"":"Kalorien unbekannt"),!x.ok&&!re&&r?.nw?.[1]!=null?r.nw[1]+" g Protein":"",!x.ok&&!re&&r?poT(r):""].filter(Boolean).join(" · ");
  return`<div class="em${x.ok?" ok":""}"><button class="emb" data-es="open" data-v="${v}">${x.ok?`<span class="k">${CHECK}</span>`:tile(r,re||x.t?"blass":"")}<span><em>${SL[s]}${x.fix&&!x.ok?" · fest":""}</em><b>${esc(title(x))}</b><small>${esc(sub)}</small>${c&&!gone?`<small class="${c.miss.length?"mi":"da"}">${esc(statT(c))}</small>`:""}</span></button>${x.ok||gone||re||x.t?"":`<button class="ic" data-es="swap" data-v="${v}" aria-label="${esc(title(x))} gegen ein anderes Gericht tauschen">${SWAP}</button>`}</div>`}
function drawPlan(){const f=addD(today(),off*7),ds7=[...Array(7)].map((_,i)=>addD(f,i)),has=ds7.some(d=>["m","a"].some(s=>meal(d,s)?.r)),c=cfg(),hole=ds7.some(d=>[...c.sl].some(s=>!meal(d,s)&&open1(d,s))),redo=ds7.some(d=>["m","a"].some(s=>{const x=meal(d,s);return x?.r&&!x.ok&&!x.fix&&open1(d,s)}));
  $("epT").textContent=dm(f)+" bis "+dm(ds7[6]);
  $("epA").innerHTML=(hole&&off>=0?`<button class="btn" data-es="fill">${has?"Lücken füllen":"Woche planen"}</button>`:"")+(redo?`<button class="btn alt" data-es="redo">Neu mischen</button>`:"")+`<button class="btn alt" data-es="cfg">Einstellungen</button>`;
  $("epK").innerHTML=Object.keys(ZIEL).map(z=>`<button class="chip2" data-es="kc" data-v="${z}" aria-pressed="${+z===(c.kc||0)}">${ZIEL[z]}${+z?` <small>ca. ${z}</small>`:""}</button>`).join("");
  const wl=K.rang[0];$("epP").hidden=!wl.s;$("epP").innerHTML=wl.s?`<span>Einkauf für die nächsten ${c.hz} Tage: <b>ca. ${eu0(wl.s)}</b>, am günstigsten bei <b>${MK[wl.m].n}</b></span><button class="lnk" data-es="tab" data-v="shop">Preise ansehen</button>`:"";
  $("epI").textContent=has?"":`Ein Tipp plant die Woche für ${c.n} ${c.n===1?"Person":"Personen"}. Gerichte, für die schon etwas da ist, kommen zuerst dran.`;
  $("epD").innerHTML=ds7.map(d=>`<div class="ed${d===today()?" now":""}"><div class="edl"><b>${dayN(d)}</b><span>${dm(d)}</span>${kcal(d,"m")+kcal(d,"a")?`<span class="tk">${["m","a"].every(s=>kcal(d,s))?"zus. ":""}${(kcal(d,"m")+kcal(d,"a")).toLocaleString("de-DE")} kcal</span>`:""}${extras(d)}</div>${["m","a"].map(s=>cell(d,s)).join("")}</div>`).join("")}

const ticked=e=>{const t=S.ticks[e.id];return!!t&&t.q>=e.b*.95};
function rows(){const g={},put=(c,x)=>(g[c]||(g[c]=[])).push(x),ids=new Set;
  for(const e of K.list){ids.add(e.id);put(I[e.k]?.c||"s",{id:e.id,n:e.n,t:e.t,s:[e.nt,I[e.k]?.c==="f"&&e.day>2?"erst später dran, am besten einfrieren":"",e.by.length?"für "+e.by.slice(0,2).join(", ")+(e.by.length>2?" und mehr":""):""].filter(Boolean).join(" · "),d:ticked(e),auto:1,k:e.k,b:e.b,u:e.u})}
  // Schon im Wagen, aber nicht mehr im Plan: bleibt sichtbar, bis der Einkauf abgeschlossen ist
  for(const id in S.ticks)if(!ids.has(id)){const t=S.ticks[id];put(I[t.k]?.c||"s",{id,n:t.n,t:fq(t.q,t.u),s:"Schon im Wagen",d:true,auto:1,k:t.k,b:t.q,u:t.u})}
  for(const id in S.shop){const x=S.shop[id];put(I[x.k]?.c||"s",{id,n:x.n,t:fq(x.q,x.u),s:"",d:!!x.d,k:x.k,b:x.q??(I[x.k]?.pk||I[x.k]?.s&&(I[x.k].u==="x"?1:I[x.k].s)||null),u:x.q==null?undefined:x.u})}
  return Object.keys(REG).filter(c=>g[c]).map(c=>[c,g[c].sort((a,b)=>a.n.localeCompare(b.n,"de"))])}
const korb=()=>rows().flatMap(x=>x[1]);
const QT={b:"recherchiert",s:"geschätzt",a:"Angebot",du:"von dir",bon:"vom Kassenbon",web:"aus der Websuche"};
function drawMarkt(l){const R=K.rang,m=markt(),a=R[0],c=R.find(x=>x.m===m),bel=c.s?Math.round(c.b/c.s*100):0;$("emP").hidden=!l.length||!a.s;if($("emP").hidden)return;
  // Lohnt sich ein zweiter Markt? Jede Zeile dort, wo sie günstiger ist
  let two=null;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){let s=0;const w=[];for(const x of l){const p=pr(MS[i],x.k),q=pr(MS[j],x.k);if(!p||x.b==null||!I[x.k])continue;const u=p.p*x.b,v=q.p*x.b;s+=Math.min(u,v);if(Math.abs(u-v)>.3)w.push([x.n,u<v?MS[i]:MS[j],Math.abs(u-v)])}if(!two||s<two.s)two={s,p:[MS[i],MS[j]],w}}
  const spar=a.s-two.s,zw=two.p.find(x=>x!==a.m);
  $("emT").textContent=`Am günstigsten bei ${MK[a.m].n}: ca. ${eu0(a.s)}`;
  $("emL").innerHTML=R.map(x=>`<button class="mk" data-es="markt" data-v="${x.m}" aria-pressed="${x.m===m}"><b>${MK[x.m].n}</b><span>ca. ${eu0(x.s)}</span><small>${x.m===a.m?"am günstigsten":x.s-a.s<1?"fast gleich":"+ "+eu0(x.s-a.s)}</small></button>`).join("");
  $("emI").innerHTML=(spar>=2&&two.p.includes(a.m)?`<p>Mit einem zweiten Stopp bei ${MK[zw].n} sparst du noch etwa ${eu0(spar)}, vor allem bei: ${esc(two.w.filter(w=>w[1]===zw).sort((x,y)=>y[2]-x[2]).slice(0,4).map(w=>w[0]).join(", "))}.</p>`:"")
    +`<p>Preise in der Liste: ${MK[m].n}. ${bel} % der Summe sind recherchierte oder eigene Preise, der Rest ist geschätzt.${c.o?` ${c.o} ${c.o===1?"Sache":"Sachen"} ohne Preis nicht mitgerechnet.`:""}</p>`;
  const st=Object.values(S.prices).map(p=>p.web||"").sort().pop();$("emS").textContent=st?"Zuletzt online geprüft: "+dm(st):"Grundpreise vom 26.12.2026"}
function drawShop(){const g=rows(),l0=g.flatMap(x=>x[1]),hz=cfg().hz,n=g.reduce((a,x)=>a+x[1].length,0),d=g.reduce((a,x)=>a+x[1].filter(y=>y.d).length,0);
  $("ehZ").innerHTML=[3,7,14].map(z=>`<button class="chip2" data-es="hz" data-v="${z}" aria-pressed="${z===hz}">${z} Tage</button>`).join("");
  $("ehT").textContent=`Zutaten für alles, was bis ${WD[pd(addD(today(),hz-1)).getDay()]}, ${dm(addD(today(),hz-1))} geplant ist. Vorräte sind schon abgezogen.`;
  drawMarkt(l0);
  const zp=x=>{const p=x.b!=null&&I[x.k]&&(x.u==null||x.u===I[x.k].u)?pr(markt(),x.k):null;return p?{c:p.p*x.b,q:p.q}:null};
  $("esL").innerHTML=n?g.map(([c,a])=>`<section class="p"><h2>${REG[c]}</h2>${a.map(x=>`<div class="st${x.d?" on":""}"><label><input type="checkbox" data-tick="${esc(x.id)}" data-auto="${x.auto||""}"${x.d?" checked":""}><span><b>${esc(x.n)}</b>${x.s?`<small>${esc(x.s)}</small>`:""}</span><em>${esc(x.t)}</em></label>${I[x.k]?`<button class="pz${zp(x)?.q==="a"||zp(x)?.q==="web"?" an":""}" data-es="preis" data-v="${esc(x.id)}" aria-label="Preis für ${esc(x.n)} ansehen oder ändern">${zp(x)?eur(zp(x).c):"Preis?"}</button>`:""}${x.auto?x.d?"":`<button class="lnk" data-es="have" data-v="${esc(x.id)}" aria-label="${esc(x.n)} haben wir schon">Haben wir</button>`:`<button class="lnk" data-es="sdel" data-v="${esc(x.id)}" aria-label="${esc(x.n)} von der Liste nehmen">✕</button>`}</div>`).join("")}</section>`).join("")
    :`<section class="p"><h2>${Object.values(K.av).length?"Alles da":"Noch nichts auf der Liste"}</h2><p class="none">${Object.values(K.av).length?"Für die geplanten Gerichte habt ihr alles im Haus.":"Plan zuerst die Woche, dann stehen hier die fehlenden Zutaten. Eigene Sachen kannst du jederzeit eintragen."}</p></section>`;
  $("esF").hidden=!d;$("esF").innerHTML=`<span><b>${d} von ${n}</b> im Wagen, ca. ${eu0(kosten(markt(),l0.filter(x=>x.d)).s)}</span><button class="btn" data-es="done">Einkauf fertig</button>`;$("ehC").hidden=!n;
  const on=new Set(Object.values(S.shop).map(x=>x.k)),st=stock(),b=Object.keys(K.bas).filter(k=>!on.has(k)&&!st[k]&&!["salz","pfeffer"].includes(k)),u=Object.keys(K.unk);
  $("ehB").hidden=!b.length&&!u.length;
  $("ehB").innerHTML=(b.length?`<h2>Noch genug da?</h2><p class="none">Gewürze und Kleinkram für die geplanten Gerichte. Antippen setzt es auf die Liste.</p><div class="sug">${b.map(k=>`<button class="chip2" data-es="bas" data-v="${esc(k)}">${esc(K.bas[k])}</button>`).join("")}</div>`:"")+(u.length?`<p class="none" style="margin-top:14px">Ohne genaue Menge in den Vorräten, schau kurz nach: ${u.map(k=>esc(I[k]?.n||K.unk[k])).join(", ")}.</p>`:"")}
const left=x=>{const n=gap(today(),x);return n<0?"abgelaufen am "+dm(x):n===0?"läuft heute ab":n===1?"läuft morgen ab":n<=7?`noch ${n} Tage`:"bis "+pd(x).toLocaleDateString("de-DE",{day:"numeric",month:"numeric",year:"2-digit"})};
function drawVor(){const ids=Object.keys(S.pantry),st=stock(),c=cfg();
  $("evL").innerHTML=ids.length?["K","T","V"].map(p=>{const a=ids.filter(i=>(S.pantry[i].p||"V")===p).sort((x,y)=>{const a=S.pantry[x],b=S.pantry[y];return(a.x||"9")<(b.x||"9")?-1:(a.x||"9")>(b.x||"9")?1:a.n.localeCompare(b.n,"de")});
    return a.length?`<section class="p"><h2>${ORT[p]}</h2>${a.map(i=>{const x=S.pantry[i];return`<div class="st vo"><button data-es="vedit" data-v="${esc(i)}"><span><b>${esc(x.n)}</b>${x.x?`<small class="${gap(today(),x.x)<=3?"mi":""}">${left(x.x)}</small>`:""}</span><em>${x.q==null?"Menge offen":esc(x.k==="knoblauch"?fq(x.q,x.u,1)+" Zehen":fq(x.q,x.u))}</em></button><button class="lnk" data-es="leer" data-v="${esc(i)}" aria-label="${esc(x.n)} ist aufgebraucht">Leer</button></div>`}).join("")}</section>`:""}).join("")
    :'<section class="p"><h2>Was habt ihr noch da?</h2><p class="none">Schreib oben einfach auf, was in Kühlschrank, Tiefkühler und Schrank liegt. Der Wochenplan nutzt es zuerst, und die Einkaufsliste lässt es weg.</p></section>';
  const best=ids.length?all().filter(r=>allowed(r,c)).map(r=>gz(r,0,c.n)).map(r=>({r,k:check(r,c.n,copy(st))})).filter(x=>x.k.miss.length<x.k.tot).sort((a,b)=>b.k.exp-a.k.exp||a.k.miss.length/a.k.tot-b.k.miss.length/b.k.tot||a.k.miss.length-b.k.miss.length).slice(0,5):[];
  $("evB").hidden=!best.length;$("evB").innerHTML=`<h2>Das passt zu euren Vorräten</h2>`+best.map(({r,k})=>`<button class="rl" data-es="show" data-v="${esc(r.id)}">${tile(r)}<span><b>${esc(r.n)}</b><small>${r.nw?kcT(r)+" · ":""}${k.miss.length?"Fehlt: "+esc(k.miss.slice(0,4).map(g=>g.n).join(", "))+(k.miss.length>4?" und mehr":""):"Alles da"}</small></span></button>`).join("")}
const RF={alle:["Alle",()=>1],da:["Fast alles da",(r,k)=>k.miss.length<=2&&k.miss.length<k.tot],leicht:["Bis 500 kcal",r=>r.nw&&r.nw[0]<=500],viel:["Ab 600 kcal",r=>r.nw&&r.nw[0]>=600],billig:["Bis 2 €",r=>{const p=portion(r);return p&&!p.o&&p.s<=2}],schnell:["Bis 25 Min.",r=>r.min<=25],veg:["Vegetarisch",r=>r.veg],vor:["Zum Vorkochen",r=>r.d],fav:["Favoriten",r=>cfg().fav[r.id]],own:["Eigene",r=>r.own]};
function drawRez(){const c=cfg(),q=$("erQ").value.trim().toLowerCase(),st=stock();if(Object.keys(c.hide).some(i=>c.hide[i]))RF.hide=["Ausgeblendet",r=>cfg().hide[r.id]];else{delete RF.hide;if(rf==="hide")rf="alle"}
  $("erF").innerHTML=Object.keys(RF).map(f=>`<button class="chip2" data-es="rf" data-v="${f}" aria-pressed="${f===rf}">${RF[f][0]}</button>`).join("");
  const a=all().map(r=>gz(r,0,c.n)).map(r=>({r,k:check(r,c.n,copy(st))})).filter(({r,k})=>(rf==="hide"||!c.hide[r.id])&&RF[rf][1](r,k)&&(!q||r.n.toLowerCase().includes(q)||r.ing.some(g=>g.n.toLowerCase().includes(q)))).sort((x,y)=>!!c.fav[y.r.id]-!!c.fav[x.r.id]||x.r.n.localeCompare(y.r.n,"de"));
  $("erL").innerHTML=a.map(({r,k})=>`<button class="p rc" data-es="show" data-v="${esc(r.id)}">${tile(r)}<span><b>${esc(r.n)}${c.fav[r.id]?' <i class="fv">♥</i>':""}</b><small>${r.min} Min. · ${nwT(r)}${poT(r)?" · "+poT(r):""}</small>${Object.keys(S.pantry).length?`<small class="${k.miss.length?"":"da"}">${esc(statT(k))}</small>`:""}</span></button>`).join("")||`<p class="p none">${rf==="own"&&!q?"Noch kein eigenes Rezept. Leg oben dein erstes an.":"Kein Rezept gefunden."}</p>`}

/* Gericht ansehen, kochen, tauschen */
function openMeal(d,s,id){M=d?{d,s}:{id,n:cfg().n,l:rez(id)?fit(rez(id)):0};ck=null;drawMeal();show("dM");$("dM").scrollTop=0}
function drawMeal(){const x=M.d?meal(M.d,M.s):null;if(M.d&&!x){hide("dM");return}const r=M.d?rm(M.d,M.s):gz(rez(M.id),M.l,M.n),c=cfg(),b=$("dMb"),v=M.d?M.d+"|"+M.s:"";
  if(ck&&r){drawCook(r);return}
  const when=M.d?`${dayN(M.d)}, ${dm(M.d)} · ${SL[M.s]}`:"";
  if(!r){b.innerHTML=`<p class="wh">${esc(when)}</p><h2 id="dMt">${esc(x?title(x):"Rezept nicht gefunden")}</h2><div class="acts">${x?`<button class="btn" data-es="cooked" data-v="${v}">${x.ok?"Wieder öffnen":"Abhaken"}</button><button class="btn alt" data-es="pick" data-v="${v}">Etwas anderes wählen</button><button class="btn alt" data-es="mdel" data-v="${v}">Entfernen</button>`:""}<button class="lnk" data-es="close">Schließen</button></div>`;return}
  const re=M.d&&isRest(M.d,M.s),n=x?x.n||c.n:M.n,tot=M.d?cookN(M.d,M.s):n,k=x?.ok||re?null:M.d?K.av[M.d+M.s]||check(r,tot):check(r,tot),mi=new Set(k?.miss.map(g=>g.k)),un=new Set(k?.unk.map(g=>g.k)),t=M.d&&addD(M.d,1),rs=M.d&&M.s==="a"&&!x.ok&&open1(t,"m")&&(isRest(t,"m")||!meal(t,"m"));
  b.innerHTML=`${when?`<p class="wh">${esc(when)}</p>`:""}<h2 id="dMt">${esc(r.n)}</h2><p class="none">${[r.min+" Min.",r.nw?.[1]!=null?"ca. "+r.nw[1]+" g Protein pro Portion":"",r.veg?"vegetarisch":""].filter(Boolean).join(" · ")}</p>
  ${re?'<p class="note">Reste vom Abend davor. Gut durcherhitzen, dann ist das Essen fertig.</p>':""}
  <div class="pn"><span>Portionen${tot!==n?` <small>${tot} kochen, davon ${tot-n} für morgen Mittag</small>`:""}</span>${x?.ok?`<b>${n}</b>`:`<button class="ic" data-es="n" data-v="-1" aria-label="Eine Portion weniger">−</button><b>${n}</b><button class="ic" data-es="n" data-v="1" aria-label="Eine Portion mehr">+</button>`}</div>
  ${r.nw?`<div class="pn"><span>Kalorien <small>${esc(r.l?r.bei.length?`${r.l<0?"Ein Drittel weniger":r.l===1?"Ein Drittel mehr":"Zwei Drittel mehr"} ${r.bei.join(" und ")}`.replace(/^(Ein|Zwei)/,m=>"Etwa "+m.toLowerCase()):r.l<0?"Kleinere Portion":"Größere Portion":"Menge wie im Rezept")}</small></span>${x?.ok||re?`<b>${r.nw[0]}</b>`:`<button class="ic" data-es="lv" data-v="-1" aria-label="Weniger Kalorien"${(r.l||0)<=-1?" disabled":""}>−</button><b>${r.nw[0]}</b><button class="ic" data-es="lv" data-v="1" aria-label="Mehr Kalorien"${(r.l||0)>=2?" disabled":""}>+</button>`}</div>`:`<p class="note">Kalorien unbekannt, weil nicht alle Zutaten mit Menge bekannt sind.${r.own?" Du kannst sie beim Rezept unter „Bearbeiten“ eintragen.":""}</p>`}
  ${portion(r)&&!re?`<div class="pn"><span>Preis pro Portion<small>Für alle ${tot}: ${eur(portion(r).s*tot)} bei ${MK[markt()].n}${portion(r).o?", nicht alle Zutaten haben einen Preis":""}</small></span><b>${eur(portion(r).s)}</b></div>`:""}
  ${rs?`<label class="sw"><input type="checkbox" data-rest2="${v}"${isRest(t,"m")?" checked":""}><span>Doppelt kochen, Reste ${dayN(t)==="Morgen"?"morgen":"am "+dayN(t)} zum Mittag</span></label>`:""}
  ${re?"":`<h3>Zutaten für ${tot} ${tot===1?"Portion":"Portionen"}</h3><ul class="zu">${r.ing.map(g=>`<li class="${mi.has(g.k)?"mi":""}"><span>${esc(g.n)}</span><em>${g.q==null?"nach Geschmack":esc(mt(g,tot))}</em>${k&&g.q!=null?`<small>${mi.has(g.k)?"fehlt":un.has(g.k)?"prüfen":"da"}</small>`:"<small></small>"}</li>`).join("")}</ul>
  ${r.st.length?`<h3>Zubereitung</h3><ol class="stp">${r.st.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>`:""}`}
  ${M.d?"":`<div class="ein"><label class="f">Einplanen für<select id="einS">${[...Array(14)].flatMap((_,i)=>["m","a"].map(s=>{const d=addD(today(),i),y=meal(d,s);return open1(d,s)&&!y?.ok?`<option value="${d}|${s}"${M.einS===d+"|"+s?" selected":""}>${dayN(d)}${i>1?" "+dm(d):""}, ${SL[s]}${y?" (ersetzt "+esc(title(y))+")":""}</option>`:""})).join("")}</select></label><button class="btn" data-es="ein">Einplanen</button></div>`}
  <div class="acts main2">${re||!r.st.length||x?.ok?"":`<button class="btn" data-es="cook">Kochen starten</button>`}${M.d?`<button class="btn${re||x.ok?"":" alt"}" data-es="cooked" data-v="${v}">${x.ok?"Doch nicht gekocht":re?"Gegessen":"Gekocht"}</button>`:""}${M.d&&!x.ok?`<button class="btn alt" data-es="swap" data-v="${v}">Tauschen</button><button class="btn alt" data-es="pick" data-v="${v}">Selbst wählen</button>`:""}</div>
  <div class="acts sub2"><button class="lnk${c.fav[r.id]?" on":""}" data-es="fav" data-v="${esc(r.id)}" aria-pressed="${!!c.fav[r.id]}">${HEART}Favorit</button>${M.d&&!x.ok?`<button class="lnk" data-es="fix" data-v="${v}" aria-pressed="${!!x.fix}">${x.fix?"Nicht mehr festhalten":"Festhalten"}</button><button class="lnk" data-es="mdel" data-v="${v}">Entfernen</button>`:""}${M.d?"":`<button class="lnk" data-es="hide" data-v="${esc(r.id)}">${c.hide[r.id]?"Wieder vorschlagen":"Nicht mehr vorschlagen"}</button>`}${r.own&&!M.d?`<button class="lnk" data-es="redit" data-v="${esc(r.id)}">Bearbeiten</button>`:""}<button class="lnk" data-es="close">Schließen</button></div>`}
const minOf=s=>{const m=s.match(/(\d+) ?Min/);return m?+m[1]:0};
function drawCook(r){const n=r.st.length,s=r.st[ck.i],m=minOf(s),tot=M.d?cookN(M.d,M.s):M.n,low=s.toLowerCase(),now=r.ing.filter(g=>{const w=g.n.toLowerCase(),st=w.replace(/(en|n|e)$/,"");return low.includes(st)||(I[g.k]?.al||[]).some(a=>a.length>3&&low.includes(a))});
  $("dMb").innerHTML=`<p class="wh">Schritt ${ck.i+1} von ${n}</p><h2 id="dMt" class="kl">${esc(r.n)}</h2><div class="bar2" role="img" aria-label="Schritt ${ck.i+1} von ${n}"><i style="width:${(ck.i+1)/n*100}%"></i></div>
  <p class="gross">${esc(s)}</p>${now.some(g=>g.q!=null)?`<p class="none">${now.filter(g=>g.q!=null).map(g=>esc(mt(g,tot)+" "+g.n)).join(" · ")}</p>`:""}
  ${m?`<button class="btn alt" data-es="timer" data-v="${m}">Timer ${m} Min.</button>`:""}<p class="uhr" id="uhr" hidden></p>
  <div class="acts main2"><button class="btn alt" data-es="step" data-v="-1">${ck.i?"Zurück":"Zum Rezept"}</button>${ck.i<n-1?`<button class="btn" data-es="step" data-v="1">Weiter</button>`:`<button class="btn" data-es="fertig">${M.d?"Fertig gekocht":"Fertig"}</button>`}</div>`;tickT()}
/* Küchen-Timer: läuft weiter, auch wenn das Rezept zu ist */
let end=0,iv=0,ac=null,wl=null;
function beep(){try{[0,.3,.6,1.2,1.5,1.8].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.frequency.value=988;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.5,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.24);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.3)})}catch(e){}try{navigator.vibrate?.([300,150,300,150,500])}catch(e){}}
function tickT(){const u=$("uhr"),f=$("esU");if(!end){f.hidden=true;if(u)u.hidden=true;return}const s=Math.ceil((end-Date.now())/1000),t=s>0?Math.floor(s/60)+":"+p2(s%60):"Zeit ist um!";
  if(s<=0&&iv){clearInterval(iv);iv=0;beep()}if(u){u.hidden=false;u.textContent=t}f.hidden=$("dM").open;f.querySelector("b").textContent=t}
function startT(m){end=Date.now()+m*6e4;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch(e){}clearInterval(iv);iv=setInterval(tickT,500);tickT()}

/* Auswahl für eine Mahlzeit */
function drawPick(){const q=$("epQ").value.trim(),l=q.toLowerCase(),c=cfg(),st=stock();$("dPt").textContent=`${SL[pk.s]} am ${dayN(pk.d)==="Heute"||dayN(pk.d)==="Morgen"?dm(pk.d):dayN(pk.d)+", "+dm(pk.d)}`;
  const a=all().filter(r=>q||allowed(r,c)&&r[pk.s]).filter(r=>!q||r.n.toLowerCase().includes(l)||r.ing.some(g=>g.n.toLowerCase().includes(l))).map(r=>gz(r,fit(r),c.n)).map(r=>({r,k:check(r,c.n,copy(st))})).sort((x,y)=>!!c.fav[y.r.id]-!!c.fav[x.r.id]||x.k.miss.length/x.k.tot-y.k.miss.length/y.k.tot||x.r.n.localeCompare(y.r.n,"de"));
  $("epR").innerHTML=(q?`<button class="rl" data-es="ptext"><span class="k">${PLUS}</span><span><b>„${esc(q)}“ eintragen</b><small>Ohne Rezept. Kalorien zählen mit, wenn du sie dazuschreibst, z. B. „Döner 700 kcal“.</small></span></button>`:`<button class="rl" data-es="pauto"><span class="k">${SWAP}</span><span><b>Überrasch mich</b><small>Passend zu Vorräten und Woche</small></span></button>`)+a.map(({r,k})=>`<button class="rl" data-es="ptake" data-v="${esc(r.id)}">${tile(r)}<span><b>${esc(r.n)}</b><small>${[r.min+" Min.",kcT(r),poT(r)].filter(Boolean).join(" · ")}${Object.keys(S.pantry).length?" · "+esc(statT(k)):""}</small></span></button>`).join("")}

const offen=()=>[...Array(7)].flatMap((_,i)=>["m","a"].map(s=>[addD(addD(today(),off*7),i),s])).filter(([d,s])=>{const x=meal(d,s);return x?.r&&rez(x.r)&&!x.ok&&!isRest(d,s)&&open1(d,s)});
let pk2="";
const einh=k=>{const i=I[k];return i.pk?{t:`${i.pn} (${i.k==="knoblauch"?"10 Zehen":i.u==="x"?i.pk+" Stück":fq(i.pk,i.u)})`,f:i.pk}:i.u==="x"?{t:"Stück",f:1}:{t:i.u==="ml"?"Liter":"Kilo",f:1000}};
function drawPreis(){const i=I[pk2],h=einh(pk2);$("dZt").textContent=i.n;$("z-e").textContent="Preis pro "+h.t;
  $("z-l").innerHTML=MS.map(m=>{const p=pr(m,pk2);return`<label class="zz"><span><b>${MK[m].n}</b><small>${p?esc(QT[p.q]||"")+(p.x?" bis "+dm(p.x):""):"kein Preis"}${/^https:\/\//.test(p?.url||"")?` · <a href="${esc(p.url)}" target="_blank" rel="noopener">Quelle</a>`:""}</small></span><input data-z="${m}" inputmode="decimal" maxlength="7" autocomplete="off" aria-label="Preis bei ${MK[m].n} in Euro" value="${p?(p.p*h.f).toFixed(2).replace(".",","):""}"><i>€</i></label>`}).join("");
  $("z-l").querySelectorAll("input").forEach(e=>e.dataset.alt=e.value)}
const DL=["dZ","dM","dP","dV","dR","dO"],show=i=>{if(!$(i).open)$(i).showModal()},hide=i=>{if($(i).open)$(i).close()};
const part=v=>{const[d,s]=v.split("|");return[d,s]};
const jump=t=>{tab=t;draw();$("essen").scrollIntoView()};
function addPantry(s,from){const a=parseAll(s);if(!a.length)return 0;const old=save(stow(a));toast(a.length===1?nameQ(a[0],a[0].q)+" ist in den Vorräten.":a.length+" Sachen sind in den Vorräten.",old,from?["Ansehen",()=>jump("vor")]:null);return a.length}
function addShop(s,from){const a=parseAll(s);if(!a.length)return 0;const old=save(a.map(x=>["shop/"+uid(),{n:x.n,k:x.k,q:x.q,u:x.u,d:false}]));toast(a.length===1?nameQ(a[0],a[0].q)+" steht auf der Einkaufsliste.":a.length+" Sachen stehen auf der Einkaufsliste.",old,from?["Ansehen",()=>jump("shop")]:null);return a.length}
function rform(id){rid=id||null;const o=id?S.recipes[id]:null;$("dRt").textContent=id?"Rezept bearbeiten":"Eigenes Rezept";$("rf").reset();
  const v={n:o?.n||"",min:o?.min||30,per:o?.per||cfg().n,ing:o?.ing||"",st:o?.st||"",art:o?.art||"topf",kc:o?.kc||""};for(const k in v)$("r-"+k).value=v[k];$("r-m").checked=o?o.m!==false:true;$("r-a").checked=o?o.a!==false:true;$("r-d").checked=!!o?.d;$("r-del").hidden=!id;show("dR")}

const ACT={
  tab(v){tab=v;draw();$("et-"+v)?.focus({preventScroll:true})},prev(){off--;draw()},next(){off++;draw()},now(){off=0;draw()},
  fill(){plan(false)},redo(){plan(true)},close(){DL.forEach(hide)},
  cfg(){const c=cfg();$("o-n").value=c.n;$("o-m").checked=c.sl.includes("m");$("o-a").checked=c.sl.includes("a");$("o-r").checked=!!c.reste;$("o-v").checked=!!c.veg;$("o-x").value=c.max||0;$("o-no").value=c.no||"";show("dO")},
  open(v){openMeal(...part(v))},show(v){openMeal(null,null,v)},
  swap(v){swap(...part(v))},cooked(v){cooked(...part(v));if(!$("dM").open)return;hide("dM")},
  mdel(v){const[d,s]=part(v),t=title(meal(d,s));hide("dM");set(d,s,null,t+" ist aus dem Plan genommen.")},
  fix(v){const[d,s]=part(v),x=copy(meal(d,s));x.fix=!x.fix;save([daySet(d,{[s]:x})]);toast(x.fix?"Bleibt beim Neumischen stehen.":"Darf beim Neumischen getauscht werden.")},
  n(v){const x=M.d&&meal(M.d,M.s),n=Math.min(20,Math.max(1,(x?x.n||cfg().n:M.n)+ +v));if(x)save([daySet(M.d,{[M.s]:{...x,n}})]);else{M.einS=$("einS")?.value;M.n=n;drawMeal()}document.querySelector(`#dM [data-es=n][data-v="${v}"]`)?.focus()},
  lv(v){const x=M.d&&meal(M.d,M.s),l=Math.max(-1,Math.min(2,((x?x.l:M.l)||0)+ +v));if(x){const y={...x,l};if(!l)delete y.l;save([daySet(M.d,{[M.s]:y})])}else{M.einS=$("einS")?.value;M.l=l;drawMeal()}(document.querySelector(`#dM [data-es=lv][data-v="${v}"]:not(:disabled)`)||document.querySelector("#dM [data-es=lv]:not(:disabled)"))?.focus()},
  kc(v){setCfg({kc:+v});if(!offen().length){toast(+v?`Vorschläge jetzt mit etwa ${v} kcal pro Portion.`:"Kalorien spielen bei Vorschlägen keine Rolle mehr.");return}
    toast(+v?`Neue Vorschläge haben jetzt etwa ${v} kcal. Und der Plan?`:"Kalorien spielen bei Vorschlägen keine Rolle mehr.",null,["Mengen im Plan anpassen",ACT.mengen])},
  mengen(){const w={};let n=0;for(const[d,s]of offen()){const x=meal(d,s),l=fit(rez(x.r));if((x.l||0)===l)continue;const y={...x,l};if(!l)delete y.l;w[d]={...(w[d]||{}),[s]:y};n++}
    if(!n){toast("Die Mengen passen schon.");return}toast(n===1?"1 Gericht angepasst.":n+" Gerichte angepasst.",save(Object.keys(w).map(d=>daySet(d,w[d]))))},
  ein(){const[d,s]=part($("einS").value||"|");if(!s)return;const r=rez(M.id),n=M.n,l=M.l;hide("dM");set(d,s,{r:r.id,n,...(l?{l}:{}),fix:true},`${r.n} steht am ${dm(d)} im Plan.`)},
  fav(v){const f={...cfg().fav};if(f[v])delete f[v];else f[v]=true;setCfg({fav:f})},
  hide(v){const h={...cfg().hide};if(h[v])delete h[v];else h[v]=true;hide("dM");setCfg({hide:h});toast(h[v]?rez(v).n+" wird nicht mehr vorgeschlagen.":rez(v).n+" ist wieder dabei.")},
  cook(){ck={i:0};navigator.wakeLock?.request("screen").then(w=>wl=w).catch(()=>{});drawMeal();$("dM").scrollTop=0},
  step(v){ck.i+=+v;if(ck.i<0)ck=null;drawMeal();$("dM").scrollTop=0;$("dMb").querySelector(".main2 .btn:last-child")?.focus()},
  fertig(){const m=M;end=0;clearInterval(iv);iv=0;tickT();hide("dM");if(m.d&&!meal(m.d,m.s)?.ok)cooked(m.d,m.s)},
  timer(v){startT(+v)},tstop(){end=0;clearInterval(iv);iv=0;tickT()},
  pick(v){const[d,s]=part(v);pk={d,s};hide("dM");$("epQ").value="";drawPick();show("dP");$("epR").scrollTop=0},
  ptake(v){hide("dP");set(pk.d,pk.s,neu(rez(v),cfg().n,{fix:true}),rez(v).n+" ist eingeplant.")},
  ptext(){const t=$("epQ").value.trim().slice(0,80);hide("dP");if(t)set(pk.d,pk.s,{t,n:cfg().n,fix:true},"„"+t+"“ ist eingeplant.")},
  pauto(){const r=choose(pk.d,pk.s,stock(),new Set([meal(pk.d,pk.s)?.r]),S.meals);hide("dP");if(r)set(pk.d,pk.s,neu(r,cfg().n),r.n+" ist eingeplant.");else toast("Kein Rezept passt zu deinen Einstellungen.")},
  hz(v){setCfg({hz:+v})},
  have(v){const e=K.list.find(x=>x.id===v);if(!e)return;const old=save(stow([{n:e.n,k:e.k,q:e.q,u:e.u}]));toast(e.n+" ist als Vorrat eingetragen.",old)},
  markt(v){laden=v===K.best?"":v;draw()},
  preis(v){const x=korb().find(y=>y.id===v);if(!x)return;pk2=x.k;drawPreis();show("dZ")},
  zdel(){const w=[];for(const m of MS){const d=copy(S.prices[m]||{});if(!d.items?.[ps(pk2)])continue;delete d.items[ps(pk2)];delete d.at;w.push(["prices/"+m,d])}hide("dZ");if(w.length)toast("Wieder der Preis aus der Recherche.",save(w))},
  sdel(v){const o=S.shop[v];if(!o)return;toast(o.n+" ist von der Liste.",save([["shop/"+v,null]]))},
  bas(v){const old=save([["shop/"+uid(),{n:K.bas[v],k:v,q:null,u:I[v]?.u||"x",d:false}]]);toast(K.bas[v]?K.bas[v]+" steht auf der Liste.":(I[v]?.n||v)+" steht auf der Liste.",old)},
  done(){const inn=[],del=[];let o=0;for(const id in S.ticks){const t=S.ticks[id];inn.push(t);del.push(["ticks/"+id,null])}
    for(const id in S.shop){const x=S.shop[id];if(!x.d)continue;del.push(["shop/"+id,null]);if(I[x.k]){const i=I[x.k];inn.push({n:x.n,k:x.k,q:x.q??(i.pk||null),u:i.u})}else o++}
    const old=save([...del,...stow(inn)]);toast(`${inn.length} ${inn.length===1?"Lebensmittel ist":"Lebensmittel sind"} jetzt in den Vorräten.${o?` ${o} andere ${o===1?"Sache":"Sachen"} abgehakt.`:""}`,old)},
  async copy(){const t=rows().map(([c,a])=>{const b=a.filter(x=>!x.d);return b.length?REG[c]+"\n"+b.map(x=>"- "+x.n+(x.t?", "+x.t:"")).join("\n"):""}).filter(Boolean).join("\n\n");try{await navigator.clipboard.writeText(`Einkaufsliste (${MK[markt()].n}, ca. ${eu0(kosten(markt(),korb().filter(x=>!x.d)).s)})\n\n`+t);toast("Liste kopiert. Du kannst sie jetzt verschicken.")}catch(e){toast("Kopieren ist hier leider nicht erlaubt.")}},
  vedit(v){const x=S.pantry[v];if(!x)return;vid=v;$("v-n").value=x.n;const i=I[x.k];$("v-q").value=x.q==null?"":String(Math.round(x.q*100)/100).replace(".",",");$("v-u").value=x.u==="g"||x.u==="ml"||x.u==="x"?x.u:"Packung";$("v-p").value=x.p||"V";$("v-x").value=x.x||"";show("dV")},
  leer(v){const x=S.pantry[v];if(!x)return;hide("dV");const old=save([["pantry/"+v,null]]);toast(x.n+" ist aufgebraucht.",old,["Auf die Einkaufsliste",()=>{save([["shop/"+uid(),{n:x.n,k:x.k,q:null,u:x.u,d:false}]]);toast(x.n+" steht auf der Einkaufsliste.")}])},
  vdel(){if(vid)ACT.leer(vid)},
  rf(v){rf=v;drawRez();document.querySelector(`#erF [data-v="${v}"]`)?.focus({preventScroll:true})},rnew(){rform()},redit(v){hide("dM");rform(v)},
  rdel(){const id=rid;if(!id)return;hide("dR");toast("Rezept gelöscht.",save([["recipes/"+id,null]]))},
  tact(v){const a=tact[+v];try{$("esT").hidePopover()}catch(e){}a?.[1]()},uhr(){if(M)show("dM");tickT()}};
const FREE=["markt","tab","prev","next","now","close","rf","tact","uhr","tstop","timer"];
document.addEventListener("click",e=>{const b=e.target.closest("[data-es]");if(!b)return;if(mode==="load"&&!FREE.includes(b.dataset.es)){toast("Einen Moment, die Daten laden noch.");return}ACT[b.dataset.es](b.dataset.v)});
document.addEventListener("change",e=>{const c=e.target;
  if(c.dataset.tick!==undefined){if(mode==="load"){c.checked=!c.checked;return}const id=c.dataset.tick;
    if(c.dataset.auto){const x=K.list.find(y=>y.id===id);save([["ticks/"+id,c.checked&&x?{n:x.n,k:x.k,q:x.b,u:x.u}:null]])}else save([["shop/"+id,{...S.shop[id],d:c.checked}]]);
    document.querySelector(`[data-tick="${CSS.escape(id)}"]`)?.focus({preventScroll:true})}
  if(c.dataset.rest2){const[d,s]=part(c.dataset.rest2),x=meal(d,s),t=addD(d,1);save([daySet(t,{m:c.checked?{r:x.r,n:x.n||cfg().n,rest:true}:null})])}});
document.addEventListener("submit",e=>{const f=e.target;if(!["ehF","evF","vf","rf","of","zf"].includes(f.id))return;e.preventDefault();if(mode==="load"){toast("Einen Moment, die Daten laden noch.");return}
  if(f.id==="ehF"){if(addShop($("ehI").value))$("ehI").value=""}
  else if(f.id==="zf"){const h=einh(pk2),w=[];f.querySelectorAll("[data-z]").forEach(i=>{if(i.value===i.dataset.alt)return;const v=numV(i.value.replace("€","").trim());if(v>0&&v<500)w.push(merke(i.dataset.z,[{k:pk2,p:v/h.f}],"du"))});hide("dZ");if(w.length)toast("Preis gemerkt.",save(w))}
  else if(f.id==="evF"){if(addPantry($("evI").value))$("evI").value=""}
  else if(f.id==="vf"){const o=S.pantry[vid],n=$("v-n").value.trim();hide("dV");if(!o||!n)return;const q=$("v-q").value.trim()?numV($("v-q").value.trim()):null;
    if(q===0){ACT.leer(vid);return}const k=n===o.n?o.k:keyOf(n),b=base(k,q>0?q:null,$("v-u").value);save([["pantry/"+vid,{n,k,q:b.q,u:b.u,p:$("v-p").value,x:$("v-x").value}]])}
  else if(f.id==="of"){const sl=($("o-m").checked?"m":"")+($("o-a").checked?"a":"");hide("dO");setCfg({n:Math.min(20,Math.max(1,Math.round(+$("o-n").value)||3)),sl:sl||"a",reste:$("o-r").checked,veg:$("o-v").checked,max:+$("o-x").value||0,no:$("o-no").value.trim()});toast("Gespeichert. Gilt ab dem nächsten Planen.")}
  else{const n=$("r-n").value.trim();if(!n)return;const id=rid||"r"+uid();hide("dR");save([["recipes/"+id,{n,min:Math.max(1,+$("r-min").value||30),per:Math.max(1,+$("r-per").value||1),ing:$("r-ing").value.trim(),st:$("r-st").value.trim(),art:$("r-art").value,kc:Math.max(0,Math.min(3000,Math.round(+$("r-kc").value)||0)),m:$("r-m").checked,a:$("r-a").checked,d:$("r-d").checked}]]);tab="rez";draw();toast(n+" ist gespeichert.",null,["Einplanen",()=>openMeal(null,null,id)])}});
$("erQ").addEventListener("input",drawRez);$("epQ").addEventListener("input",drawPick);
$("epQ").addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();const b=$("epR").querySelector("[data-es=ptake]");if(!$("epQ").value.trim())ACT.pauto();else if(b)b.click();else ACT.ptext()});
$("esTabs").addEventListener("keydown",e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;const k=Object.keys(TABS);ACT.tab(k[(k.indexOf(tab)+d+4)%4])});
DL.forEach(i=>$(i).addEventListener("click",e=>{if(e.target===$(i)&&["dM","dP"].includes(i))$(i).close()}));
$("dM").addEventListener("close",()=>{ck=ck&&end?ck:null;wl?.release?.().catch(()=>{});wl=null;tickT()});

/* Für Heute-Übersicht und Suchleiste */
window.ESSEN={kern:{parseAll,keyOf,base,fq,stow,save,toast,esc,I,A,codes:()=>S.codes,UN,pantry:()=>S.pantry,MK,merke,eur,basis,pr,ps,preise:()=>S.prices,korb:()=>korb(),ready:()=>mode!=="load"},redraw(){if(tab==="plan"&&mode!=="load")drawPlan()},
  tag:d=>["m","a"].filter(s=>meal(d,s)).map(s=>{const x=meal(d,s),r=rez(x.r),kt=kcal(d,s);return{l:ART[r?.art]||ART.topf,t:title(x),s:SL[s]+(x.ok?" · gekocht":isRest(d,s)?" · Reste":r?" · "+r.min+" Min.":"")+(kt?" · "+kt+" kcal":""),v:d+"|"+s}}),
  find(q){const m=s=>String(s||"").toLowerCase().includes(q),o=[];
    for(const id in S.pantry){const p=S.pantry[id];if(m(p.n))o.push({k:"E",l:ART.topf,t:p.n,s:"Vorrat"+(p.q!=null?": "+fq(p.q,p.u):""),f(){jump("vor");ACT.vedit(id)}})}
    for(const id in S.shop){const p=S.shop[id];if(m(p.n))o.push({k:"E",l:"✓",t:p.n,s:"Auf der Einkaufsliste",f(){jump("shop")}})}
    all().filter(r=>m(r.n)).slice(0,4).forEach(r=>o.push({k:"E",l:ART[r.art],t:r.n,s:"Rezept, "+r.min+" Min."+(r.nw?", "+kcT(r):""),f(){openMeal(null,null,r.id)}}));return o},
  // „Milch auf die Einkaufsliste“, „Wir haben noch 500 g Reis“, „Kauf 6 Eier“
  adds(raw){let t=" "+raw.trim().replace(/[.!?]+$/,"")+" ",shop=0,pan=0;const cut=r=>{const n=t.replace(r," ");const h=n!==t;t=n;return h};
    if(cut(/\s(?:mit\s+)?(?:auf|in)\s+(?:die\s+|den\s+|der\s+)?(?:einkaufsliste|einkaufszettel|liste)(?=\s)/i)|cut(/^\s*(?:einkaufsliste|einkaufszettel|einkaufen|kaufen|kaufe?(?:\s+bitte)?|wir brauchen(?: noch)?|ich brauche(?: noch)?)\s*[:,]?(?=\s)/i)|cut(/\s(?:ein)?kaufen\s*$/i))shop=1;
    else if(cut(/^\s*(?:wir haben|ich habe|es (?:ist|sind)|da (?:ist|sind))(?:\s+noch)?(?=\s)/i)|cut(/\s(?:zu|in|als)\s+(?:den\s+|die\s+)?(?:vorräte[n]?|vorrat)(?=\s)/i)|cut(/^\s*vorr(?:äte|at)\s*[:,]?(?=\s)/i))pan=1;
    if(shop||pan)t=t.replace(/^\s*(?:setz|setze|schreib|schreibe|pack|packe|trag|trage|tu|füg|füge|nimm)\s+(?:bitte\s+)?/i," ").replace(/\s(?:zu ?hause|daheim|im haus|im kühlschrank|im tiefkühler|im schrank|da|übrig|hinzu|dazu|setzen|schreiben|eintragen)(?=\s)/gi," ");
    t=t.trim()||raw.trim();const short=t.length>44?t.slice(0,42)+"…":t;
    const a={k:"E",l:"+",add:1,t:`„${short}“ auf die Einkaufsliste`,s:"Einkaufsliste",f(){if(mode==="load")toast("Einen Moment, die Daten laden noch.");else addShop(t,1)}},b={k:"E",l:"+",add:1,t:`„${short}“ zu den Vorräten`,s:"Haben wir zu Hause",f(){if(mode==="load")toast("Einen Moment, die Daten laden noch.");else addPantry(t,1)}};
    const sure=!!pan&&/\bnoch\b|vorr|zu ?hause|daheim|übrig|im haus|kühlschrank|tiefkühler/i.test(raw);return{hits:pan?[b,a]:[a,b],clear:!!shop||sure,sure}},
  pos:()=>({tab,off,rf,i:["ehI","evI","erQ"].map(i=>$(i).value),r:$("dR").open?{rid,f:["n","min","per","ing","st","art","kc"].map(k=>$("r-"+k).value),c:["m","a","d"].map(k=>$("r-"+k).checked)}:null}),
  async start(h){if(h){tab=TABS[h.tab]?h.tab:tab;off=h.off|0;rf=RF[h.rf]?h.rf:rf;["ehI","evI","erQ"].forEach((i,n)=>$(i).value=h.i?.[n]||"")}
    draw();state();if(h?.r){rform();rid=h.r.rid;["n","min","per","ing","st","art","kc"].forEach((k,n)=>$("r-"+k).value=h.r.f[n]??"");["m","a","d"].forEach((k,n)=>$("r-"+k).checked=h.r.c[n])}
    const last=()=>{const x=BOX.last(LS);if(x)for(const c in S)S[c]={...x[c],...S[c]};for(const p in O)apply(p,O[p].d);for(const[p,d]of pend)apply(p,d)};
    const go=m=>{if(mode!=="load")return;mode=m;state();draw();flush()};
    const slow=setTimeout(()=>{if(mode==="load"&&db&&BOX.last(LS)){last();go("db")}},10000);
    try{db=await window.claude?.use?.("db")}catch(e){db=null}
    if(!db){clearTimeout(slow);last();go("local");return}
    const got=new Set,mark=c=>{got.add(c);if(got.size===COL.length+1&&!live){clearTimeout(slow);live=true;BOX.keep(LS,S);go("db")}},fail=()=>{$("esSt").textContent="Verbindung unterbrochen. Bitte die Seite neu öffnen."};
    let raf=0;const later=()=>{if(!raf)raf=setTimeout(()=>{raf=0;if(mode!=="load")draw()},30)};
    for(const c of COL)db.collection(c).onSnapshot(sn=>{const o={},f=sn.metadata?.fromCache;sn.docs.forEach(x=>o[x.id]=copy(x.data()));if(!f)for(const p in O)if(p.startsWith(c+"/"))settle(p,o[p.split("/")[1]]);
      pend.forEach((d,p)=>{const[k,id]=p.split("/");if(k===c){if(d)o[id]=copy(d);else delete o[id]}});S[c]=o;if(!f)mark(c);later()},fail);
    db.doc("meta/essen").onSnapshot(sn=>{const f=sn.metadata?.fromCache;if(!f)settle("meta/essen",sn.exists?sn.data():null);if(!pend.has("meta/essen"))S.meta=sn.exists?copy(sn.data()):{};if(!f)mark("meta");later()},fail)}};
}
