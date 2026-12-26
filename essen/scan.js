// Vorräte per Strichcode scannen oder einsprechen. Gespeichert wird erst nach der Kontrolle.
// Nutzt Zutatenlogik und Speicher aus essen.js über window.ESSEN.kern.
{
const {parseAll,keyOf,base,fq,stow,save,toast,esc,I,A,UN,pantry,ready,codes}=window.ESSEN.kern,$=i=>document.getElementById(i);
let dic=null,rev=[],mine=false,said="",quiet=0;
const show=()=>{if(!$("dC").open)$("dC").showModal()};
const have=k=>Object.values(pantry()).filter(p=>p.k===k);
function review(list,dazu){rev=list.map(e=>{const k=e.k||keyOf(e.n||"-"),h=have(k);return{...e,p:e.p||I[k]?.p||"V",x:e.x||"",on:!(h.length&&e.q==null),neu:!!dazu}});if(!rev.length)return false;rows();show();$("dC").scrollTop=0;return true}
const opt=(o,v)=>Object.keys(o).map(k=>`<option value="${k}"${k===v?" selected":""}>${o[k]}</option>`).join("");
const note=(e,i)=>{const h=have(keyOf(e.n||"-"));if(!h.length)return"";const q=h.map(p=>p.q==null?"ohne Menge":fq(p.q,p.u)).join(" und ");
  return`<span>Schon eingetragen: ${esc(q)}</span><select data-c="neu" data-i="${i}" aria-label="Was passiert mit dem alten Eintrag">${opt({0:"Ersetzen",1:"Dazuzählen"},e.neu?"1":"0")}</select>`};
function rows(){$("dCt").textContent="Stimmt das so?";  $("cR").innerHTML=rev.map((e,i)=>`<li class="cz${e.on?"":" aus"}"><input type="checkbox" data-c="on" data-i="${i}" id="c-on${i}"${e.on?" checked":""} aria-label="${esc(e.n||"Neue Zeile")} übernehmen"><input data-c="n" data-i="${i}" value="${esc(e.n)}" maxlength="80" autocomplete="off" aria-label="Lebensmittel" placeholder="Was?">
   <div class="cz2"><input data-c="q" data-i="${i}" value="${e.q==null?"":e.q%1?String(Math.round(e.q*100)/100).replace(".",","):String(e.q)}" inputmode="decimal" maxlength="7" autocomplete="off" placeholder="Menge" aria-label="Menge"><select data-c="u" data-i="${i}" aria-label="Einheit">${opt({g:"g",ml:"ml",x:"Stück",Packung:"Packung"},e.u)}</select><select data-c="p" data-i="${i}" aria-label="Lagerort">${opt({K:"Kühl",T:"Gefroren",V:"Schrank"},e.p)}</select>${e.x?`<label class="czx">Haltbar bis<input type="date" data-c="x" data-i="${i}" value="${e.x}"></label>`:""}</div><div class="czn">${note(e,i)}</div>${e.info?`<small class="czi">${esc(e.info)}</small>`:""}</li>`).join("");count()}
const count=()=>{const n=rev.filter(e=>e.on&&e.n.trim()).length;$("cS").textContent=n?n+" übernehmen":"Nichts ausgewählt";$("cS").disabled=!n};
$("cR").addEventListener("input",ev=>{const t=ev.target,e=rev[t.dataset.i],c=t.dataset.c;if(!e||!c)return;
  if(c==="on"){e.on=t.checked;t.closest("li").classList.toggle("aus",!e.on)}else if(c==="q"){const q=parseFloat(t.value.replace(",","."));e.q=q>0?q:null}else if(c==="neu")e.neu=t.value==="1";else e[c]=t.value;
  if(c==="n")t.closest("li").querySelector(".czn").innerHTML=note(e,t.dataset.i);count()});
function take(){if(!ready()){toast("Einen Moment, die Daten laden noch.");return}
  const l=rev.filter(e=>e.on&&e.n.trim()).map(e=>{const n=e.n.trim(),k=keyOf(n),b=base(k,e.q,e.u);return{n:n[0].toUpperCase()+n.slice(1),k,q:b.q,u:b.u,p:e.p,x:e.x,neu:e.neu,code:e.code,mal:e.mal||1,roh:{q:e.q,u:e.u}}});if(!l.length)return;
  const weg=new Set(l.filter(e=>!e.neu).map(e=>e.k)),del=Object.keys(pantry()).filter(i=>weg.has(pantry()[i].k));
  // Strichcodes merken: Beim nächsten Mal steht gleich der richtige Name da, auch bei der Familie
  const cs=l.filter(e=>e.code).map(e=>["codes/"+e.code,{n:e.n,q:e.roh.q==null?null:e.roh.q/e.mal,u:e.roh.u,p:e.p}]);
  const put=stow(l,new Set(del)),old=save([...del.map(i=>["pantry/"+i,null]),...put,...cs]).filter(x=>!x[0].startsWith("codes/"));rev=[];$("dC").close();$("evI").value="";
  toast(l.length===1?l[0].n+" ist in den Vorräten.":l.length+" Sachen sind in den Vorräten.",old)}

/* Strichcode: Kamera läuft, bis man fertig ist. Unbekannte Codes schlägt Open Food Facts nach. */
let strom=null,lauf=0,funde=[],leser=null;
const pruef=c=>{if(!/^(\d{8}|\d{12,13})$/.test(c))return false;const d=[...c].map(Number),p=d.pop();return(10-d.reverse().reduce((s,x,i)=>s+x*(i%2?1:3),0)%10)%10===p};
// Produktname auf eine Zutat aus dem Katalog bringen: längster bekannter Name, der als ganzes Wort vorkommt
function zutat(t){const s=" "+t.toLowerCase().replace(/[^a-zäöüß0-9-]+/g," ")+" ";let b="";for(const a in A)if(a.length>b.length&&s.includes(" "+a+" "))b=a;return b?I[A[b]].n:""}
async function nachschlagen(f){const g=codes()[f.code];if(g){Object.assign(f,{n:g.n,q1:g.q,u:g.u,p:g.p,info:""});return}
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000),r=await fetch("https://world.openfoodfacts.org/api/v2/product/"+f.code+".json?fields=product_name_de,product_name,generic_name_de,brands,quantity,product_quantity,product_quantity_unit",{signal:c.signal});clearTimeout(t);
    if(r.status!==404&&!r.ok)throw 0;const p=(await r.json()).product;if(!p){f.info="Unbekannter Strichcode, bitte benennen. Er wird dann gemerkt.";return}
    const roh=String(p.product_name_de||p.product_name||p.generic_name_de||"").trim().slice(0,80),z=zutat(roh+" "+(p.generic_name_de||""));f.n=z||roh;f.info=roh?"Produkt: "+[String(p.brands||"").split(",")[0],roh].filter(Boolean).join(" ").slice(0,100):"Kein Name hinterlegt, bitte benennen.";
    const e=String(p.product_quantity_unit||"").toLowerCase();let q=+p.product_quantity,u=e==="ml"||e==="g"?e:"";
    if(!(q>0)||!u){const m=String(p.quantity||"").toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cl|l|stück|stk|st)(?![a-zäöü])/);if(m){q=parseFloat(m[1].replace(",","."));u=m[2];if(u==="kg"||u==="l")q*=1000,u=u==="kg"?"g":"ml";if(u==="cl")q*=10,u="ml";if(u[0]==="s")u="x"}}
    if(q>0&&q<50000&&u){f.q1=q;f.u=u}}
  catch(e){f.info="Keine Verbindung zum Nachschlagen, bitte selbst benennen."}}
