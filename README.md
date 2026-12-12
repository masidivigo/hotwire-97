# Hotwire 97 · Android Alpha 02

Versione 0.2.0-alpha, codice 2, pacchetto it.masidivigo.hotwire97. Android 8 o successivo, System WebView aggiornato. Nessun permesso di rete. Il gioco è incluso in assets/index.html. Il dominio virtuale usato dalla WebView mantiene locale lo spazio dei salvataggi.

## Gioco

Tocca ENTRA vicino alla sportiva rossa. Trascina il pollice sinistro verso la direzione desiderata. Più lo allontani dal centro, più acceleri. FRENO aiuta nella derapata. Rallenta per uscire. A piedi avvicinati ai telefoni gialli per le missioni. In pausa la mappa mostra la posizione in bianco, le cabine in giallo e i garage in rosa. La destinazione di consegna è evidenziata in giallo.

Indietro apre la pausa. Un secondo Indietro porta l'app in background. Tocca la mappa per riprendere. Salvataggio locale ogni tre secondi di gioco e alla pausa, dopo le missioni e le penalità. La partita ripristina il veicolo in uso e la posizione. Il traffico e i pedoni vengono rigenerati. Il salvataggio del browser è separato da quello Android. Disinstallare cancella i progressi locali.

## Compilazione

Su Linux servono JDK 17, zip, Android SDK Platform 35 e Build Tools 35.0.0. Impostare ANDROID_HOME e avviare bash build.sh. Con ECJ impostata sul percorso di ecj.jar si usa Eclipse Compiler invece di javac. Per impostazione predefinita viene generata una chiave locale di prova in ~/.android/hotwire97-alpha.p12. Il percorso si cambia con KEY. Per installare sopra questa alpha conservare e riutilizzare la chiave originale in un luogo privato. Mai pubblicare la chiave nel repository. Usare una firma diversa per la distribuzione definitiva.

Android Alpha compila e verifica ogni push su main. Per scaricare un APK da Actions avviare manualmente Run workflow. Per mantenere la firma usare i secret HOTWIRE_ALPHA_BASE64 (PKCS12 codificato in base64) e HOTWIRE_ALPHA_PASSWORD. In assenza della chiave la build genera una firma temporanea. Aggiornare versionCode ad ogni rilascio.

## Test e limiti

Con Python, Playwright e Chromium eseguire python tests/check.py. CHROME può indicare un eseguibile locale. Il test esegue il gioco in un browser touch simulato. Il wrapper Android richiede ulteriori prove su telefono, soprattutto per pausa, audio e orientamento.

Per tornare al progetto iniziale usare la versione di index.html nel file originale Hotwire97_per_ChatGPT.txt. Nessuna modifica remota è stata eseguita.
