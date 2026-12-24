# Sito del workshop IN-DEPTH 2027

Il sito è pubblicato su https://indepth2027.eu tramite GitHub Pages. Ogni modifica salvata in questo repository va online da sola in circa un minuto.

Tutto il sito sta in `index.html`. Le immagini e i PDF stanno nella cartella `assets`.

## Modificare date, scadenze, email e link del modulo

1. Apri `index.html` su GitHub e clicca sulla matita in alto a destra.
2. Cerca il blocco che inizia con `const CONFIG = {`. Si trova verso la fine del file e si fa prima con Cmd+F.
3. Cambia solo il testo tra virgolette. Per esempio `dates: "15–17 April 2027"` oppure `deadline: "15 January 2027"`. I link dei moduli Google vanno in `interestUrl` (indication of interest) e `applyUrl` (abstract). Se il campo è vuoto, il pulsante dice "Not yet open". Il modulo di registrazione non sta sul sito: il link si manda solo ai selezionati.
4. Clicca su "Commit changes" e conferma.

## Caricare la locandina

1. Nella cartella `assets` clicca su "Add file", poi "Upload files". Trascina il PDF e, se vuoi un'anteprima, anche un'immagine JPG della locandina. Poi clicca "Commit changes".
2. Nel blocco `CONFIG` di `index.html` scrivi il percorso dei file, per esempio:
   `posterPdf: "assets/Poster_IN-DEPTH_2027.pdf",`
   `posterImage: "assets/Poster_IN-DEPTH_2027.jpg",`
3. Salva con "Commit changes". La sezione "Workshop poster" compare da sola nella home.

## Inserire il programma giorno per giorno

Sotto `CONFIG` c'è la lista `PROGRAMME`, divisa per giorni. Al posto di "Morning" e "Afternoon" puoi scrivere gli orari, per esempio `time: "09:30 – 11:00"`. I tipi disponibili sono `session`, `handson`, `break`, `social` e `other`.

## Se qualcosa non va

Su GitHub, nella scheda "Actions", ogni pubblicazione ha un segno verde o una croce rossa. Se il sito si rompe dopo una modifica, apri la cronologia del file (pulsante "History") e torna alla versione precedente. Spesso il problema è una virgola o una virgoletta mancante nel blocco `CONFIG`.

## Foto

La pagina Info ha uno spazio pronto per la foto della sala. Carica l'immagine in `assets` (larga circa 1300 pixel, meno di 500 KB) e compila in `index.html`:

   `roomPhoto: "assets/photo_room.jpg",`
   `roomPhotoCredit: "The Saletta degli Affreschi. Photo: Nome Cognome",`

Le foto del chiostro, del Colosseo e dei Fori Imperiali vengono da Wikimedia Commons con licenza Creative Commons. Autore e licenza sotto ogni foto sono obbligatori: non toglierli.

## "Fit the interior of Io"

Il gioco è in `assets/fit.js`: modello a due strati, dati di Anderson et al. 2001 nel blocco `DATA` (`v` valore, `tol` metà larghezza della fascia verde), limiti dei cursori in `LIM` (da tenere uguali a `min` e `max` in `index.html`). Dopo una modifica aumenta il numero in `fit.js?v=1` alla fine di `index.html`.

## Esploratore degli interni

Corpi presenti: Mercurio, Venere, Marte, Io, Europa, Ganimede, Encelado e Titano. Testi, raggi e fonti sono in `assets/interiors.js`, nei blocchi `REF` (fonti) e `BODY` (corpi e strati, dal centro verso l'esterno, al massimo 6 per corpo). Per ogni strato `t` è il raggio esterno reale diviso per il raggio del corpo, `s` è quello mostrato di default con gli strati sottili ingranditi, `m` è il materiale. `note` spiega da dove vengono le proporzioni reali: se cambi un raggio, aggiorna anche quella.

Dopo una modifica aumenta il numero in `interiors.js?v=5` alla fine di `index.html`, altrimenti i browser mostrano la versione vecchia. Le immagini `interior_*.webp` compaiono solo nei browser senza WebGL.

Ogni mappa ha una copia piccola `map_*_small.jpg` (512 × 256) che si carica per prima: se cambi una mappa, aggiorna anche quella. Le miniature sui pulsanti sono `globe_*.webp`.

Le mappe `map_*.jpg` vengono dai mosaici USGS. I colori sono aggiunti per Europa, Venere, Encelado e Titano e corretti per Mercurio e Marte; per Ganimede sono riempite le lacune vicino ai poli.