const liste=()=>{$("bL").innerHTML=funde.map(f=>`<li><span>${esc(f.n||(f.da?"Bitte gleich benennen":"Wird nachgeschlagen …"))}</span><small>${f.mal>1?f.mal+" Mal":f.q1?fq(f.q1,f.u):""}</small></li>`).reverse().join("");$("bF").textContent=funde.length?"Fertig ("+funde.reduce((a,f)=>a+f.mal,0)+")":"Fertig"};
function gefunden(c){if(!pruef(c))return;const j=Date.now();let f=funde.find(x=>x.code===c);if(f){if(j-f.zul<2500){f.zul=j;return}f.mal++;f.zul=j}else{f={code:c,n:"",mal:1,q1:null,u:"x",p:"",info:"",zul:j};funde.push(f);f.lauf=nachschlagen(f).then(()=>{f.da=1;liste()})}
  document.querySelector(".cam").classList.add("ok");setTimeout(()=>document.querySelector(".cam").classList.remove("ok"),500);try{navigator.vibrate?.(80)}catch(e){}$("bT").textContent="Erfasst. Halt die nächste Packung hin.";liste()}
async function macheLeser(){if(leser)return leser;
  if("BarcodeDetector"in window)try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes("ean_13")){const d=new BarcodeDetector({formats:["ean_13","ean_8","upc_a"].filter(x=>f.includes(x))});return leser=async v=>(await d.detect(v)).map(x=>x.rawValue)}}catch(e){}
  if(!window.ZXingWASM)await new Promise((g,s)=>{const e=document.createElement("script");e.src="lib/zxing.js";e.onload=g;e.onerror=s;document.head.append(e)});
  ZXingWASM.prepareZXingModule({overrides:{locateFile:p=>new URL("lib/"+p,document.baseURI).href}});
  const c=document.createElement("canvas"),x=c.getContext("2d",{willReadFrequently:true});
  return leser=async v=>{const k=Math.min(1,1000/v.videoWidth);c.width=v.videoWidth*k;c.height=v.videoHeight*k;x.drawImage(v,0,0,c.width,c.height);return(await ZXingWASM.readBarcodes(x.getImageData(0,0,c.width,c.height),{formats:["EAN13","EAN8","UPCA"],tryHarder:true,maxNumberOfSymbols:1})).filter(r=>r.isValid!==false).map(r=>r.text)}}
