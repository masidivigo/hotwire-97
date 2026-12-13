# Hotwire 97 · Android Alpha 08 City Lights

Versione 0.8.0-alpha, codice 9, pacchetto it.masidivigo.hotwire97. Android 8 o successivo, System WebView aggiornato. Nessun permesso di rete. La grafica HD conserva il campo visivo originale. Il canvas usa da 2 a 6 pixel per unità di gioco, le texture urbane sono a risoluzione doppia o tripla e i veicoli sono disegnati a risoluzione 8×. Il gioco è incluso in assets/index.html. Il dominio virtuale usato dalla WebView mantiene locale lo spazio dei salvataggi.

## Alpha 08 · City Lights

La mappa in pausa indica cinque zone. Rialto ospita il cinema, il parco e il campo da basket. Foundry ha capannoni numerati, South Strip insegne e piscine sui tetti, Palm Heights tegole in cotto e West End lucernari e coperture metalliche. I quartieri riusano la geometria e il salvataggio precedenti. Il nome appare per tre secondi quando si entra in una zona fuori missione. Le attività di strada di Rialto usano i pedoni del gioco e si interrompono quando si spaventano.

## Alpha 07 · Rialto 97

Visuale ravvicinata a 1,76×, nuovi raccordi stradali tangenti ai marciapiedi, segnaletica arretrata, tracce di pneumatici e asfalto granulare. Chiome procedurali, pedoni con falcata articolata, carrozzerie e luci ridisegnate. A Rialto cerca il campo da basket a nord di Wave 97. La densità del canvas dipende dallo schermo, con un budget indicativo di 2,85 milioni di pixel.

## Alpha 06 · Rialto

Una nuova partita parte davanti al cinema Rialto. Il quartiere iniziale comprende 15 edifici con geometria WebGL, un atlante di materiali disegnato localmente, la torre Wave 97 e il parco con fontane. Se WebGL manca o perde il contesto, Canvas 2D mantiene i nuovi tetti e usa le facciate classiche. Il resto della città conserva il renderer precedente. Le partite salvate riprendono dalla posizione precedente.

## Gioco

In pausa tocca Visuale per passare da Dinamica a Classica o Ravvicinata. La scelta resta sul dispositivo. In modalità Dinamica la visuale si allarga con la velocità. I semafori regolano il traffico ordinario agli incroci principali.


Tocca ENTRA vicino alla sportiva rossa. Trascina il pollice sinistro verso la direzione desiderata. Più lo allontani dal centro, più acceleri. FRENO aiuta nella derapata. Rallenta per uscire. A piedi avvicinati ai telefoni gialli per le missioni. In pausa la mappa mostra la posizione in bianco, le cabine in giallo e i garage in rosa. La destinazione di consegna è evidenziata in giallo.

Indietro apre la pausa. Un secondo Indietro porta l'app in background. Tocca la mappa per riprendere. Salvataggio locale ogni tre secondi di gioco e alla pausa, dopo le missioni e le penalità. La partita ripristina il veicolo in uso e la posizione. Il traffico e i pedoni vengono rigenerati. Il salvataggio del browser è separato da quello Android. Disinstallare cancella i progressi locali.

## Compilazione

Su Linux servono JDK 17, zip, Android SDK Platform 35 e Build Tools 35.0.0. Impostare ANDROID_HOME e avviare bash build.sh. Con ECJ impostata sul percorso di ecj.jar si usa Eclipse Compiler invece di javac. Per impostazione predefinita viene generata una chiave locale di prova in ~/.android/hotwire97-alpha.p12. Il percorso si cambia con KEY. Per installare sopra questa alpha conservare e riutilizzare la chiave originale in un luogo privato. Mai pubblicare la chiave nel repository. Usare una firma diversa per la distribuzione definitiva.

Android Alpha compila e verifica ogni push su main. Per scaricare un APK da Actions avviare manualmente Run workflow. Per mantenere la firma usare i secret HOTWIRE_ALPHA_BASE64 (PKCS12 codificato in base64) e HOTWIRE_ALPHA_PASSWORD. In assenza della chiave la build genera una firma temporanea. Aggiornare versionCode ad ogni rilascio.

