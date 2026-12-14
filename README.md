# Hotwire ’97 · Alpha 40

**Safe Return** · Italiano / English · Android 8+ · macOS · Browser

[Android APK](https://github.com/masidivigo/hotwire-97/releases/download/v0.40.0-alpha/Hotwire97-Alpha-40.apk) · [Releases](https://github.com/masidivigo/hotwire-97/releases) · [Roadmap](ROADMAP.md) · [Report a bug / Segnala un problema](https://github.com/masidivigo/hotwire-97/issues/new)

## Italiano

**Novità della 40** — Se il salvataggio principale è illeggibile e la copia precedente è valida, sul titolo compare **Recupero disponibile**. Scegli **Continua**. La copia è locale e si azzera iniziando una nuova partita. Pausa e ripresa rilasciano i comandi rimasti premuti.

È il 1997. Parti dal cinema Rialto, rispondi ai telefoni gialli per accettare un incarico o esplora liberamente i cinque quartieri. Si gioca dall’alto, a piedi e in auto. Le partite restano sul dispositivo.

**Prima sfida** — Apri la minimappa in alto a destra mentre sei libero da incarichi. Tocca **Auto rare** per cercare Lago RS, Brace 8, Miele ed Eclisse. Quando sei a bordo, riapri la mappa e scegli **Garage**. Fermati nel riquadro verde e parcheggia. La collezione tiene memoria del ritrovamento anche se liberi il posto.

Nella 39 le ammaccature restano dopo il parcheggio e un motore molto danneggiato perde potenza. In strada puoi incontrare veicoli in panne e semafori guasti.

- **Android** — Scarica l’APK qui sopra. Se Android rifiuta l’aggiornamento, evita di disinstallare la versione esistente per conservare i dati.
- **Mac e browser** — Apri il file HTML della release oppure scarica il progetto, estrailo e apri `assets/index.html`. Passando dal file locale al sito inizierai con un salvataggio separato.
- **Touch** — Usa il comando a sinistra per muoverti e i pulsanti a destra per le azioni. Tocca la minimappa e allarga due dita per ingrandire. Cambia lingua dal menu di pausa.

## English

**New in 40** — If the main save is unreadable and the previous copy is valid, the title shows **Backup available**. Choose **Continue**. This local backup resets when starting a new game. Pause and resume release held controls.

Start outside the Rialto cinema in 1997. Answer yellow payphones for jobs or explore five districts on foot and by car. This is a top-down arcade game with local saves.

**First challenge** — In free roam, open the top-right map and choose **Rare cars**. Find Lago RS, Brace 8, Miele and Eclisse. Once behind the wheel, reopen the map, select **Garage** and park in the green box. The discovery stays in your collection even after you clear the bay.

Dents now survive parking. Heavy engine damage cuts acceleration. Watch for breakdowns and faulty traffic lights.

- **Android** — Download the signed APK above. If an update fails, keep your current installation to protect your save.
- **Mac and browser** — Open the release HTML or download and extract this repository and open `assets/index.html`. The hosted page and local file use separate storage.
- **Touch** — Move on the left, use actions on the right, tap the minimap and pinch to zoom. Change language from pause.

| Azione / Action | Tastiera / Keyboard |
| --- | --- |
| Movimento / Move | WASD · ↑ ↓ ← → |
| Entra o esci / Enter or exit | E |
| Freno a mano / Handbrake | Space |
| Pausa / Pause | P |
| Audio / Sound | M |

## Build and test

The shared game is in [assets/index.html](assets/index.html). Edit the modules in [game](game) for embedded blocks, then run `python3 game/sync.py`. Other gameplay code lives directly in the HTML.

```sh
python3 game/sync.py --check
python3 mac/desktop.py
npm install --no-save --no-package-lock @napi-rs/canvas@0.1.100
for game in assets/index.html Hotwire97-Mac.html; do
  for test in tests/*.cjs; do node "$test" "$game" || exit 1; done
done
```

Use Node 22+ for the simulated canvas tests. They cover durability, parking, rare cars, traffic incidents, jumps, saves and map gestures. Audio and WebGL need device tests. The older Python suites target earlier revisions.

- **Android** — Set ANDROID_HOME to an SDK with platform 35 and build tools 35.0.0. Use JDK 17 and run `bash build.sh`. Keep your local signing key outside the repository. Push builds use temporary keys. Use the signed release for upgrades.
- **macOS** — With Xcode installed, run `bash mac/build.sh --smoke` for the native wrapper. The standalone HTML needs only Python 3 to generate.
- **Verification** — Check downloaded files against [SHA256SUMS](releases/0.40/SHA256SUMS). See the [audio credits](AUDIO.md).

## Credits and license

Design references include [Bencepapa/gta](https://github.com/Bencepapa/gta), [SwapCityClassic](https://github.com/brentshiely/SwapCityClassic) and [GTA Geelong](https://github.com/BradleyFord/gta-geelong). Hotwire 97 uses original code, geometry and procedural artwork.

The project is distributed under [GNU GPL version 3](LICENSE) (`GPL-3.0-only`) without warranty to the extent allowed by the license. Provide corresponding source for the same revision when distributing builds. The audio samples retain their separate CC0 dedication.
