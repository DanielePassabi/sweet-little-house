# Sweet Little House

Prima ricostruzione web del Subalterno 4 dalla planimetria fornita. Modello geometrico in metri, tre camere, due bagni, zona giorno, disimpegno, locale tecnico e terrazza. Garage escluso.

## Avvio locale

Servire `dist` con un server HTTP statico, per esempio `python -m http.server 4173 --bind 127.0.0.1 --directory dist`, poi aprire http://127.0.0.1:4173. Non aprire index.html direttamente con file://, perché usa moduli JavaScript.

Non serve una compilazione. Three.js 0.180.0 e OrbitControls sono inclusi in `dist/vendor`, con relativa licenza. Google Fonts è facoltativo; in assenza di rete intervengono i font di sistema.

## Pubblicazione

Il sito è pubblicato su GitHub Pages all'indirizzo https://danielepassabi.github.io/sweet-little-house/. Il workflow `Deploy GitHub Pages` valida JavaScript e geometria, quindi pubblica automaticamente il contenuto di `dist` a ogni push sul branch `master`. Può anche essere avviato manualmente dalla sezione Actions della repository.

## Comandi

- Panoramica: trascinare per ruotare, rotella/pinch per avvicinarsi, tasto destro per spostare il centro.
- Pianta: vista dall’alto, rotella per zoom. Selezione ambiente dalla lista.
- **Visita** apre direttamente la stanza selezionata. Usa WASD o le frecce per camminare (1,5 m/s), Shift per correre (3 m/s), Spazio per saltare e il mouse per guardarti intorno. Se il browser lascia libero il puntatore, trascina nella scena. Su touch la leva a sinistra regola direzione e velocità, l’altro dito controlla la visuale. A destra trovi Salta e Corri. Esc o il cambio di finestra mettono in pausa. **Riprendi la visita** riattiva i comandi dalla stessa posizione.
- Righello: selezionare due punti del pavimento in panoramica o pianta.
- Apri **Impostazioni → Prese e interruttori** e attiva **Evidenzia nella scena**, oppure premi **P**. Un clic destro sul pavimento o sull’etichetta di una stanza apre la sezione per quell’ambiente. Il trascinamento con il tasto destro continua a spostare la panoramica.

## Arredi Bergamin del 20 dicembre 2026

In **Visita**, seleziona la stanza per inquadrare i nuovi arredi. Le dimensioni dei moduli seguono il preventivo del 17 dicembre. Le tonalità e le quote di posa prive di misure sono stime ricavate dai render.

- **Camera matrimoniale** — Il **Tipo 2 · Bergamin (definitiva)** è la scelta iniziale. L’app conserva il Tipo 1 per chi lo ha già selezionato. Il ponte da 220 cm ha quattro ante sabbia da 60, 50, 50 e 60 cm. Le centrali si aprono insieme. Il letto con contenitore resta tra i due comodini moka, sospesi a 19 cm dal pavimento.
- **Armadio della camera** — Il modulo ad angolo da 109,3 × 109,3 cm affianca due moduli da 60 cm. Con un clic si apre verso l’esterno prima l’anta con il profilo scuro, poi quella sul lato del letto. In chiusura l’ordine si inverte. Nel modello le due ante d’angolo hanno cerniere fisse e aprono a 135°, le due ante dritte a 105°. La libreria all’ingresso riprende il legno delle mensole a sinistra del ponte.
- **Disimpegno** — Due ante a battente bianche con profili centrali lavagna. I tamponamenti laterali e superiore in finitura nuvola chiudono lo spazio tra armadio e nicchia. L’apertura si arresta prima delle pareti.
- **Bagno 1** — Il bagno finestrato ha uno specchio da 85 × 72 cm con lampada da 30 cm, un lavabo integrato da 85 cm e una cassettiera meno profonda da 50 cm. Le basi nere con venature bianche hanno gole incassate. I pensili sabbia con apertura a pressione hanno frontali lisci. Il portasciugamani è fissato al fianco destro della base. Al primo accesso il vano a giorno è nero opaco, **Tipo 2 · Bergamin (definitiva)**. In **Impostazioni → Bagno 1 · Finestrato**, usa **Inquadra il mobile** per confrontarlo con il verde bosco del Tipo 1. Il browser conserva le preferenze già salvate.
- **Bagno 2** — Il bagno cieco ha uno specchio tondo retroilluminato da 85 cm di diametro, un lavabo d’appoggio sul piano in legno venato e due moduli sospesi da 50 e 70 cm. La base, il vano alto a sinistra e l’anta a destra sono color cioccolato `#6F4E34`. Il pensile da 35 × 120 × 22 cm ha quattro vani a giorno sul lato dello specchio. Un clic apre o chiude l’anta destra. In entrambi i bagni la rubinetteria di lavabi, bidet e docce e le placche dei WC sono in acciaio inox satinato. Un asciugamano scende dalla barra a destra di ciascun lavabo.
- **Zona giorno** — La vista frontale del soggiorno è allineata alla TV e al centro del mobile chiaro da 225 × 45 cm. PS4, controller e Steam Deck poggiano sul piano. Il vano centrale in rovere da 45 cm resta libero fra due cassettoni da 90 cm. I volumi di Berserk restano nel cassetto sinistro. La base in rovere da circa 310 × 60 cm poggia su gommini da 12 mm e prosegue a destra sotto il PC. I cavi scendono dietro al PC e girano a sinistra verso la canaletta. Le due mensole in metallo lavagna arrivano fino alla parete di destra.

Le verifiche specifiche sono in `tests/bed.mjs`, `tests/bedroom-bridge.mjs`, `tests/wardrobes.mjs`, `tests/vanities.mjs`, `tests/media-station.mjs` e `tests/tv-console.mjs`.

## Punti elettrici, scaldasalviette e finiture del 14 dicembre 2026

Nelle impostazioni puoi scegliere un ambiente e filtrare i 28 gruppi di placche. Ogni colore indica un tipo di punto elettrico. I numeri con un bordo a più colori indicano gruppi misti. Premi di nuovo il filtro attivo per mostrare tutte le categorie.

| Filtro | Colore | Placche nel modello |
| --- | --- | --- |
| Punti presa | Arancione | 24 |
| Interruttori | Blu | 14 |
| Placche cieche | Viola | 9 |
| Altri punti | Verde acqua | 8, di cui un videocitofono e sette connettori da identificare |

Seleziona un numero nella scena o una voce in **Gruppo** per vedere le quote stimate e la foto o il fotogramma di riferimento. **In pianta** centra il gruppo dall’alto. **Da vicino** mette in pausa la visita davanti alla parete e contorna le singole placche, anche dietro ai mobili. **Riprendi la visita** riattiva il movimento. Puoi nascondere le impostazioni e lasciare visibili i colori. Deseleziona **Evidenzia nella scena** per togliere i riferimenti. Le placche 3D restano nella casa.

Le 16 foto e il video dell’11 dicembre documentano sette ambienti. La ricostruzione rappresenta 55 posizioni. Una placca può contenere più moduli. Le scatole aperte del disimpegno, visibili all’inizio del video, sono raffigurate con placche cieche. Il materiale non consente di censire terrazza e locale tecnico. Le posizioni, le altezze e l’aspetto dei moduli sono stime visive da controllare sul posto. Nessuna foto o ripresa è inclusa nel sito.

In **Visita**, dopo aver scelto **Bagno 1** o **Bagno 2**, girati verso i sanitari per vedere lo scaldasalviette centrato sul bidet. Per entrambi ho ipotizzato un modello bianco satinato da 46 × 106 cm con il bordo inferiore a 104 cm dal pavimento. Gli asciugamani sono verde salvia nel primo bagno e terracotta nel secondo. Il test `node tests/towel-warmers.mjs` controlla l’allineamento, l’appoggio sul rivestimento e gli ingombri rispetto a sanitari e placche.