## Test e limiti

Con Python, Playwright e Chromium eseguire python tests/check.py. CHROME può indicare un eseguibile locale. Il test esegue il gioco in un browser touch simulato. Il wrapper Android richiede ulteriori prove su telefono, soprattutto per pausa, audio e orientamento.

## Licenza

Hotwire 97 è distribuito con [GNU GPL versione 3](LICENSE) (SPDX `GPL-3.0-only`). Il software viene fornito senza garanzia nei limiti previsti dalla licenza.

Il codice sorgente, la grafica procedurale e le istruzioni per la compilazione sono inclusi in questo repository. Per ogni APK distribuito, rendere disponibile anche l'archivio dei sorgenti della stessa revisione. Conservare separatamente le chiavi di firma.

## Riferimenti di design

Per i semafori e la visuale regolabile abbiamo preso spunto dalle descrizioni di [Bencepapa/gta](https://github.com/Bencepapa/gta) e [SwapCityClassic](https://github.com/brentshiely/SwapCityClassic). Le implementazioni in Hotwire sono originali.

## Alpha 04 City

Ogni edificio ha una base fissa e un tetto che si allarga in prospettiva in funzione dell’altezza. Il punto di fuga segue il giocatore, anche quando la telecamera anticipa una curva. La scena è disegnata in Canvas 2D con proiezione prospettica. Per limitare il lavoro a ogni fotogramma il motore seleziona gli edifici nelle celle vicine alla visuale.

La torre WAVE 97, vicino all’incrocio di partenza, è un riferimento visivo. Nei distretti industriali si distinguono lucernari e comignoli animati. Le ombre cambiano direzione e le finestre si accendono progressivamente al crepuscolo. L’idea di caratterizzare i luoghi attraverso l’architettura è ispirata a [GTA Geelong](https://github.com/BradleyFord/gta-geelong). La geometria, il codice e la grafica di Hotwire sono originali.

Eseguire anche `python tests/city.py` per verificare la proiezione agli incroci e `python tests/signals.py` per la logica dei semafori.

## Mac · Alpha 08

Il pacchetto della sezione Actions, Hotwire 97 Mac, contiene due versioni offline. Estrarre Hotwire97-Mac.zip e spostare Hotwire 97.app in Applicazioni prima di iniziare. App universale per Mac Intel e Apple Silicon, macOS 12 o successivo, firma locale senza notarizzazione Apple. Se il Mac blocca l’avvio, aprire Hotwire97-Mac.html con un browser aggiornato. Ogni versione ha il proprio salvataggio locale. Per la versione browser usare lo stesso file, nello stesso percorso e con lo stesso browser, fuori dalla modalità privata.

Invio avvia o continua, N seleziona Nuova partita, WASD o frecce muovono il personaggio. E sale e scende, spazio aziona il freno a mano in auto, V cambia visuale, P mette in pausa e mostra la mappa, M regola l’audio e F alterna lo schermo intero.

Per creare il file autonomo eseguire `python3 mac/desktop.py`. Per l’app universale eseguire `bash mac/build.sh --smoke` su macOS con Xcode e Python 3. Il test browser si esegue con `python3 tests/mac.py` dopo la generazione del file HTML.

## Alpha 05 · Audio

I 21 campioni in AUDIO_BANK sono incorporati nel gioco e funzionano offline. Gli autori, i collegamenti originali e la licenza CC0 dei campioni sono in [AUDIO.md](AUDIO.md). Il codice del progetto resta sotto GPL-3.0-only. La schermata di pausa permette di regolare separatamente sirene, sottofondo urbano ed effetti. Il livello delle sirene controlla anche il rotore dell'elicottero. Il pulsante audio e il tasto M su Mac silenziano l’intero mix.

Il test `python tests/audio.py` verifica la decodifica, l’uscita audio, la pausa e il controllo del livello delle sirene. Il test di avvio macOS verifica anche la decodifica di tutti i campioni in WebKit.