const aus=()=>{lauf++;strom?.getTracks().forEach(t=>t.stop());strom=null;$("bV").srcObject=null};
async function kamera(){if(!ready()){toast("Einen Moment, die Daten laden noch.");return}funde=[];liste();$("bT").textContent="Die Kamera startet …";$("dB").showModal();const id=++lauf;
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment",width:{ideal:1280},height:{ideal:960}},audio:false});if(id!==lauf){s.getTracks().forEach(t=>t.stop());return}strom=s;const v=$("bV");v.srcObject=s;await v.play();
    s.getVideoTracks()[0].applyConstraints({advanced:[{focusMode:"continuous"}]}).catch(()=>{});const lies=await macheLeser();$("bT").textContent="Halt den Strichcode in den Rahmen.";
    while(id===lauf){if(v.readyState>=2)try{(await lies(v)).forEach(c=>gefunden(String(c)))}catch(e){}await new Promise(r=>setTimeout(r,160))}}
  catch(e){if(id!==lauf)return;aus();$("bT").textContent=e?.name==="NotAllowedError"?"Die Kamera ist nicht erlaubt. Erlaub sie in den Einstellungen deines Browsers für diese Seite.":e?.name==="NotFoundError"?"Hier ist keine Kamera angeschlossen. Am Handy geht es am besten.":"Die Kamera ließ sich nicht starten. Lad die Seite neu und versuch es noch einmal."}}
$("evS").addEventListener("click",kamera);$("bX").addEventListener("click",()=>$("dB").close());$("dB").addEventListener("close",aus);
$("bF").addEventListener("click",async()=>{const l=funde;aus();if(!l.length){$("dB").close();return}$("bT").textContent="Ich schlage noch nach …";await Promise.all(l.map(f=>f.lauf));$("dB").close();
  review(l.map(f=>({n:f.n,q:f.q1?f.q1*f.mal:null,u:f.u,p:f.p,info:f.info,code:f.code,mal:f.mal})),true)});

/* Sprache */
const hear=t=>{$("evH").hidden=!t;$("evH").textContent=t||""},soon=()=>{clearTimeout(quiet);quiet=setTimeout(()=>mine&&dic?.stop().catch(()=>{}),7000)};
const keyb=()=>{$("evI").focus();hear("Tippe auf das Mikrofon deiner Tastatur, sprich los und tippe danach auf „Eintragen“. Zum Beispiel: „500 Gramm Reis, 6 Eier und eine Gurke“.")};
function told(t){t=t.trim();if(!t){hear("Ich habe nichts gehört. Versuch es noch einmal.");return}hear("");if(!review(parseAll(t,1).map(e=>({...e,p:""}))))hear("Daraus konnte ich keine Lebensmittel lesen. Versuch es noch einmal.")}
$("evM").addEventListener("click",()=>{if(!dic){keyb();return}if(dic.active()){dic.stop().catch(()=>{});return}
  mine=true;said="";dic.start({language:"de"}).catch(e=>{const c=e?.code;if(c==="stopped")return;mine=false;
    if(c==="not_granted")hear("Das Mikrofon ist für diese Seite nicht erlaubt. Du kannst es in den Berechtigungen der Seite einschalten oder die Sachen eintippen.");else if(c==="dismissed")hear("");else if(c==="unavailable"){dic=null;keyb()}else hear("Die Aufnahme hat gerade nicht geklappt. Versuch es gleich noch einmal.")})});
window.SCAN={hoert:()=>mine,pos:()=>null};
(async()=>{const d=await window.claude.use("dictation");
  if(d){dic=d;d.onPartial(({text})=>{if(mine&&text){clearTimeout(quiet);hear((said+text).trim())}});d.onFinal(({text})=>{if(!mine)return;said+=text;hear(said.trim());soon()});
    d.onState(({state,reason})=>{if(!mine)return;const on=state==="starting"||state==="listening";$("evM").classList.toggle("on",on);$("evM").setAttribute("aria-pressed",on);$("evMt").textContent=on?"Fertig":"Einsprechen";
      if(state==="listening")hear("Ich höre zu. Zähl einfach auf: „500 Gramm Reis, 6 Eier, eine halbe Gurke …“");
      if(state==="idle"){clearTimeout(quiet);mine=false;if(reason==="unavailable")dic=null;if(["stopped","viewer_stopped","hidden","time_limit"].includes(reason)||said.trim())told(said)}})}
})();
$("cS").addEventListener("click",take);$("cX").addEventListener("click",()=>{rev=[];$("dC").close()});
$("cA").addEventListener("click",()=>{rev.push({n:"",q:null,u:"x",p:"V",x:"",on:true,neu:false});rows();$("cR").querySelector("li:last-child [data-c=n]").focus()});
}
