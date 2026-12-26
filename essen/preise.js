// Preise für vier Märkte in Hamburg. Stand der Grunddaten: 26.12.2026.
// b = recherchierter Preis (aldi-nord.de, supermarktpreise.com, markendetektive.de), s = Schätzung.
// Einstiegs-Eigenmarken kosten bei allen vieren in der Regel gleich viel, darum gilt b für alle, wenn beim Markt nichts anderes steht.
// Für s-Preise und Frisches zählt das Preisniveau aus einem Kassenbon-Vergleich mit 37 Artikeln (grocery-tracker-pro.com, Oktober 2026).
window.PREISE=(()=>{
const MK={aldi:{n:"Aldi",f:1},lidl:{n:"Lidl",f:1.04},rewe:{n:"Rewe",f:1.10},edeka:{n:"Edeka",f:1.04}};
// Name | Preis | wofür (kg, l, St = Stück, P = Packung aus dem Katalog) | b oder s
const L=`hähnchenbrust|11.32|kg|b
putenbrust|9.69|kg|b
putensteak|11.50|kg|s
rinderhack|13.73|kg|b
schweinefilet|9.99|kg|s
rindersteak|24.90|kg|s
putenbrust-aufschnitt|1.29|P|s
kochschinken|1.99|P|s
eier|2.49|P|b
skyr|1.29|P|b
magerquark|1.19|P|b
joghurt|0.79|P|b
hüttenkäse|1.29|P|b
frischkäse|0.88|P|b
geriebener käse|1.49|P|s
mozzarella|0.85|P|s
parmesan|1.79|P|s
feta|1.79|P|s
halloumi|2.29|P|s
milch|0.95|P|b
kochsahne|0.59|P|s
butter|0.89|P|b
tofu|1.29|P|s
gnocchi|0.99|P|s
tortellini|1.79|P|s
paprika|0.65|St|s
zucchini|0.55|St|s
brokkoli|2.80|kg|s
blumenkohl|2.50|kg|s
champignons|1.99|P|s
tomaten|0.23|St|s
kirschtomaten|1.66|P|b
gurke|0.99|St|b
salat|3.97|kg|s
karotten|0.09|St|b
kartoffeln|1.30|kg|b
süßkartoffeln|2.20|kg|s
zwiebeln|0.08|St|b
rote zwiebeln|0.15|St|s
frühlingszwiebeln|0.13|St|s
lauch|0.75|St|s
knoblauch|0.06|St|s
ingwer|6.00|kg|s
spitzkohl|1.80|kg|s
avocado|0.99|St|s
zitrone|0.45|St|s
limette|0.35|St|s
bananen|0.16|St|b
äpfel|0.25|St|b
schnittlauch|0.99|P|s
petersilie|0.99|P|s
basilikum|1.49|P|s
vollkornbrot|1.29|P|s
toastbrot|0.80|P|b
vollkornwraps|1.29|P|s
burgerbrötchen|1.19|P|s
pizzateig|1.19|P|s
reis|1.39|P|b
vollkornnudeln|0.79|P|s
mie-nudeln|0.99|P|s
lasagneplatten|0.99|P|s
couscous|0.99|P|s
rote linsen|1.39|P|s
haferflocken|0.69|P|b
mehl|0.59|P|b
paniermehl|0.79|P|s
erdnussbutter|1.75|P|b
zucker|0.99|P|b
passierte tomaten|0.65|P|b
stückige tomaten|0.55|P|s
tomatenmark|0.75|P|s
kidneybohnen|0.69|P|b
kichererbsen|0.59|P|b
mais|0.75|P|s
kokosmilch|1.09|P|s
gewürzgurken|1.29|P|s
pesto|1.29|P|s
oliven|1.09|P|s
sojasauce|1.19|P|s
senf|0.55|P|s
ketchup|1.29|P|b
currypaste|1.39|P|s
gemüsebrühe|1.19|P|s
öl|2.19|P|b
essig|0.59|P|s
honig|3.29|P|b
salz|0.29|P|b
pfeffer|1.19|P|s
paprikapulver|0.99|P|s
chilipulver|0.99|P|s
kreuzkümmel|0.99|P|s
currypulver|0.99|P|s
oregano|0.79|P|s
rosmarin|0.99|P|s
zimt|0.79|P|s
erbsen|1.19|P|s
grüne bohnen|1.69|P|s
edamame|2.49|P|s
spinat|1.09|P|s
gemüsemischung|1.79|P|s
beeren|2.29|P|s`;
// Abweichende Preise einzelner Märkte und Angebote mit Ablaufdatum
const EIGEN={lidl:{"hähnchenbrust":[8.32]},aldi:{"kartoffeln":[.93],"zucchini":[1.59,"2027-01-02","2026-12-28"]}};
const I=window.KOCHBUCH.I,B={},je=(k,p,w)=>w==="P"?p/I[k].pk:w==="St"?p:p/1000;
L.split("\n").forEach(z=>{const[k,p,w,q]=z.split("|");if(!I[k])throw Error("Preis ohne Zutat: "+k);B[k]={p:je(k,+p,w),q}});
// kg-Preis auf die Grundeinheit der Zutat umrechnen
const kg=(k,p)=>I[k].u==="x"?p/1000*I[k].s:p/1000;
const slug=s=>s.replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"_");
// Preis je Grundeinheit bei einem Markt. eig = gemerkte Preise (selbst, Kassenbon, Websuche) aus der Datenbank
function preis(m,k,eig,tag){const e=eig?.[m]?.items?.[slug(k)],f=MK[m].f;
  if(e&&e.p>0&&(!e.x||e.x>=tag)&&(!e.ab||e.ab<=tag))return{p:e.p,q:e.q,x:e.x||"",url:e.url||""};
  const o=EIGEN[m]?.[k];if(o&&(!o[1]||o[1]>=tag)&&(!o[2]||o[2]<=tag))return{p:kg(k,o[0]),q:o[1]?"a":"b",x:o[1]||""};
  const b=B[k];return b?{p:b.q==="b"?b.p:b.p*f,q:b.q,x:""}:null}
return{MK,preis,slug,basis:k=>B[k]?.p||0};
})();