In `dist/electrical-layout.js` ogni gruppo è vincolato a una faccia di una parete esistente. Le quote delle placche e gli scostamenti laterali sono in centimetri. Cambiare arredi lascia fissi i punti. `dist/electrical.js` disegna i particolari in due gruppi di istanze e `dist/electrical-menu.js` gestisce filtri e inquadrature. `node tests/electrical.mjs` controlla appoggi, aperture, posizioni di osservazione e varianti degli arredi.

Le nuove finiture comprendono rovere con nodi e venature, gres più caldo, intonaco fine, rivestimento del Bagno 2 e rilievo orizzontale sulla parete finestrata del Bagno 1. L’ingresso ha portoncino grafite, maniglia satinata e una piccola plafoniera stimata dal cavo in Soggiorno (2). Segue il comando generale delle luci interne. Restano invariate le nove plafoniere regolabili, le dimensioni delle stanze, le aperture e le collisioni.

## Riferimenti e approssimazioni

- Pianta `data/planimetria.pdf`, stato attuale confermato dall’utente.
- Altezza interna 2,60 m indicata dall’utente.
- Quote orizzontali ricostruite mediante tracciamento della pianta rasterizzata, calibrata a circa 86 unità grafiche per metro. La geometria segue le quote ma conserva piccoli errori di tracciamento: non è un rilievo esecutivo o una garanzia di precisione al centimetro.
- Spessori delle pareti semplificati. Altezze di porte e finestre, davanzali e larghezze non quotate stimate.
- Porte scorrevoli interattive per Bagno 1, Bagno 2 e collegamento zona giorno/disimpegno; gli altri passaggi interni conservano le cornici aperte. Portoncino chiuso; portafinestra sulla terrazza scorrevole e finestre apribili al clic.
- Gres chiaro opaco nella zona giorno e gres grigio caldo leggermente più scuro nei due bagni; formato iniziale **60 × 60 cm stimato**, selezionabile. Camere e disimpegno della zona notte hanno parquet in rovere naturale a doghe sfalsate. Le finiture sono texture procedurali in scala metrica, non singoli solidi.
- Prato esterno procedurale con variazioni di tono, microfilamenti e rilievo leggero, circondato da alberelli appoggiati al terreno e visibile in panoramica, pianta e dalle aperture durante la visita. Cielo azzurro, nuvole volumetriche e una corona di montagne lontane completano le viste esterne.
- Primo arredo della zona giorno: divano angolare a tre moduli da 2,25 m, con chaise compatta da 1,30 m, in tessuto grigio scuro; televisore da circa 80 pollici e mobile basso nero disposti secondo lo schizzo fornito. Il locale tecnico ospita impianto termico sulla parete sinistra entrando dalla terrazza e lavanderia su quella destra, con colonna lavatrice-asciugatrice a sinistra e lavabo a destra guardando la parete. In terrazza trovano posto un tavolino quadrato con due sedie e un divanetto a tutta parete con righe bianche e lilla. Gli ingombri sono inclusi nelle collisioni della modalità Visita.
- Terrazza con parapetto e copertura semplificati. Sole direzionale fisso dall’alto a sinistra della pianta, a circa 34° sull’orizzonte; luce illustrativa, non calcolo astronomico del sito.
- Dati originali e fotogrammi non fanno parte del sito distribuito.

`dist/model.js` contiene geometria, ambienti e aperture, separati dalla visualizzazione in `dist/app.js` per affinare le misure e aggiungere arredi in futuro.

## Revisione visiva del 15 settembre 2026

Quote e geometria architettonica in `dist/model.js` e `dist/wall-geometry.js` invariate. Il paesaggio è isolato in `dist/landscape.js`: alberi a chioma larga, slanciata e conifere, ciuffi di prato istanziati (ridotti su touch), montagne irregolari con neve nella stessa superficie e nuvole opache illuminate. Le finiture mantengono le altezze esistenti con un bias di profondità; il righello include il parquet. I livelli dell’interfaccia sono espliciti e le etichette vengono nascoste nelle viste quasi orizzontali.

Verifiche: `node tests/spatial.mjs`, `node tests/wall-joints.mjs`, `node tests/landscape.mjs`.

### Movimento

`dist/movement.js` gestisce accelerazione, direzioni normalizzate, collisioni a piccoli passi e salto con gravità. Il salto mantiene i vincoli orizzontali della visita e limita la quota sotto soffitti e architravi; non permette di scavalcare arredi o parapetti. Cambiare stanza o altezza occhi azzera il salto. Nessuna modifica alle misure architettoniche. La tonalità del gres zona giorno è fissa; il formato delle piastrelle resta selezionabile.

`node tests/movement.mjs` verifica equivalenza WASD/frecce, corsa, velocità diagonale, stabilità a diversi frame rate, arresto, scorrimento sulle pareti, ostacoli sottili, salto, atterraggio, altezza libera e reset.

### Prestazioni

Nelle impostazioni a destra, **Mostra FPS** attiva un piccolo overlay. A scena ferma appare **A riposo**: l’ultimo fotogramma resta visibile e viene ridisegnato solo quando necessario. Durante le interazioni sono mostrati gli FPS effettivamente renderizzati, le draw call, i triangoli e il tempo CPU di invio. In Visita, se i fotogrammi rallentano durante il movimento, il modello viene disegnato a una risoluzione temporaneamente ridotta. Quando la visuale si ferma, torna alla risoluzione piena della Visita. Ulteriori verifiche in `tests/render-state.mjs`.

### Luce solare

Il sole mantiene una direzione fissa nel mondo: sinistra e parte alta della pianta. In Visita il soffitto proietta ombra e i vetri lasciano passare la luce diretta, mentre telai, muri e arredi la interrompono. In Pianta/Panoramica il soffitto e la sua ombra vengono rimossi. La mappa delle ombre si aggiorna solo quando cambia questa visibilità, non durante ogni movimento. Una luce diffusa più contenuta approssima i rimbalzi interni: non è una simulazione fisica completa né un calcolo basato su località, data e ora.

## Arredi, materiali e sole geografico — 16 settembre 2026

