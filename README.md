# Hotwire 97 · Android Alpha 04 City

Versione 0.4.0-alpha, codice 5, pacchetto it.masidivigo.hotwire97. Android 8 o successivo, System WebView aggiornato. Nessun permesso di rete. La grafica HD conserva il campo visivo originale. Il canvas usa da 2 a 4 pixel per unità di gioco, le texture urbane sono a doppia risoluzione e i veicoli sono disegnati a risoluzione quadrupla. Il gioco è incluso in assets/index.html. Il dominio virtuale usato dalla WebView mantiene locale lo spazio dei salvataggi.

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
