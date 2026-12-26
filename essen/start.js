// Start, Einladungslink und Offline-Kopie der Seite
{
const $=i=>document.getElementById(i),H=window.HAUS;
const tor=t=>{$("app").hidden=true;$("tor").hidden=false;if(t)$("torT").textContent=t};
H.gesperrt=()=>{H.weg();tor("Dieser Link passt nicht. Lass dir den Einladungslink noch einmal schicken und füge ihn hier ein.")};
$("torF").addEventListener("submit",e=>{e.preventDefault();const c=H.aus($("torI").value);if(!c){$("torT").textContent="Das ist kein gültiger Einladungslink.";return}H.merk(c);location.reload()});
addEventListener("hashchange",()=>{const c=location.hash.slice(1);if(/^[A-Za-z0-9]{24,64}$/.test(c)&&c!==H.code()){H.merk(c);location.reload()}});
$("teil").addEventListener("click",()=>{$("fL").textContent=H.link();$("dF").showModal()});$("fZ").addEventListener("click",()=>$("dF").close());
$("fT").addEventListener("click",async()=>{const u=H.link();try{if(navigator.share){await navigator.share({title:"Essen",text:"Unser Essensplan mit Einkaufsliste",url:u});return}await navigator.clipboard.writeText(u);$("fT").textContent="Link kopiert"}catch(e){}});
if(!window.VERBINDUNG)tor("Die Datenbank ist noch nicht verbunden. Bald geht es hier los.");
else if(!H.code())tor();
else{$("app").hidden=false;window.ESSEN.start(null)}
navigator.serviceWorker?.register("sw.js").catch(()=>{});
}