- Collisioni: tavoli, sedie e scrivanie separati, vasi/sgabelli circolari e sanitari a profilo ellittico. Distanza dal corpo del visitatore calcolata sui bordi e sugli angoli, con indice spaziale. Incluse caldaia e comodini. Gli arredi restano solidi durante il salto; la doccia e la vasca conservano ingombri cautelativi. Test di raggiungibilità di tutte le nove stanze con arredi presenti.
- Materiali: tre mappe procedurali condivise per trama del tessuto, venature del legno e satinatura dei metalli; vetri meno azzurri e meno opachi. Nessuna geometria o dimensione modificata.
- L’orientamento fornito prevale sui vecchi commenti cardinali del codice: **Nord = +X (destra), Est = +Z (basso), Sud = -X (sinistra), Ovest = -Z (alto)**.
- Il precedente sole fisso è sostituito da data e ora locale di Fiume Veneto, selezionabili da **Luce e orientamento**. Conversione `Europe/Rome` con ora legale/solare automatica. Calcolo offline con [SunCalc 1.9.0](https://github.com/mourner/suncalc/tree/v1.9.0), incluso con licenza BSD a due clausole; unica modifica al pacchetto: esportazione come modulo ES.
- Coordinate indicative del comune: 45,93333 N, 12,73333 E, da [OpenStreetMap](https://wiki.openstreetmap.org/wiki/Fiume_Veneto). La direzione solare è astronomica; luce diffusa, riflessioni, atmosfera e ostacoli esterni restano illustrativi. Nessun indirizzo o dato geografico viene inviato durante l’uso.
- Interruttore per accendere/spegnere il riempimento delle luci interne. Di notte il contributo diretto del sole è nullo. Le ombre vengono aggiornate solo cambiando sole o modalità, mantenendo il riposo a camera ferma.

Nuovi controlli automatici: `node tests/furniture-collisions.mjs` e `node tests/solar.mjs`.


### Cucina a doppio angolo — 20 settembre 2026

Sostituiti cucina, isola con sgabelli e tavolo con tovaglia. Nuove basi cottura e lavaggio profonde 60 cm, ritorno sotto finestra profondo 45 cm e alto 93,5 cm incluso top (davanzale a 100 cm). Nessun pensile sulla parete della finestra; frigorifero e colonna forno/microonde al suo fianco. Lavastoviglie integrata affiancata al lavello. Finiture opache grigio oliva, rovere e top antracite; tavolo tondo da 120 cm con quattro sedie imbottite. Ingombri condivisi tra modello e collisioni in `dist/kitchen-layout.js`; architettura invariata. Passaggio tra basi contrapposte circa 149 cm. Il modello rappresenta mobili chiusi: non simula l'ingombro di ante e cassetti aperti.


### Cucina con penisola — 23 settembre 2026

Layout aggiornato: eliminato il precedente tratto cottura in alto. Lavello e lavastoviglie conservano le posizioni; cottura con forno sottostante sul tratto basso, frigorifero sul muro pieno, basi da 60 cm sotto la finestra destra senza pensili o colonne. Ritorno a penisola largo 60 cm, con piano in rovere, spazio per le gambe e quattro sgabelli. Tavolo tondo spostato in alto a sinistra conservando i collegamenti tra ambienti. Profondità di tutti i moduli pari a 60 cm (lunghezza e larghezza delle ante possono differire). Frontali chiari opachi, rovere e pietra con texture condivise procedurali. Il piano cottura rappresenta un modello con aspirazione integrata; gli impianti non sono simulati.

### Cucina dal disegno del designer — 11 ottobre 2026

Il nuovo disegno sostituisce il layout precedente: piano continuo a U in ceramica chiara, alto 93,5 cm, con induzione a quattro zone sulla penisola sinistra. Sul lato destro si susseguono colonna forno, lavello singolo incassato e lavastoviglie integrata (a destra guardando il lavello, in basso nella pianta). Frigorifero rosa dalle forme arrotondate, ispirato allo stile rétro Smeg, a sinistra della penisola sul muro pieno. Rimossi tutti i pensili e gli sgabelli.

Il tavolo esistente mantiene il piano circolare e il basamento incrociato, passa al rovere naturale e si collega sotto l'estremità della ceramica: diametro **120 cm**, altezza 76 cm e tre sedie imbottite sui lati liberi. Il precedente tavolo separato viene rimosso; il tavolino del soggiorno rimane invariato. Basi e colonne conservano i frontali chiari. Le altre quote degli arredi sono indicative, adattate al disegno e alle pareti esistenti; finestre e architettura non cambiano.

`dist/kitchen-layout.js` condivide ingombri e posizioni con le collisioni; `dist/kitchen.js` costruisce arredi e piano con foro reale per il lavello. Verificati accessi a forno, lavello, lavastoviglie, induzione e frigorifero, sedie distinte e raggiungibilità delle nove stanze. Controlli aggiunti in `node tests/kitchen.mjs`; `node tests/furniture-collisions.mjs` verifica anche i passaggi della nuova disposizione. Con Node 20 usare `--experimental-default-type=module`; il workflow usa Node 22.

### Tondo da colazione, tavolo separato e pensili — 11 ottobre 2026

Chiarita la funzione del cerchio viola: è un disco in rovere da **80 cm**, spesso 4 cm e appoggiato sopra la ceramica all'estremità della penisola, per colazione e appoggio rapido. Non ha un basamento da tavolo. Ripristinato separatamente il tavolo del render precedente nella sua posizione originale: piano tondo in pietra scura da **120 cm**, basamento nero incrociato e quattro sedie imbottite. Il tavolino del soggiorno rimane invariato.

Aggiunti i pensili nelle due aree rosse della seconda immagine: un tratto a due fasce orizzontali sopra lavello e lavastoviglie, e una fascia singola sulla parete del frigorifero. Frontali chiari senza maniglie e struttura in rovere; nessun pensile attraversa la finestra. Quote indicative dei pensili: profondità 34 cm, altezza superiore 220 cm, altezza dei due tratti rispettivamente 70 e 38 cm. Le verifiche controllano la posizione del disco sopra la ceramica, la distanza dall'induzione, il tavolo separato, le finestre libere e la raggiungibilità degli elettrodomestici. I pensili partecipano al controllo dell'altezza libera durante il salto.

### Divano acquistato e raccordo della cucina — 11 ottobre 2026

Sostituito il divano precedente con quello della foto: tessuto avorio, sedute profonde a fasce imbottite, braccioli arrotondati, tre schienali trapuntati e due cuscini tortora. Larghezza **270 cm** e profondità della chaise longue **180 cm**, come confermato dall’utente; profondità del corpo principale **120 cm stimata dalla foto**. La chaise è a destra guardando il divano frontalmente. Sulle sedute si trovano due zucchette peluche, una bianca e una marrone chiaro. Il tavolino del soggiorno è avanzato di 32 cm verso la TV e di 10 cm verso l’alto della pianta per liberare la chaise più profonda.

Eliminato il piccolo blocco a cassetti nell’angolo a destra della lavastoviglie: il raccordo ora ha pannelli continui a tutta altezza e uno zoccolo unico. Il resto della cucina resta invariato.

`dist/sofa-layout.js` condivide quote e ingombri con le collisioni, mentre `dist/sofa.js` costruisce il divano con geometrie arrotondate e parti ripetute istanziate. `node tests/sofa.mjs` verifica le misure del modello, la posizione della chaise, il contatto dei peluche con le sedute, le distanze da muri e tavolino e il costo delle geometrie. Verificati anche il raccordo della cucina e i percorsi attraverso le nove stanze.

### Due cucine a confronto e divano specchiato — 12 ottobre 2026

Il selettore **La cucina → Configurazione** permette di passare tra **Tipo 1** e **Tipo 2** in Panoramica, Pianta e Visita, conservando l’inquadratura. La scelta viene ricordata nel browser; alla prima apertura si presenta il Tipo 1. Geometrie e finiture del Tipo 1 sono identiche alla cucina approvata l’11 ottobre, compresi frigo rosa, forno a colonna, pensili e disco in legno da 80 cm.

Il Tipo 2 segue la nuova piantina: colonna integrata con frigorifero, freezer e dispensa al posto del forno; lavello e lavastoviglie nelle posizioni precedenti; forno basso da 60 cm sotto la finestra; induzione a parete con piastrelle chiare da piano a 60 cm sopra la ceramica. La penisola occupa la zona del precedente frigo esterno, arretra di circa 60 cm e lascia un passaggio interno di 220 cm, rispetto ai 155,5 cm del Tipo 1. All’estremità c’è un appoggio in rovere quadrato da **90 × 90 cm**, spesso 4 cm e con angoli di raggio 10 cm, leggermente sporgente dalla base. Queste nuove quote sono stimate dalla piantina; architettura, tavolo separato e altri arredi restano invariati.

Il divano da 270 × 180 cm è specchiato, con la chaise sul lato vicino alla parete che separa il soggiorno dalla zona notte. Anche cuscini e zucchette seguono la specchiatura.

Le alternative sono definite in `dist/kitchen-variants.js` e mantengono gruppi di rendering separati. Il cambio aggiorna ombre, ingombri e altezza libera; se un mobile della nuova configurazione occupa il punto della visita, il visitatore torna in un punto libero della zona giorno. `node tests/kitchen-variants.mjs` controlla la conservazione esatta della geometria del Tipo 1, la disposizione del Tipo 2, gli angoli arrotondati e i passaggi dopo cambi ripetuti. Verificati nel browser selezione, ritorno al Tipo 1 e ripristino della scelta dopo il ricaricamento.

### LG C1 da 83 pollici e postazione PC — 12 ottobre 2026

La TV conserva il centro precedente, a quota 147 cm, e adotta le dimensioni senza piedistallo della **LG OLED83C14LA: 185,1 × 106,2 × 5,53 cm**, dalla [scheda ufficiale LG](https://www.lg.com/uk/tvs/oled-tv/oled83c14la/). Gli 83 pollici indicano la diagonale, non la larghezza. Il modello distingue il pannello OLED sottile dal corpo posteriore inferiore.

Sul mobile nero esistente sono appoggiati il PC della foto e due controller nello stile DualSense, uno bianco e uno grigio con simboli colorati. Il tower è ricostruito con telaio nero, vetro laterale rivolto al divano, scheda madre e video, ventole, raffreddamento a liquido e illuminazione blu. Ingombro illustrativo stimato: 44 cm lungo il mobile, 23 cm in profondità e 46 cm di altezza; controller di circa 16 × 11 cm. Il PC resta sotto il bordo dello schermo.

Una canaletta color parete da circa 4 cm sale dal mobile fino al centro della TV. Il cavo video collega il retro del PC alla TV attraverso la canaletta; i cavi di alimentazione passano dietro il mobile e quello della TV risale nella stessa canaletta. Le geometrie sono in `dist/media-station.js`, con misure e ingombri condivisi in `dist/media-layout.js`. `node tests/media-station.mjs` verifica le dimensioni LG, il centro invariato, l’appoggio e l’ingombro dei dispositivi, il percorso dei cavi e la distanza dalle pareti. La postazione è presente in entrambe le configurazioni della cucina.


### PS4 Pro verticale e Steam Deck con dock — 13 ottobre 2026

Aggiunta una PS4 Pro nera in verticale fra il PC e i due controller, su un supporto basso. Il telaio riprende i tre strati della console, con ingombro verticale di **5,5 × 29,5 × 32,7 cm** dalle [specifiche PlayStation](https://www.playstation.com/en-au/ps4/tech-specs/); il piedistallo è illustrativo. Sulla destra, Steam Deck inclinata nella dock, con schermo, due stick, trackpad e pulsanti. Scocca da **29,8 × 11,7 × 4,9 cm**, da [Valve](https://cdn.steamstatic.com/steamdeck/images/press/techspecs/steamdeck_techspecs.pdf), e dock da **11,7 × 2,9 × 5,05 cm**, dalle [specifiche ufficiali](https://www.steamdeck.com/en/tech/dock).

Il cavo USB-C della dock raggiunge la presa superiore della Steam Deck. PS4 e dock hanno ciascuna un collegamento HDMI che entra nella canalina centrale e risale dietro la TV; le alimentazioni si uniscono al fascio inferiore dietro il mobile. Mobile, TV, PC, controller e architettura conservano posizione e ingombri. Nessuna luce aggiuntiva; piccoli dettagli ripetuti istanziati e geometrie statiche. I controlli in `tests/media-station.mjs` coprono appoggi, ordine dei dispositivi, ingombri, schermo libero, continuità delle connessioni e contenimento dei nuovi cavi nella canalina.

Il mobile TV condivide ora lo stesso materiale in rovere dei pensili della cucina (colore, venature e finitura), su struttura, piano e frontali. Piedini neri e dimensioni originali conservati.


### Video sulla TV — 14 ottobre 2026

La TV del soggiorno riproduce in loop [LG OLED · The Black](https://www.youtube.com/watch?v=njX2bu-_Vw4), tramite il player ufficiale YouTube. Parte senza audio; nella sezione **La TV** si può spegnere il video, attivare l’audio o avviare manualmente la riproduzione se il browser blocca l’autoplay. In caso di errore compaiono Riprova e il collegamento a YouTube. Serve una connessione Internet e il consenso del browser alla riproduzione incorporata.

Il player viene proiettato sullo schermo con la stessa prospettiva della scena. Una maschera WebGL con controllo della profondità consente a pareti e arredi di coprirlo correttamente. Un fondo nero elimina i bordi chiari dovuti alle differenze di rasterizzazione tra iframe e canvas; l’antialiasing resta attivo. Dimensioni della TV e architettura invariate. La riproduzione prosegue anche in Pianta, fuori inquadratura e quando la scheda è nascosta: l’audio si interrompe solo spegnendo la TV o per eventuali restrizioni del browser. I fotogrammi del video non richiedono di ridisegnare continuamente tutta la scena 3D.

`node tests/television-video.mjs` verifica la proiezione prospettica e ortografica, il loop, l’avvio silenzioso, i comandi audio, continuità fuori inquadratura, gestione degli errori e rilascio delle risorse. Anche questi controlli vengono eseguiti prima della pubblicazione su GitHub Pages.


### Plafoniere e revisione della luce interna — 14 ottobre 2026

La planimetria architettonica SUB. 4, esecutivo aprile 2025, non identifica con certezza punti luce interni a soffitto né contiene una legenda elettrica. Le posizioni adottate sono quindi **indicative**, da confermare con il progetto dell’impianto: due plafoniere in zona giorno (salotto e cucina), due nel disimpegno e una per ciascuna camera, bagno e locale tecnico. La terrazza conserva l’assetto esistente.

Plafoniere quadrate sottili, con cornice opaca e diffusore rivolto verso il basso, poste sotto il soffitto originale di **2,60 m**. La sezione **Luci interne** offre un interruttore generale e le opzioni **Calda · 3000 K** e **Bianca · 4000 K** per le plafoniere. Lo spegnimento comprende anche le applique della camera e gli aloni dei due specchi; queste luci decorative conservano le tonalità originali. I colori delle temperature e le intensità sono approssimazioni per la visualizzazione, non una verifica illuminotecnica o delle prestazioni di prodotti reali.

Sostituite le luci omnidirezionali prive di ombre con dieci sorgenti a fascio ampio rivolte in basso, con ombre che rispettano pareti e arredi. Le due sorgenti delle applique sono dirette all’interno della camera, a breve raggio. Le plafoniere condividono due geometrie istanziate; le mappe delle ombre interne sono da 1024 × 1024 pixel e sfruttano il sistema esistente di aggiornamento su modifica, senza ricalcolo continuo a camera ferma.

Il soffitto usa una geometria chiusa con normale inferiore rivolta nella stanza; lo spessore tecnico di 8 cm, aggiunto sopra il piano originale, serve a rendere stabile l’occlusione delle ombre. La faccia interna resta a 2,60 m e non cambia la pianta, le pareti o lo spazio abitabile. Ridotto il bias delle ombre solari che contribuiva alle infiltrazioni luminose lungo il bordo superiore dei muri.

In Visita il soffitto ha la stessa pittura opaca delle pareti. Il suo colore segue la luce del giorno e la luce riflessa dalle lampade di ciascuna stanza, inclusa la temperatura selezionata.

`node tests/interior-lighting.mjs` controlla collocazione nei locali, orientamento verso il basso, ombre, budget delle mappe, interruttore e temperatura, altezza interna e normale del soffitto. Verifica visiva nel browser di notte e di giorno, con luci accese/spente e nelle due tonalità.

#### Ottimizzazioni delle luci interne

Le ombre delle plafoniere vengono memorizzate separatamente da quelle solari: cambi di ora, vista, accensione o temperatura non ne richiedono la ricostruzione. Vengono aggiornate al cambio della cucina e al ripristino del contesto grafico. Il filtro delle ombre interne usa nove letture di profondità pesate invece delle sedici del filtro precedente; quello del sole resta invariato. I materiali evitano inoltre i calcoli delle sorgenti che non illuminano la superficie. La preparazione iniziale dei materiali usa la compilazione asincrona disponibile nel browser, senza ripeterla per la seconda camera.

Questi interventi conservano tutte le sorgenti, gli arredi e le dimensioni della casa. Il filtro più leggero può cambiare leggermente la morbidezza delle ombre interne. I test coprono la cache, il suo aggiornamento, l'espansione dei cicli degli shader e la conservazione del filtro solare. Verificati nel browser avvio senza errori grafici, Pianta e Visita, giorno/notte, le due temperature, spegnimento e cambio cucina. Durante una rotazione in Panoramica il pannello ha mostrato 75 FPS e 4,8 ms di invio CPU; a vista ferma non vengono ridisegnati fotogrammi. Rilevazione locale, non un benchmark comparativo o una garanzia su altri dispositivi.

#### Rifinitura delle ombre in Visita — 14 ottobre 2026

Il filtro a quattro campioni e le mappe da 512 pixel mostravano gradini evidenti sulle ombre di porte e mobili osservate da vicino. Le mappe interne sono ora da 1024 pixel per lato e il filtro usa una griglia 3 × 3 con pesi continui: bordi più regolari durante gli spostamenti, senza rumore casuale. Il costo del filtro sale da quattro a nove letture per ombra, restando sotto le sedici del filtro standard; la risoluzione maggiore aumenta la memoria e il lavoro alla ricostruzione delle mappe, che rimangono memorizzate durante la visita. Numero di luci, geometria, risoluzione della vista e filtro solare invariati.

Verificate in Visita le ombre della porta, della pianta e del tavolino, con entrambe le temperature; nessun errore grafico. Le brevi rotazioni automatizzate alternano movimento e riposo e non forniscono un confronto FPS affidabile: non viene dichiarata una percentuale di miglioramento o perdita.

### Cucina Tipo 3 e tavolo da sei posti — 15 ottobre 2026

Terza configurazione ricostruita dai due schizzi: colonna frigorifero integrata da 60 cm, lavabo e lavastoviglie nella posizione esistente, raccordo sotto la finestra profondo **40 cm** e penisola proposta da **180 × 120 cm**. Il passaggio tra la penisola e il fronte lavaggio è di **108,5 cm**. Induzione sulla penisola e forno incassato sul lato interno; sul lato verso il tavolo, piano breakfast in rovere da **150 × 50 cm**, con angoli arrotondati, sbalzo da 30 cm e due sgabelli imbottiti parzialmente inseriti sotto il piano. Le misure non indicate nello schizzo sono una proposta, non quote rilevate.

Solo il Tipo 3 sostituisce il tavolo nero da 120 cm con la versione tonda da **150 cm**, misura confermata dall’utente, con sei sedie dello stesso modello. Materiale del piano e basamento incrociato restano nello stile precedente. I Tipi 1 e 2 conservano il tavolo da 120 cm con quattro sedie. Tavolo e sedie vengono disegnati in sei gruppi istanziati, anche nella versione da sei posti; al cambio cucina vengono aggiornati visibilità, collisioni, passaggi, ombre e scelta memorizzata. Pareti, aperture, dimensioni della casa e altri arredi non sono modificati.

I test verificano l’integrità del Tipo 1, tutte e tre le configurazioni, la profondità del raccordo, il lavello aperto nel piano, la separazione fra breakfast e induzione, i sei posti, il budget di gruppi del tavolo e la raggiungibilità di stanze ed elettrodomestici dopo cambi ripetuti. Verifica visiva del Tipo 3 completata nell’anteprima locale.

### Cucina definitiva Bergamin · Tipo 4

In **La cucina → Configurazione**, il Tipo 4 riprende i tre render Bergamin. La parete lavaggio ha frontali tortora opachi e schienale in pietra chiara. La penisola ospita l’induzione sotto la sospensione nera e un bancone in rovere con tre sgabelli. Sulla parete della finestra, il forno a mezza colonna affianca i ripiani a giorno con fondo in rovere e montanti antracite.

Le dimensioni dei mobili sono stimate dai render e adattate alla pianta. La v4 usa il tavolo tondo da 120 cm e le quattro sedie del Tipo 2. Alla prima apertura viene mostrata la v4. Se il browser ha già memorizzato una cucina, riapre la versione scelta.

Sotto l’induzione ci sono due cassettoni sovrapposti, ciascuno con un frontale continuo. Il bancone in rovere prosegue fino al fondo della nicchia. Un clic sullo sportello del frigo, della lavastoviglie o del forno lo apre e lo richiude. Gli stessi comandi sono disponibili nel pannello **La cucina**.

#### Pensile fra le finestre e lavabo più largo — 15 ottobre 2026

Il Tipo 3 riprende anche il pensile orizzontale del Tipo 2 sulla parete con le due finestre, con le stesse dimensioni e finiture e senza coprire le aperture. Il lavabo e la base si allargano di **20 cm verso destra guardando il lavello**, dal lato opposto al frigorifero: vasca da **64 × 42 cm** e base da **80 cm**, profonda 60 cm. Il bordo verso il frigo resta fermo; la lavastoviglie da 60 cm si sposta di 20 cm verso l’angolo. Il raccordo si accorcia della stessa misura e il suo pannello frontale segue il piano sottofinestra profondo 40 cm. Aggiornati gli ingombri e le verifiche di accessibilità; Tipi 1 e 2 invariati.

### Camera 3: postazione unica e divano a L — 15 ottobre 2026

Le due scrivanie esistenti da **102 × 64 cm** sono affiancate al centro della parete, formando un piano continuo da **204 × 64 cm**. Un unico morsetto centrale sostiene il palo con due bracci articolati: laptop nero aperto e inclinato a sinistra, monitor da **27 pollici** a destra, guardando dalla sedia. La diagonale si riferisce al pannello attivo, rappresentato in formato 16:9. Sotto rimangono tastiera meccanica completa di tastierino numerico, lieve retroilluminazione, mouse e tappetino nero; i cavi seguono i supporti fino al retro della scrivania.

Una sola sedia nera e grigia riprende la foto: schienale alto sagomato, aperture passanti, cuscini cervicale e lombare, fianchi imbottiti, cuciture chiare, braccioli e base a cinque razze con rotelle. Il precedente piccolo arredo da lettura diventa un divano in tessuto beige a **L da 160 × 150 cm**, profondo 65 cm, lungo le due pareti dell’angolo. Lo schienale rimane sotto il davanzale e l’interno della L resta libero. Le dimensioni non fornite dall’utente, oltre a quelle delle scrivanie già presenti, sono stime illustrative dalle foto e dallo spazio disponibile.

Geometrie isolate in `dist/room3.js`, misure e ingombri condivisi in `dist/room3-layout.js`. I tasti e le rotelle sono istanziati; nessuna luce aggiuntiva. `node tests/room3.mjs` verifica giunzione dei piani, diagonale e orientamento dei dispositivi, unica sedia, aperture dello schienale, L reale, finestra libera, contenimento negli ingombri e costo geometrico. Verificati anche tutti i test esistenti, gli accessi alle nove stanze e l’anteprima locale.

### Porte scorrevoli, visibilità plafoniere e parquet — 16 ottobre 2026

Il comando **Mostra lampade a soffitto**, nella sezione Luci interne, nasconde o mostra le dieci plafoniere senza cambiare l’accensione o la temperatura della luce. La scelta viene memorizzata nel browser.

Le porte di **Bagno 1**, **Bagno 2** e **zona giorno/disimpegno** hanno ante bianche con tre sottili decori verticali e incassi circolari argentati su entrambi i lati, ricavati come cavità nel pannello. Un clic sull’anta apre o chiude la porta con uno scorrimento di circa un secondo; a porta aperta rimane un piccolo bordo afferrabile. Gli stessi comandi sono disponibili nel pannello e da tastiera. Le collisioni seguono l’anta e, in Visita, una chiusura che incontra il visitatore si inverte. Le ombre si aggiornano durante il movimento e tornano in cache al termine.

Le aperture e le pareti esistenti rimangono fisse. I versi di scorrimento sono illustrativi: il tratto rientrato dell’anta, comprese ombre e selezione, viene mascherato oltre lo stipite, anche dove lo schema della parete non contiene un controtelaio completo. Non viene modellato un dettaglio costruttivo del controtelaio.

Esteso il rovere della matrimoniale al piccolo tratto di accesso adiacente al Bagno 2, fino alla parete inferiore. `dist/floor-layout.js` raccoglie i perimetri del parquet; `dist/sliding-doors.js` raccoglie geometrie, animazioni e collisioni delle porte. I test dedicati coprono i tre passaggi, i due lati delle ante, gli incassi, l’occlusione dei clic, l’animazione nella scena statica, la riapertura con passaggio occupato e il confine parquet/gres. Verificati nel browser i clic sulle tre porte, la richiusura dal bordo, i comandi del pannello, la persistenza del toggle e il parquet in Pianta.

### Robot aspirapolvere — 16 ottobre 2026

Nel locale tecnico, lungo la parete libera a sinistra, un robot bianco da circa **35 cm di diametro** riposa sulla sua base di ricarica. Scocca tonda, paraurti e sensore anteriori neri, torretta LiDAR, spazzolina laterale rotante, due dischi lavapavimenti e spia colorata riprendono l’aspetto di un moderno aspirapolvere robot; non è la riproduzione di un modello commerciale preciso.

Un clic sul robot o sulla base avvia il giro; un altro clic lo mette in pausa o lo fa riprendere. Il pannello **Robot aspirapolvere** offre gli stessi comandi, **Torna alla base** e **Inquadra robot**. Il puntino verde nella minimappa ne indica la posizione. Parte dal locale tecnico, attraversa la terrazza e percorre zona giorno, disimpegno, camere e bagni, quindi rientra alla base. Un giro dura circa cinque-sei minuti; i percorsi a passate distanziate sono una simulazione visiva, non una misura della copertura di pulizia.

La navigazione usa una griglia da 10 cm con raggio di sicurezza di 19,5 cm, costruita dagli stessi ingombri arrotondati di pareti e arredi della visita. Ogni tratto viene controllato lungo il percorso, anche tra due campioni e dopo la semplificazione delle curve. Le porte scorrevoli si aprono automaticamente all’avvicinamento, come richiesto; il robot attende lo spazio necessario prima di attraversare. Le porte restano aperte. Se il visitatore si ferma davanti al robot, questo attende; una porta che sta chiudendo si riapre anche per il robot.

Il cambio cucina ricalcola il percorso. Se i nuovi arredi compaiono sopra il robot, viene ricollocato nel punto libero più vicino, come già avviene per il visitatore. Geometrie in `dist/robot-vacuum.js`, navigazione in `dist/robot-navigation.js`. L’ombra di contatto segue il corpo senza ricostruire continuamente le mappe delle ombre della casa; da fermo non richiede ridisegni. Non vengono aggiunte sorgenti luminose.

`node tests/robot-vacuum.mjs` simula un giro completo nelle tre cucine con porte inizialmente chiuse: visita tutti i nove ambienti e verifica ad ogni passo assenza di collisioni e salti di posizione, fino al rientro preciso alla base. Copre inoltre pausa/ripresa, richiamo, ostacoli temporanei, riapertura delle porte, cambio cucina, clic occlusi e animazione dopo il congelamento delle trasformazioni statiche.

### Letto matrimoniale più morbido — 16 ottobre 2026

Testiera imbottita a due pannelli, giroletto e materasso hanno bordi arrotondati. I cuscini sono gonfi al centro, leggermente inclinati e rifiniti con bordini cuciti. Il piumone lilla segue il materasso con pieghe leggere, un risvolto più chiaro e lembi ricadenti sui lati e ai piedi; cuciture sottili e piedini arretrati completano il modello. La testiera e il giroletto condividono la trama del tessuto degli altri imbottiti.

Il letto conserva la posizione, la palette e l’ingombro di **2,00 m dalla parete ai piedi**, lasciando liberi i passaggi esistenti. Geometrie statiche in `dist/bed.js`, senza nuove luci. `node tests/bed.mjs` controlla ingombri, appoggio dei cuscini, superfici chiuse del piumone, normali, costo geometrico e percorsi liberi. Verificati anche tutti i test esistenti e la resa nella camera nell’anteprima locale.

### Water e bidet sospesi — 16 ottobre 2026

Entrambi i water ed entrambi i bidet sono fissati a muro, con scocca ceramica arrotondata e circa **18 cm liberi sotto**, senza basamento a terra. I corpi posteriori arrivano alla faccia interna delle rispettive pareti, nascondendo fissaggi e tubazioni. I water hanno sedile aperto con cerniere e placca a doppio pulsante a parete, senza cassetta esterna; i bidet conservano rubinetto e scarico, con piano posteriore integrato. Ingombri illustrativi da **38 × 58 cm** e seduta a circa 45 cm.

I sanitari conservano ordine e parete di riferimento, avvicinandosi al muro per un attacco continuo. Posizioni e ingombri condivisi in `dist/sanitary-layout.js`; geometrie statiche in `dist/sanitary.js`, senza nuove luci. Le collisioni restano cautelative sull’intero ingombro per visitatore e robot. `node tests/sanitary.mjs` verifica tutte e quattro le installazioni: distacco dal pavimento, contatto con la parete, cavità delle vasche, allineamento delle collisioni e accesso frontale. Verificati nel browser entrambi i bagni e ripetuti i test di navigazione e del giro completo del robot nelle tre cucine.

### Porte a battente e rivestimento del bagno finestrato — 19 ottobre 2026

Aggiunte le quattro ante mancanti, completamente bianche con maniglie a leva argento su entrambe le facce. Cerniere e apertura a 90° seguono gli archi della planimetria: Camera 2 verso l’interno a destra entrando, matrimoniale verso l’interno sulla spalletta inferiore, Camera 3 verso l’interno sulla spalletta inferiore; locale tecnico verso la terrazza con cerniera a sinistra nella pianta. Le tre porte scorrevoli esistenti sono conservate. Clic sull’anta o sui pulsanti **Le porte** per aprire/chiudere; gli archi tratteggiati in **Pianta** mostrano l’ingombro di rotazione.

Collisioni aggiornate durante l’animazione, riapertura in caso di ostacolo durante la chiusura e pausa dell’apertura se una persona occupa lo spazio dell’anta. Il robot anticipa l’apertura e pianifica il percorso evitando anche le ante aperte. Matrici e ombre si aggiornano solo durante il movimento.

Solo il Bagno 1 riceve il rivestimento delle foto: gres beige-grigio chiaro, opaco e leggermente nuvolato, lastre orizzontali **120 × 60 cm stimate**, fughe da circa **2 mm**, quattro corsi fino a **2,40 m stimati** e fascia bianca superiore. Tagli attorno a porta e finestra, senza distanziatori o clip da cantiere. Le dimensioni sono dedotte dalle proporzioni fotografiche, non da una scheda prodotto. Il formato del rivestimento è indipendente dal selettore dei pavimenti.

Verifiche: `tests/hinged-doors.mjs`, `tests/bathroom-tiles.mjs`, estensione del giro completo del robot a tutte e sette le porte e controlli visivi di apertura/chiusura e rivestimento.

### Mobile TV in noce — 20 ottobre 2026

Il mobile sotto la TV riprende la foto fornita: **240 cm di larghezza × 43 cm di profondità × 44 cm di altezza**, piedini compresi. Finitura in noce, tre ante con sottili scanalature verticali, prese incassate fra le due ante di destra e due vani centrali realmente aperti, separati da un ripiano. Sei piedini sottili sostengono la struttura; il pannello posteriore ha un foro passacavi e il vano inferiore contiene due libri.

Il mobile conserva il centro della TV e il bordo posteriore, mentre PC, PS4 Pro, Steam Deck e controller seguono la nuova altezza del piano. Rimossa la pianta adiacente e il suo ingombro di collisione per fare spazio alla maggiore larghezza. Il passaggio davanti al mobile rimane libero nelle tre configurazioni di cucina.

Geometrie in `dist/tv-console.js`, misure e collisioni condivise in `dist/media-layout.js`. Scanalature e piedini sono istanziati: 6.464 triangoli complessivi, senza nuove luci. `tests/tv-console.mjs` verifica dimensioni effettive, appoggio dei piedini, vani aperti, incassi, foro passacavi, allineamento con la TV e passaggi. Controllati anche l’appoggio dei dispositivi, tutti i test esistenti e la resa nella visita dell’anteprima locale.

### Composizione TV con colonna a destra — 28 ottobre 2026

Sostituito il precedente mobile scanalato con la nuova foto di riferimento: base in rovere con frontali lisci alle estremità, tre vani centrali aperti e colonna a giorno a destra della TV. Le misure illustrative sono **280 × 48 cm**, base alta **44 cm** e colonna alta **236 cm**: la maggiore larghezza consente di affiancare la colonna senza coprire il televisore, mentre la profondità sostiene il PC ruotato. Libri e piccoli oggetti ceramici completano i ripiani; nessun alberello.

PC all’estrema destra nel vano inferiore della colonna, ruotato di 90°: vetro e LED verso sinistra, lato nero opaco verso la parete destra, ingombro frontale ridotto a circa 23 cm. Cavi ricollocati sui connettori ruotati, retro del vano aperto e oltre 10 cm liberi sopra il case. TV, PS4, Steam Deck e controller conservano le rispettive posizioni. Verificati gli ingombri reali, la separazione tra dispositivi e ripiani, la visibilità dello schermo e tutti i test, incluso il giro del robot nelle tre cucine; controllo visivo nell’anteprima locale senza errori.

### Scarpiera e tappeto all’ingresso — 28 ottobre 2026

Aggiunta sulla parete corta accanto alla porta d’ingresso una scarpiera sospesa in rovere chiaro, ispirata alla prima foto: **105 × 25 × 100 cm stimati**, sollevata di 18 cm dal pavimento. Cassetto superiore parzialmente estratto con divisori, chiavi e occhiali; ribalta inclinata di 18° con due rastrelliere e sei paia di scarpe. Cassetto e ribalta sono rappresentati staticamente socchiusi. Sul piano, piccolo svuotatasche e diffusore a bastoncini; nessuna pianta aggiuntiva.

Davanti alla scarpiera, tappeto color corda da **146 × 70 cm stimati**, con trama di juta intrecciata e bordatura marrone scuro. La trama è procedurale, senza immagini esterne. L’ingombro della scarpiera comprende la ribalta aperta e lascia oltre **80 cm** liberi fino alla parete opposta; il tappeto resta attraversabile. Porta, pareti e passaggio verso il soggiorno conservati.

Geometrie in `dist/entryway.js` e misure condivise in `dist/entryway-layout.js`. Scarpe istanziate, nessuna nuova luce e 9.780 triangoli complessivi. `tests/entryway.mjs` controlla sospensione, cassetto realmente aperto, scarpe, tappeto, contenimento nelle collisioni e accesso dalla porta nelle tre cucine. Verificata la resa in Visita e ripetuta l’intera suite, incluso il giro completo del robot: tutti i controlli superati.

#### Apertura della scarpiera, tappeto e cablaggio TV — 28 ottobre 2026

La scarpiera ora parte **chiusa a ogni caricamento**. Un clic sul cassetto o sulla ribalta apre e richiude quella parte, anche dai due pulsanti nel pannello **L’ingresso**. Il cassetto esce di 19 cm e la ribalta ruota di 35°: nel modello, la profondità passa da **25 cm chiusa a circa 65 cm con la ribalta aperta** (44 cm con il solo cassetto). Il pannello mostra l’ingombro durante il movimento. Le dimensioni restano illustrative, dedotte dalla foto. Collisioni e ombre seguono l’animazione; l’apertura si ferma se incontra visitatore o robot, e il percorso del robot considera lo spazio di apertura completo. Rimangono oltre 65 cm fino alla parete opposta.

Il tappeto è centrato fra gli stipiti della porta d’ingresso, con il lato lungo nella direzione di accesso e il bordo a 10 cm dalla soglia. La PS4 è nel vano del PC, centrata nello spazio libero alla sua sinistra, con circa 8 cm di separazione per lato.

I cavi del PC e della PS4 scendono dietro al mobile; quelli della dock attraversano un piccolo foro sotto il dispositivo e un foro nel pannello posteriore. I tratti orizzontali sono sotto il livello del piano, sul retro, e raggiungono la canaletta centrale. La canaletta da 12 mm entra nello spazio posteriore da 15 mm e copre i collegamenti fino alla TV. Nessun filo attraversa in diagonale il piano a vista.

Verifiche dedicate su clic e occlusioni, animazione dopo il congelamento delle matrici, sospensione davanti agli ostacoli, ingombri intermedi, posizione del tappeto, centratura della PS4 e passaggio dei cavi attraverso le aperture. Superata l’intera suite, compresi i giri del robot nelle tre cucine; verificati nel browser i clic sui frontali e la composizione TV.

### Mobile TV centrato da 260 cm, senza colonna — 29 ottobre 2026

Rimossa la colonna a destra con i suoi ripiani e oggetti. Il mobile in rovere misura ora **260 cm di larghezza × 48 cm di profondità × 60 cm di altezza**, piedini compresi, ed è centrato esattamente sotto la TV. Conserva due ante laterali lisce, tre vani centrali aperti, libri e piccolo vaso. La TV mantiene posizione e dimensioni.

Il PC ruotato rimane all’estrema destra del piano: circa **9,7 cm** di separazione orizzontale dallo schermo e **4,2 cm** dal bordo del mobile. La PS4 è centrata fra Steam Deck e PC, con circa **5,7 cm** liberi per lato; la sua sommità resta **3,5 cm** sotto il televisore. L’altezza di 60 cm permette quindi di rialzare il mobile conservando tutti i dispositivi sul piano e lo schermo libero. Profondità e altezza sono scelte progettuali del modello, non quote di un prodotto acquistato.

I passacavi della dock seguono la nuova posizione e altezza, mantenendo i tratti orizzontali nascosti dietro al mobile e la risalita dentro la canaletta. Aggiornati gli ingombri condivisi con la navigazione. I test controllano le dimensioni effettive, la centratura, l’appoggio e separazione dei dispositivi, lo schermo libero anche visto dai posti sul divano e dalla chaise longue, i passacavi e i passaggi. Superata l’intera suite, inclusi i giri del robot nelle tre cucine; verificata la resa in Visita.

### PS4 orizzontale e Berserk 1–43 — 29 ottobre 2026

La PS4 Pro è distesa sul piano a sinistra di entrambi i controller. Il corpo mantiene le dimensioni di **29,5 × 32,7 × 5,5 cm**, con quattro piccoli piedini in gomma, tre livelli sovrapposti, fessura del disco, USB e prese posteriori. I cavi seguono i nuovi connettori e scendono dietro al mobile senza attraversare il piano a vista.

Il vano sinistro contiene **tutti i 43 volumi di Berserk**, ordinati da 1 a 22 sopra e da 23 a 43 sotto, con un ripiano intermedio sottile. Il formato **13 × 18 cm** si riferisce alla Collection ([catalogo Panini](https://www.panini.it/media/paniniFiles/A412.pdf)); gli spessori sono illustrativi. Le due file riempiono il vano mantenendo le proporzioni dei libri. I dorsi neri e rossi numerati sono ispirati alla Serie Nera, con titolo, autore e piccole illustrazioni procedurali originali: non sono scansioni delle copertine. Copertine sottili, dorso leggermente curvo e pagine color avorio completano il modello.

Geometrie e texture in `dist/berserk-books.js`: un atlante condiviso per i 43 dorsi, pagine e copertine istanziate, quattro mesh e 1.904 triangoli compreso il ripiano. I test verificano la serie completa, ingombri, appoggi, separazione fra volumi e dispositivi, assenza di sovrapposizioni con la TV e collegamenti posteriori. Superata l’intera suite e controllata da vicino la resa nell’anteprima, senza errori del browser.

### Robot nel Bagno 2, mobile TV arrotondato e serramenti — 1 novembre 2026

Robot e base spostati accanto al water del Bagno 2, sulla stessa parete e rivolti verso la doccia. Il giro comprende i sette ambienti interni; terrazza, soglia esterna e locale tecnico sono esclusi anche dal transito e dal rientro. Pausa, richiamo, apertura automatica delle sei porte interne e protezione dagli ostacoli mantengono il comportamento precedente. La griglia da 5 cm risolve il passaggio vicino alla doccia, conservando il raggio di sicurezza di 19,5 cm e aggiungendo un piccolo margine per la verifica continua dei tratti. Verificato il giro completo nelle tre cucine in circa quattro minuti simulati.

Il mobile TV da 260 × 48 × 60 cm conserva rovere, posizione, vani aperti, collezione Berserk, piedini e fori passacavi. Il corpo ha quattro angoli arrotondati in pianta con raggio illustrativo di 7 cm e bordi superiori/inferiori addolciti; anche i due frontali hanno angoli arrotondati. Apparecchi e cablaggi restano nelle posizioni precedenti.

Serramenti bianchi con profili a battuta, guarnizioni scure e vetri chiari ispirati alla foto. La portafinestra parte chiusa: un clic sul telaio o sul vetro fa scorrere l’anta destra sulla sinistra, su due binari distinti; un altro clic la richiude. Le sei finestre aprono entrambe le ante verso l’interno a 90° al clic e si richiudono al clic successivo. Comandi equivalenti nelle sezioni **Le porte** e **Le finestre**. Collisioni del visitatore aggiornate durante le animazioni, chiusura che si inverte se il passaggio è occupato e apertura delle finestre che attende il visitatore; il robot passa sotto le ante sollevate. Profili e ferramenta sono illustrativi: non sono disponibili marca o quote esecutive dei serramenti.

Verifiche aggiunte in `tests/windows.mjs` e `tests/terrace-door.mjs`; aggiornati i controlli di robot, mobile TV e porte e il workflow GitHub Pages. Le verifiche coprono anche aperture senza intersezioni con i muri, selezione dei vetri e delle ante aperte, occlusioni, trasformazioni congelate e riposo del rendering.


### Locale tecnico — 5 dicembre 2026

Distribuzione sulle due pareti laterali entrando dalla terrazza: impianto a sinistra, colonna lavatrice/asciugatrice e lavabo a destra. Guardando la parete della lavanderia, la colonna è a sinistra (verso il fondo), il lavabo a destra (verso la porta). Parete frontale libera e passaggio centrale sgombro.

La foto fornita guida il mobile impianto bianco con fascia nera, il serbatoio cilindrico grigio sospeso, i tubi isolati neri, il piccolo vaso d’espansione, il circolatore e le valvole con manometro. Dimensioni e raccordi sono indicativi, senza ricostruire uno schema impiantistico. Geometria in `dist/utility.js`, disposizione e collisioni condivise in `dist/utility-layout.js`. `node tests/utility.mjs` verifica orientamento, ingombri, pareti libere, accessi e collisioni.


### Bagno 1: finestra singola e doccia walk-in — 5 dicembre 2026

Guardando la finestra dall’interno del bagno, l’anta unica ha la maniglia a sinistra e le cerniere a destra: apre verso l’interno a 90°, parallela alla parete destra. Le finestre delle camere e quella larga del soggiorno conservano le due ante.

La proposta walk-in ha un solo vetro fisso di circa **100 × 200 cm** sul lato sinistro e un ingresso aperto di circa **92 cm** sul lato destro, libero per il movimento della finestra. In entrambe le versioni un montante in acciaio inox scende dal soffitto e si aggancia al bordo verticale destro del vetro con due morsetti. Soffione e miscelatore sono sulla parete sinistra e lo scarico lineare è spostato verso la stessa parete. Destra e sinistra si riferiscono sempre alla vista verso la finestra.

Geometria in `dist/bath1-shower.js`, quote e collisioni in `dist/bath1-shower-layout.js`. `tests/bath1-shower.mjs` controlla il verso dell’anta, il passaggio a finestra aperta e l’intero arco di apertura, inclusa la maniglia, rispetto a vetro, sostegno e rubinetteria. Le dimensioni del vetro e le distanze sono indicative per confrontare la soluzione: le misure effettive di serramento e piatto restano da confermare.


### Finestra singola in cucina — 6 dicembre 2026

Anche la finestra stretta della cucina, a sinistra guardando dall’interno la parete con le due finestre, ha una sola anta a tutta larghezza con maniglia unica. Apre verso l’interno con cerniera a destra, come quella del Bagno 1; la finestra più larga mantiene due ante. Il test delle finestre verifica entrambe le configurazioni, l’animazione, il movimento senza intersezioni con i muri, i clic e le collisioni con il visitatore.


### Camera matrimoniale Tipo 2 dalla foto — 10 dicembre 2026

Ricostruita la composizione del riferimento: il ponte a quattro ante si interrompe prima della parete della finestra, lasciando due mensole aperte; l’armadio gira ad angolo e prosegue con un modulo aggiuntivo sporgente. Il modulo terminale ha fronte, retro e profondità allineati agli altri armadi: prosegue oltre il bordo della parete del bagno. La libreria a sei vani è dietro questa porzione sporgente, esterna alla parete laterale del bagno; non ci sono rientranze o riempimenti quadrati nel modulo. Il paraletto in rovere chiaro è basso e liscio, con una fascia di parete libera sotto il ponte, e i due comodini sono sospesi, uguali e simmetrici rispetto al letto centrato nella nicchia. Ante bianco caldo, fianchi grigio chiaro e legno chiaro per paraletto, mensole e libreria. La scarpiera resta davanti al letto; il letto conserva geometria, colori e apertura del contenitore. Il Tipo 1 resta invariato.

Le proporzioni sono ricavate dalla foto e adattate alle pareti del modello, senza quote esecutive del mobile. Aggiornate collisioni e altezze libere per libreria, comodino destro e mensole. I test verificano i vani realmente aperti, la finestra libera, i passaggi, la scarpiera e il movimento del letto sotto il ponte.

Aggiornamento del 13 dicembre: il ponte misura 210 cm, con ante da 60–45–45–60 cm. La prima si apre da destra verso sinistra; le due centrali sono collegate e si aprono dal centro verso i lati; la quarta si apre autonomamente verso destra. Interni cavi con ripiani, click sulle ante e comandi nel pannello della camera. Le due mensole da 50 cm sono spostate verso il comodino e distanziate dalla parete della finestra. Movimento reversibile, collisioni alla quota delle ante e pausa se il visitatore occupa il loro arco; occorre chiudere il ponte prima di sollevare il letto e abbassare il letto prima di riaprire le ante, per evitare l’interferenza geometrica. Verifiche in `tests/bedroom-bridge.mjs` e `tests/bed.mjs`.
