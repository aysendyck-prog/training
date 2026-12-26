// Verbindet essen.js und scan.js mit der gemeinsamen Datenbank und der Spracherkennung des Browsers.
// Der Code aus dem Link bestimmt, welcher Haushalt geladen wird: h/<Code>/<Sammlung>/<Eintrag>.
window.HAUS=(()=>{const K="essen-code",ok=c=>/^[A-Za-z0-9]{24,64}$/.test(c||""),aus=s=>{const m=String(s||"").match(/[A-Za-z0-9]{24,64}(?![A-Za-z0-9])/g);return m?m[m.length-1]:""};
  let code=ok(location.hash.slice(1))?location.hash.slice(1):"";
  if(!code)try{const c=localStorage.getItem(K);if(ok(c))code=c}catch(e){}
  const merk=c=>{code=c;try{localStorage.setItem(K,c)}catch(e){}if(location.hash!=="#"+c)history.replaceState(null,"","#"+c)};
  if(code)merk(code);
  return{code:()=>code,merk,aus,weg(){code="";try{localStorage.removeItem(K)}catch(e){}},link:()=>location.origin+location.pathname+"#"+code,gesperrt:null}})();
// Merkzettel: jede Änderung liegt sofort auf dem Gerät, bis die Datenbank sie bestätigt hat
window.BOX=(()=>{const K="essen-offen-v1",
  rd=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){return{}}},wr=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
  return{add(p,t,d){const o=rd();o[p]={t,d};wr(o)},done(p,t){const o=rd();if(o[p]&&o[p].t===t){delete o[p];wr(o)}},mine(re){const o=rd(),r={};for(const p in o)if(re.test(p))r[p]=o[p];return r},
    keep(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},last(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}}})();
{
let db;
function datenbank(){if(db!==undefined)return db;db=null;const V=window.VERBINDUNG,c=window.HAUS.code();if(!V||!c||!window.firebase)return db;
  const f=firebase.initializeApp(V).firestore();f.settings({ignoreUndefinedProperties:true,merge:true});const h=f.collection("h").doc(c);
  // Zwischenstände ohne Serverkontakt nicht weiterreichen: Sie könnten leer sein und den letzten Stand überdecken
  const hoer=(q,cb)=>q.onSnapshot({includeMetadataChanges:true},s=>{if(!s.metadata.fromCache&&!s.metadata.hasPendingWrites)cb(s)},e=>{if(e?.code==="permission-denied")window.HAUS.gesperrt?.()});
  const doc=p=>{const[a,b]=p.split("/");return h.collection(a).doc(b)};
  return db={doc:p=>({set:d=>doc(p).set(d),delete:()=>doc(p).delete(),onSnapshot:cb=>hoer(doc(p),cb)}),collection:n=>({onSnapshot:cb=>hoer(h.collection(n),cb)})}}
let dik;
function diktat(){if(dik!==undefined)return dik;const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return dik=null;
  const P=[],F=[],S=[];let r=null,st="idle",halt=false;const zu=(s,reason)=>{if(st===s)return;st=s;S.forEach(f=>f({state:s,reason}))};
  const ART={"not-allowed":"not_granted","service-not-allowed":"unavailable","language-not-supported":"unavailable","audio-capture":"unavailable"};
  return dik={active:()=>st!=="idle",onPartial:f=>P.push(f),onFinal:f=>F.push(f),onState:f=>S.push(f),
    start:()=>new Promise((gut,schlecht)=>{let grund="",fertig=0;halt=false;r=new R();r.lang="de-DE";r.continuous=true;r.interimResults=true;zu("starting");
      r.onstart=()=>{zu("listening");gut()};
      r.onresult=e=>{let t="";for(let i=0;i<e.results.length;i++){const x=e.results[i],w=x[0].transcript.trim();if(!w)continue;if(x.isFinal){if(i>=fertig){fertig=i+1;F.forEach(f=>f({text:" "+w}))}}else t+=" "+w}P.forEach(f=>f({text:t}))};
      r.onerror=e=>{if(e.error!=="no-speech"&&e.error!=="aborted")grund=ART[e.error]||"upstream_error"};
      r.onend=()=>{const z=grund||"stopped";if(st==="starting")schlecht({code:z});zu("idle",z)};
      try{r.start()}catch(e){zu("idle","upstream_error");schlecht({code:"upstream_error"})}}),
    stop:async()=>{if(st==="idle"||halt)return;halt=true;try{r.stop()}catch(e){}}}}
window.claude={use:async n=>n==="db"?datenbank():n==="dictation"?diktat():null};
}
