// Zutatenkatalog und Rezepte für den Bereich „Essen“. Alle Mengen gelten pro Portion.
window.KOCHBUCH=(()=>{
/* Name | andere Namen | Regal | Ort | Einheit | Gramm pro Stück | Packung | Packungsname | kcal je 100 g | Protein je 100 g
   Regal: g Obst & Gemüse, b Brot, f Fleisch & Wurst, k Kühlregal, t Tiefkühl, v Trockenwaren, d Dosen & Soßen, w Gewürze & Öl
   Ort: K Kühlschrank, T Tiefkühler, V Vorratsschrank. Einheit: g, ml oder x (Stück). Ohne Packung wird lose gekauft. */
const ZUT=`Hähnchenbrust|hähnchen,hähnchenbrustfilet,hühnerbrust,huhn,hähnchenfilet|f|K|g|150|600|Packung|105|23
Putenbrust|pute,putenfleisch,putenschnitzel,putenbrustfilet|f|K|g|150|400|Packung|107|24
Putensteak|putensteaks|f|K|g|150|400|Packung|107|24
Rinderhack|hackfleisch,hack,rinderhackfleisch,gehacktes|f|K|g||400|Packung|130|21
Schweinefilet|schweinefleisch,schweinelende|f|K|g||500|Packung|107|22
Rindersteak|rindfleisch,steak,rinderhüfte,hüftsteak|f|K|g|180|200|Packung|125|22
Putenbrust-Aufschnitt|putenaufschnitt,aufschnitt,putenwurst|f|K|g||100|Packung|105|21
Kochschinken|schinken,schinkenwürfel|f|K|g||200|Packung|110|20
Eier|ei,hühnerei,hühnereier|k|K|x|55|10|Packung|137|12
Skyr|skyr natur|k|K|g||500|Becher|63|11
Magerquark|quark,speisequark|k|K|g||500|Becher|67|12
Joghurt|naturjoghurt,jogurt|k|K|g||500|Becher|62|4
Hüttenkäse|körniger frischkäse|k|K|g||200|Becher|95|12
Frischkäse|frischkäse light|k|K|g||200|Packung|160|8
Geriebener Käse|reibekäse,käse,light-käse,streukäse,gouda|k|K|g||200|Packung|270|29
Mozzarella|mozarella,mozzarella light|k|K|g||125|Kugel|165|20
Parmesan|hartkäse,grana padano|k|K|g||100|Stück|390|33
Feta|fetakäse,schafskäse,hirtenkäse|k|K|g||200|Packung|260|16
Halloumi|grillkäse|k|K|g||200|Packung|320|22
Milch|vollmilch,h-milch|k|K|ml||1000|Packung|47|3.4
Kochsahne|sahne,kochcreme|k|K|ml||200|Packung|95|3.2
Butter||k|K|g||250|Stück|740|0.7
Tofu|naturtofu,räuchertofu|k|K|g||200|Packung|125|13
Gnocchi||k|K|g||500|Packung|160|4
Tortellini||k|K|g||400|Packung|250|10
Paprika|paprikaschote,paprikaschoten,paprikas|g|K|x|160|||31|1
Zucchini||g|K|x|250|||19|1.6
Brokkoli|broccoli|g|K|g|400|||34|3
Blumenkohl||g|K|g|800|||25|2
Champignons|pilze,champignon|g|K|g||400|Schale|22|3
Tomaten|tomate|g|V|x|90|||18|0.9
Kirschtomaten|cherrytomaten,cocktailtomaten|g|V|g||250|Schale|20|1
Gurke|gurken,salatgurke|g|K|x|400|||13|0.7
Salat|eisbergsalat,blattsalat,kopfsalat,romanasalat|g|K|g|300|||14|1
Karotten|karotte,möhren,möhre,mohrrüben,mohrrübe,karotten|g|K|x|80|12|Beutel|38|0.9
Kartoffeln|kartoffel|g|V|g|100|1500|Netz|73|2
Süßkartoffeln|süßkartoffel|g|V|g|300|||86|1.6
Zwiebeln|zwiebel,gemüsezwiebel|g|V|x|80|12|Netz|38|1.2
Rote Zwiebeln|rote zwiebel|g|V|x|80|6|Netz|38|1.2
Frühlingszwiebeln|frühlingszwiebel,lauchzwiebeln,lauchzwiebel|g|K|x|15|6|Bund|32|2
Lauch|porree|g|K|x|200|||29|2
Knoblauch|knoblauchzehe,knoblauchzehen|g|V|x|4|10|Knolle|140|6
Ingwer||g|K|g||50|Stück|50|1
Spitzkohl|weißkohl,kohl|g|K|g|800|||25|1.5
Avocado|avocados|g|V|x|150|||160|2
Zitrone|zitronen|g|K|x|70|||35|1
Limette|limetten|g|K|x|60|||35|1
Bananen|banane|g|V|x|120|||90|1.1
Äpfel|apfel|g|V|x|170|||54|0.3
Schnittlauch|kräuter,frische kräuter|g|K|g|25|25|Bund|30|3
Petersilie||g|K|g|40|40|Bund|36|3
Basilikum||g|V|g|25|25|Topf|23|3
Vollkornbrot|brot|b|V|g|50|500|Packung|215|8
Toastbrot|toast|b|V|g|25|500|Packung|260|8
Vollkornwraps|wraps,wrap,tortillas,tortilla,vollkornwrap|b|V|x|45|6|Packung|300|9
Burgerbrötchen|burger buns,buns|b|V|x|60|4|Packung|280|9
Pizzateig|frischer pizzateig|k|K|g||400|Rolle|260|8
Reis|basmatireis,langkornreis,jasminreis|v|V|g||1000|Packung|350|7.5
Vollkornnudeln|nudeln,pasta,penne,fusilli,spaghetti,vollkornspaghetti|v|V|g||500|Packung|345|14
Mie-Nudeln|asia-nudeln,mienudeln,wok-nudeln|v|V|g||250|Packung|350|12
Lasagneplatten|lasagneblätter|v|V|g||500|Packung|350|12
Couscous||v|V|g||500|Packung|355|12
Rote Linsen|linsen|v|V|g||500|Packung|335|25
Haferflocken||v|V|g||500|Packung|370|13.5
Mehl|weizenmehl|v|V|g||1000|Packung|345|10
Paniermehl|semmelbrösel|v|V|g||400|Packung|355|11
Erdnussbutter|erdnussmus|v|V|g||350|Glas|610|25
Zucker||v|V|g||1000|Packung|400|0
Passierte Tomaten|tomatensauce,tomatensoße,passata|d|V|g||500|Packung|30|1.5
Stückige Tomaten|gehackte tomaten,dosentomaten,tomaten in stücken|d|V|g||400|Dose|25|1.2
Tomatenmark||d|V|g||200|Tube|85|4.5
Kidneybohnen|bohnen,rote bohnen|d|V|g||255|Dose|105|8
Kichererbsen||d|V|g||265|Dose|125|7
Mais|dosenmais,zuckermais|d|V|g||285|Dose|85|3
Kokosmilch|kokosmilch light|d|V|ml||400|Dose|75|0.8
Gewürzgurken|gewürzgurke,essiggurken|d|V|g|40|360|Glas|15|0.6
Pesto|grünes pesto|d|V|g||190|Glas|430|5
Oliven||d|V|g||150|Glas|150|1
Sojasauce|sojasoße|w|V|ml||150|Flasche|70|8
Senf||w|K|g||200|Glas|90|6
Ketchup||w|K|g||500|Flasche|100|1.2
Currypaste|rote currypaste|w|K|g||110|Glas|100|2
Gemüsebrühe|brühe|w|V|g||150|Glas|200|8
Öl|olivenöl,rapsöl,sonnenblumenöl|w|V|ml||750|Flasche|820|0
Essig|balsamico|w|V|ml||500|Flasche|20|0
Honig||w|V|g||500|Glas|305|0.3
Salz||w|V|g||500|Packung|0|0
Pfeffer||w|V|g||50|Dose|0|0
Paprikapulver||w|V|g||50|Dose|0|0
Chilipulver|chili,chiliflocken|w|V|g||40|Dose|0|0
Kreuzkümmel|cumin|w|V|g||40|Dose|0|0
Currypulver|curry|w|V|g||40|Dose|0|0
Oregano||w|V|g||10|Dose|0|0
Rosmarin||w|V|g||30|Dose|0|0
Zimt||w|V|g||40|Dose|0|0
Erbsen|tk-erbsen|t|T|g||450|Packung|80|5.5
Grüne Bohnen|tk-bohnen,tk-grüne bohnen|t|T|g||750|Packung|30|2
Edamame|tk-edamame|t|T|g||400|Packung|120|11
Spinat|blattspinat,tk-spinat|t|T|g||450|Packung|22|2.7
Gemüsemischung|tk-gemüse,tk-gemüsemischung,pfannengemüse|t|T|g||750|Packung|45|2.2
Beeren|tk-beeren,beerenmischung|t|T|g||300|Packung|45|1`;
const I={},A={};
ZUT.split("\n").forEach(z=>{const[n,al,c,p,u,s,pk,pn,kc,pr]=z.split("|"),k=n.toLowerCase();I[k]={k,n,c,p,u,s:+s||0,pk:+pk||0,pn,kc:+kc,pr:+pr,al:al?al.split(","):[]};A[k]=k;I[k].al.forEach(a=>A[a]=k)});

// Fleisch gibt es in mehreren Packungsgrößen
Object.entries({"hähnchenbrust":[400,600,1000],"putenbrust":[400,600,1000],"rinderhack":[400,500,800],"schweinefilet":[500],"putensteak":[400],"rindersteak":[200]}).forEach(([k,v])=>I[k].gr=v);
// Angebrochen hält das nicht lange: Rezepte nehmen hier möglichst die ganze Packung
"hähnchenbrust,putenbrust,putensteak,rinderhack,schweinefilet,rindersteak,putenbrust-aufschnitt,kochschinken,kidneybohnen,kichererbsen,mais,kokosmilch,stückige tomaten,passierte tomaten,mozzarella,feta,halloumi,tofu,kochsahne,frischkäse,hüttenkäse,skyr,magerquark,joghurt,geriebener käse,gnocchi,tortellini,pizzateig,champignons,kirschtomaten,spinat,beeren".split(",").forEach(k=>I[k].ganz=1);
/* id | Name | Minuten | Art | Merkmale (d gut doppelt zu kochen, m mittags, a abends) | kcal,Protein aus Antons Plan
   Zutaten (Menge in der Grundeinheit, ohne Menge = Gewürz oder Schuss) | Schritte mit / getrennt */
const REZ=`nudelsalat|Hähnchen-Nudelsalat|25|salat|m|480,45
60 Vollkornnudeln,120 Hähnchenbrust,100 Skyr,.5 Gurke,.5 Paprika,30 Mais,Senf,Salz,Pfeffer
Nudeln nach Packung in Salzwasser kochen, abgießen und kalt abspülen./Hähnchen würfeln und in einer beschichteten Pfanne 8 Min. braten, bis es innen nicht mehr rosa ist./Gurke und Paprika klein schneiden, Mais abtropfen lassen./Skyr mit Senf, Salz und Pfeffer verrühren und alles mischen.
haehnchenpfanne|Hähnchen-Gemüse-Pfanne mit Reis|30|pfanne|dma|500,45
150 Hähnchenbrust,60 Reis,100 Brokkoli,.5 Paprika,.3 Zucchini,.5 Knoblauch,Öl,Sojasauce
Reis nach Packung kochen./Hähnchen in Streifen schneiden und in 1 TL Öl pro Portion 6 Min. scharf anbraten, dann herausnehmen./Brokkoli in kleine Röschen teilen, Paprika und Zucchini schneiden, mit dem Knoblauch 6 Min. braten./Hähnchen zurück in die Pfanne geben, mit Sojasauce ablöschen und durchgaren. Mit Reis servieren.
chili|Chili con Carne|35|topf|dma|450,42
125 Rinderhack,100 Kidneybohnen,200 Passierte Tomaten,30 Mais,1 Paprika,.5 Zwiebeln,Chilipulver,Kreuzkümmel,Paprikapulver,Salz
Zwiebel und Paprika würfeln, Bohnen und Mais abspülen./Hack ohne extra Öl krümelig braten, Zwiebel und Paprika kurz mitbraten./Passierte Tomaten, Bohnen, Mais und Gewürze dazugeben und 20 Min. köcheln lassen./Abschmecken. Wer mehr Hunger hat, isst Reis oder Brot dazu.
putensteak|Putensteak mit Ofenkartoffeln & Bohnen|45|ofen|a|480,42
150 Putensteak,250 Kartoffeln,200 Grüne Bohnen,Öl,Rosmarin,Salz,Pfeffer
Ofen auf 200 °C vorheizen. Kartoffeln in Spalten schneiden, mit Öl, Rosmarin und Salz mischen./Kartoffeln auf dem Blech 30 Min. backen, nach der Hälfte wenden./Bohnen 8 Min. in Salzwasser kochen./Steaks von jeder Seite etwa 4 Min. braten, bis sie innen durch sind. Alles zusammen servieren.
wraps|Hähnchen-Wraps|20|brot|m|500,42
2 Vollkornwraps,120 Hähnchenbrust,50 Hüttenkäse,40 Salat,1 Tomaten,.25 Gurke,Paprikapulver,Salz
Hähnchen in Streifen schneiden, würzen und 7 Min. braten, bis es durch ist./Salat, Tomate und Gurke klein schneiden./Wraps kurz in der trockenen Pfanne erwärmen./Hüttenkäse aufstreichen, belegen und fest einrollen.
geschnetzeltes|Putengeschnetzeltes mit Reis|30|pfanne|dma|520,44
150 Putenbrust,150 Champignons,.5 Zwiebeln,50 Kochsahne,60 Reis,Gemüsebrühe,Paprikapulver,Pfeffer
Reis nach Packung kochen./Pute in Streifen schneiden und 5 Min. scharf anbraten, dann herausnehmen./Pilze und Zwiebel 6 Min. braten./Mit etwas Brühe und der Kochsahne ablöschen, Fleisch dazugeben und 5 Min. köcheln, bis es durch ist.
burgerbowl|Burger-Bowl|20|salat|a|450,42
150 Rinderhack,100 Salat,1 Tomaten,.25 Gurke,30 Gewürzgurken,.5 Rote Zwiebeln,50 Skyr,Senf,Ketchup,Salz,Pfeffer
Hack krümelig und ganz durchbraten, mit Salz und Pfeffer würzen./Salat, Tomate, Gurke, Gewürzgurke und Zwiebel klein schneiden./Skyr mit Senf und Ketchup zur Soße verrühren./Salat in Schüsseln verteilen, Hack darauf, Soße darüber.
frittata|Spinat-Frittata mit Vollkornbrot|20|pfanne|m|480,38
3 Eier,100 Hüttenkäse,100 Spinat,80 Kirschtomaten,50 Vollkornbrot,Salz,Pfeffer
Spinat in einer beschichteten Pfanne andünsten, bis er aufgetaut und die Flüssigkeit weg ist./Eier mit Hüttenkäse, Salz und Pfeffer verquirlen./Über den Spinat gießen, Tomaten darauf und mit Deckel bei mittlerer Hitze 10 Min. stocken lassen./Mit Vollkornbrot servieren.
curry|Hähnchen-Curry|30|topf|dma|550,45
150 Hähnchenbrust,100 Kokosmilch,1 Paprika,50 Erbsen,50 Reis,Currypaste,Öl
Reis nach Packung kochen./Hähnchen würfeln und 5 Min. anbraten, Currypaste kurz mitrösten./Kokosmilch, Paprika und Erbsen dazugeben./10 Min. köcheln, bis das Hähnchen durch ist. Mit Reis servieren.
tofupfanne|Tofu-Gemüse-Pfanne mit Reis|30|pfanne|a|540,38
200 Tofu,50 Edamame,200 Gemüsemischung,50 Reis,Sojasauce,Ingwer,Öl
Reis nach Packung kochen./Tofu trocken tupfen, würfeln und 10 Min. knusprig braten./Gemüse, Edamame und geriebenen Ingwer dazugeben und 7 Min. braten./Mit Sojasauce ablöschen und mit Reis servieren.
ofenkartoffel|Ofenkartoffel mit Kräuterquark & Putenbrust|50|ofen|ma|420,40
300 Kartoffeln,150 Magerquark,10 Schnittlauch,80 Putenbrust-Aufschnitt,50 Salat,Salz,Pfeffer
Ofen auf 200 °C vorheizen. Kartoffeln waschen und mehrmals einstechen./Kartoffeln 45 Min. backen, bis sie weich sind./Quark mit Schnittlauch, Salz, Pfeffer und einem Schluck Wasser glatt rühren./Kartoffeln aufschneiden, mit Quark füllen und mit Pute und Salat servieren.
linsenbolognese|Linsen-Bolognese|30|nudeln|dma|560,42
60 Vollkornnudeln,100 Rinderhack,30 Rote Linsen,200 Passierte Tomaten,1 Karotten,.5 Zwiebeln,Oregano,Salz,Pfeffer
Zwiebel und Karotte fein würfeln./Hack krümelig anbraten, Zwiebel und Karotte 3 Min. mitbraten./Linsen, passierte Tomaten, etwas Wasser und Oregano dazugeben und 15 Min. köcheln, bis die Linsen weich sind./In der Zwischenzeit Nudeln kochen. Alles zusammen servieren.
gefuelltepaprika|Gefüllte Paprika|55|ofen|dma|460,38
2 Paprika,125 Rinderhack,30 Reis,150 Passierte Tomaten,30 Geriebener Käse,Paprikapulver,Salz,Pfeffer
Reis vorkochen. Ofen auf 180 °C vorheizen./Hack mit Reis und Gewürzen mischen./Paprika aufschneiden, entkernen und füllen, in eine Form mit den passierten Tomaten setzen und Käse darüberstreuen./35 Min. backen, bis das Hack ganz durch ist.
schweinefilet|Schweinefilet mit Püree & Erbsen|35|pfanne|a|520,45
150 Schweinefilet,250 Kartoffeln,50 Milch,150 Erbsen,Öl,Salz,Pfeffer
Kartoffeln schälen, würfeln und 20 Min. in Salzwasser kochen./Filet in Medaillons schneiden und von jeder Seite 4 Min. braten, kurz ruhen lassen./Erbsen 5 Min. kochen./Kartoffeln mit Milch und Salz stampfen und alles anrichten.
bolognese|Spaghetti Bolognese|35|nudeln|dma
80 Vollkornnudeln,125 Rinderhack,200 Passierte Tomaten,.5 Zwiebeln,.5 Karotten,10 Tomatenmark,10 Parmesan,Oregano,Öl,Salz
Zwiebel und Karotte fein würfeln und in etwas Öl andünsten./Hack dazugeben und krümelig braten, Tomatenmark kurz mitrösten./Passierte Tomaten und Oregano dazugeben und 20 Min. köcheln lassen./Nudeln kochen, mit der Soße mischen und Parmesan darüberreiben.
lasagne|Lasagne mit Spinat|65|ofen|da
125 Rinderhack,60 Lasagneplatten,150 Stückige Tomaten,80 Spinat,80 Hüttenkäse,30 Geriebener Käse,.5 Zwiebeln,Oregano,Salz
Ofen auf 180 °C vorheizen. Zwiebel würfeln und mit dem Hack krümelig braten./Tomaten und Oregano dazugeben und 10 Min. köcheln. Spinat auftauen und mit dem Hüttenkäse mischen./Soße, Platten und Spinatmischung abwechselnd in eine Form schichten, mit Käse abschließen./35 Min. backen und 5 Min. ruhen lassen.
ofengemuesefeta|Ofengemüse mit Feta & Couscous|40|ofen|dma
70 Couscous,80 Feta,.5 Zucchini,1 Paprika,.5 Rote Zwiebeln,100 Kirschtomaten,80 Kichererbsen,Öl,Oregano,Salz
Ofen auf 200 °C vorheizen. Gemüse grob schneiden, mit Kichererbsen, Öl, Oregano und Salz auf ein Blech geben./15 Min. backen, dann den Feta darauf zerbröseln./Weitere 10 Min. backen./Couscous mit kochendem Wasser übergießen, 5 Min. quellen lassen und dazu servieren.
shakshuka|Shakshuka mit Brot|25|pfanne|ma
3 Eier,200 Stückige Tomaten,1 Paprika,.5 Zwiebeln,40 Feta,75 Vollkornbrot,Kreuzkümmel,Paprikapulver,Öl,Salz
Zwiebel und Paprika schneiden und 5 Min. in etwas Öl braten./Tomaten und Gewürze dazugeben und 8 Min. einkochen./Mulden eindrücken, Eier hineinschlagen und mit Deckel 8 Min. garen, bis sie gestockt sind./Feta darüberbröseln und mit Brot servieren.
linsencurry|Rotes Linsencurry|30|topf|dma
80 Rote Linsen,100 Kokosmilch,150 Stückige Tomaten,1 Karotten,50 Spinat,40 Reis,.5 Zwiebeln,Currypulver,Öl,Salz
Reis nach Packung kochen. Zwiebel und Karotte würfeln./In etwas Öl andünsten, Currypulver kurz mitrösten./Linsen, Tomaten, Kokosmilch und etwas Wasser dazugeben und 15 Min. köcheln, bis die Linsen weich sind./Spinat unterrühren, abschmecken und mit Reis servieren.
bratreis|Gebratener Reis mit Ei & Hähnchen|25|pfanne|ma
70 Reis,100 Hähnchenbrust,2 Eier,80 Erbsen,1 Karotten,2 Frühlingszwiebeln,Sojasauce,Öl
Reis kochen und ausdampfen lassen./Hähnchen klein würfeln und 6 Min. durchbraten, dann herausnehmen./Karotte und Erbsen 4 Min. braten, zur Seite schieben und die Eier in der Pfanne stocken lassen./Reis, Hähnchen und Sojasauce dazugeben, alles scharf anbraten und mit Frühlingszwiebeln bestreuen.
asianudeln|Asia-Nudeln mit Rind & Brokkoli|25|nudeln|a
70 Mie-Nudeln,130 Rindersteak,150 Brokkoli,.5 Paprika,1 Knoblauch,Sojasauce,Honig,Ingwer,Öl
Nudeln nach Packung garen und abgießen./Rind in dünne Streifen schneiden und 2 Min. sehr heiß anbraten, herausnehmen./Brokkoli, Paprika, Knoblauch und Ingwer 6 Min. braten./Sojasauce und etwas Honig dazugeben, Nudeln und Rind unterheben.
kaesespinatnudeln|Spinat-Nudeln mit Hähnchen|25|nudeln|ma
75 Vollkornnudeln,120 Hähnchenbrust,100 Spinat,50 Frischkäse,.5 Zwiebeln,15 Parmesan,.5 Knoblauch,Öl,Salz,Pfeffer
Nudeln kochen und eine Tasse Kochwasser aufheben./Hähnchen würfeln und 7 Min. durchbraten./Zwiebel, Knoblauch und Spinat dazugeben und 5 Min. dünsten./Frischkäse mit Kochwasser glatt rühren, Nudeln unterheben und mit Parmesan bestreuen.
gnocchipfanne|Gnocchi-Pfanne mit Tomaten & Mozzarella|20|pfanne|ma
200 Gnocchi,200 Kirschtomaten,80 Mozzarella,50 Spinat,1 Knoblauch,Öl,Salz,Pfeffer
Gnocchi in etwas Öl 8 Min. goldbraun braten./Tomaten halbieren, mit dem Knoblauch dazugeben und 4 Min. schmoren./Spinat unterheben, bis er warm ist./Mozzarella darüberzupfen und mit Deckel schmelzen lassen.
blechhaehnchen|Blech-Hähnchen mit Süßkartoffeln|45|ofen|dma
160 Hähnchenbrust,250 Süßkartoffeln,150 Brokkoli,.5 Rote Zwiebeln,50 Joghurt,Paprikapulver,Öl,Salz
Ofen auf 200 °C vorheizen. Süßkartoffeln würfeln, mit Öl, Paprikapulver und Salz 15 Min. backen./Hähnchen in große Stücke schneiden, mit Brokkoli und Zwiebel würzen und dazugeben./Weitere 20 Min. backen, bis das Hähnchen durch ist./Joghurt mit Salz verrühren und dazu servieren.
fajitas|Hähnchen-Fajitas|25|brot|a
2 Vollkornwraps,130 Hähnchenbrust,1 Paprika,.5 Zwiebeln,40 Skyr,30 Geriebener Käse,Kreuzkümmel,Chilipulver,Öl,Salz
Hähnchen, Paprika und Zwiebel in Streifen schneiden./Hähnchen mit den Gewürzen 6 Min. anbraten, Gemüse dazugeben und 5 Min. weiterbraten, bis alles gar ist./Wraps in einer trockenen Pfanne erwärmen./Mit Skyr, Füllung und Käse belegen und einrollen.
burger|Selbst gemachte Burger mit Ofenkartoffeln|45|brot|a
150 Rinderhack,1 Burgerbrötchen,200 Kartoffeln,1 Tomaten,30 Salat,20 Gewürzgurken,20 Geriebener Käse,Ketchup,Senf,Öl,Salz
Ofen auf 200 °C vorheizen. Kartoffeln in Spalten schneiden, mit Öl und Salz 30 Min. backen./Hack salzen und zu flachen Patties formen./Patties von jeder Seite 4 Min. braten, bis sie ganz durch sind, zum Schluss Käse darauf schmelzen./Brötchen kurz anrösten und mit Salat, Tomate und Gurke belegen.
pizza|Blechpizza mit Schinken & Pilzen|30|ofen|a
130 Pizzateig,60 Passierte Tomaten,80 Mozzarella,60 Kochschinken,80 Champignons,.25 Paprika,Oregano,Salz
Ofen auf 220 °C vorheizen. Teig auf dem Blech ausrollen./Tomaten mit Oregano und Salz verrühren und verstreichen./Mit Schinken, Pilzen, Paprika und Mozzarella belegen./15 Min. backen, bis der Rand braun ist.
kichererbsencurry|Kichererbsen-Curry mit Spinat|25|topf|dma
160 Kichererbsen,100 Kokosmilch,150 Stückige Tomaten,100 Spinat,.5 Zwiebeln,50 Reis,1 Knoblauch,Currypulver,Öl,Salz
Reis nach Packung kochen./Zwiebel und Knoblauch andünsten, Currypulver kurz mitrösten./Kichererbsen, Tomaten und Kokosmilch dazugeben und 12 Min. köcheln lassen./Spinat unterrühren, abschmecken und mit Reis servieren.
halloumibowl|Halloumi-Bowl mit Couscous|25|salat|ma
80 Halloumi,60 Couscous,80 Kichererbsen,.25 Gurke,100 Kirschtomaten,30 Salat,50 Joghurt,.25 Zitrone,Öl,Salz
Couscous mit kochendem Wasser übergießen und 5 Min. quellen lassen./Halloumi in Scheiben schneiden und von jeder Seite 2 Min. braten./Gurke, Tomaten und Salat klein schneiden, Kichererbsen abspülen./Joghurt mit Zitrone und Salz verrühren und alles in einer Schüssel anrichten.
kartoffelpfanne|Bauernpfanne mit Ei & Schinken|35|pfanne|ma
300 Kartoffeln,2 Eier,80 Kochschinken,.5 Zwiebeln,.5 Gurke,10 Schnittlauch,Öl,Salz,Pfeffer
Kartoffeln in dünne Scheiben schneiden und in etwas Öl 20 Min. mit Deckel braten, ab und zu wenden./Zwiebel und Schinken dazugeben und ohne Deckel 5 Min. weiterbraten./Eier verquirlen, darübergießen und stocken lassen./Mit Schnittlauch bestreuen und mit Gurkensalat servieren.
hacklauchsuppe|Käse-Lauch-Suppe|35|topf|dma
120 Rinderhack,1 Lauch,150 Kartoffeln,60 Frischkäse,Gemüsebrühe,Pfeffer,Salz
Hack krümelig und ganz durchbraten./Lauch in Ringe schneiden, Kartoffeln würfeln und 3 Min. mitbraten./Mit Brühe bedecken und 15 Min. köcheln, bis die Kartoffeln weich sind./Frischkäse einrühren und abschmecken.
tomatensuppe|Tomatensuppe mit Linsen|25|topf|dm
250 Passierte Tomaten,50 Rote Linsen,1 Karotten,.5 Zwiebeln,30 Kochsahne,75 Vollkornbrot,Gemüsebrühe,Basilikum,Öl
Zwiebel und Karotte würfeln und in etwas Öl andünsten./Linsen, passierte Tomaten und Brühe dazugeben und 15 Min. köcheln lassen./Pürieren und die Kochsahne einrühren./Mit Basilikum und Brot servieren.
kaesetoast|Überbackene Toasts mit Rührei|15|brot|m
75 Toastbrot,2 Eier,50 Kochschinken,30 Geriebener Käse,1 Tomaten,.25 Gurke,Salz,Pfeffer
Eier verquirlen, würzen und in der Pfanne stocken lassen./Toasts mit Schinken, Ei, Tomate und Käse belegen./Im Ofen bei 200 °C 6 Min. überbacken./Mit Gurke servieren.
quarkbowl|Skyr-Hafer-Bowl mit Beeren|10|salat|m
250 Skyr,60 Haferflocken,100 Beeren,1 Bananen,15 Erdnussbutter,Zimt
Beeren in einem kleinen Topf kurz aufkochen und dann abkühlen lassen./Skyr in Schüsseln füllen, Haferflocken und Zimt unterrühren./Banane schneiden und mit den Beeren darauf verteilen./Erdnussbutter darübergeben.
quesadillas|Mexikanische Bohnen-Quesadillas|20|brot|ma
2 Vollkornwraps,100 Kidneybohnen,40 Mais,50 Geriebener Käse,.5 Paprika,50 Skyr,Kreuzkümmel,Chilipulver,Salz
Bohnen abspülen und mit Gewürzen grob zerdrücken. Paprika fein würfeln./Wraps zur Hälfte mit Bohnen, Mais, Paprika und Käse belegen und zuklappen./In einer trockenen Pfanne von jeder Seite 3 Min. goldbraun braten./In Stücke schneiden und mit Skyr servieren.
tortelliniauflauf|Tortellini-Auflauf mit Brokkoli|35|ofen|dma
130 Tortellini,150 Brokkoli,60 Kochschinken,60 Kochsahne,100 Passierte Tomaten,30 Geriebener Käse,Oregano,Salz
Ofen auf 200 °C vorheizen. Brokkoli in Röschen teilen und 3 Min. kochen./Tortellini, Brokkoli und Schinken in eine Form geben./Tomaten mit Kochsahne, Oregano und Salz verrühren und darübergießen./Mit Käse bestreuen und 20 Min. backen.`;
const R={},L=REZ.split("\n");
for(let i=0;i<L.length;i+=3){const[id,n,min,art,mk,nw]=L[i].split("|");
  R[id]={id,n,min:+min,art,d:mk.includes("d"),m:mk.includes("m"),a:mk.includes("a"),plan:!!nw,nw:nw?nw.split(",").map(Number):null,
    ing:L[i+1].split(",").map(s=>{const x=s.match(/^([\d.]+) (.+)$/);return x?{n:x[2],q:+x[1]}:{n:s}}),st:L[i+2].split("/")}}
return{I,A,R};
})();
