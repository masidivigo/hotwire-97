# Hotwire 97 · Audio

## City Stories

Wave 97 plays *Midnight Transfer* at 98 BPM. Pulse FM plays *Second Shift* at 122 BPM. Both are original sixteen-bar instrumental loops synthesized by [broadcast.js](game/broadcast.js). This module also generates filtered rain noise. The news and ad scripts are original English dialogue rendered with the Flite SLT and RMS synthetic voices through FFmpeg. Each line is embedded as mono MP3 with a caption. No network, microphone or device speech engine is needed.

To regenerate the speech bank after changing the script, install FFmpeg with the Flite filter and libmp3lame support, then run `python3 game/voices.py`. The bank is already embedded in assets/index.html for normal builds.

## Street sound samples

The samples below were released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They were trimmed, filtered, normalized and converted to mono MP3 at 24 kHz. The track names match the keys in AUDIO_BANK.

- patrol — [conleec](https://freesound.org/people/conleec/sounds/159753/)
- rescue — [guitarguy1985](https://freesound.org/people/guitarguy1985/sounds/58018/)
- rotor — [qubodup](https://freesound.org/people/qubodup/sounds/187678/)
- city — [guidofm](https://freesound.org/people/guidofm/sounds/839653/)
- door — [metrostock99](https://freesound.org/people/metrostock99/sounds/345065/)
- metal — [PauliusI](https://freesound.org/people/PauliusI/sounds/346299/)
- glass — [PauliusI](https://freesound.org/people/PauliusI/sounds/346301/)
- skid — [therisingorder](https://freesound.org/people/therisingorder/sounds/271337/)
- idle, drive — [domasx2](https://opengameart.org/content/racing-car-engine-sound-loops)
- cry1 — [HenKonen](https://freesound.org/people/HenKonen/sounds/682177/)
- cry2 — [Guy110](https://freesound.org/people/Guy110/sounds/353189/)
- cry3 — [Nocturnal_Vanguard / AuraVoice](https://opengameart.org/content/female-scream-1)
- cry4 — [NiGo.13](https://freesound.org/people/NiGo.13/sounds/697439/)
- cry5 — [DanJFilms](https://freesound.org/people/DanJFilms/sounds/845164/)
- pop1, pop2, bang1, bang2 — [kurt](https://opengameart.org/content/gunshots)
- blast — [BennettFilmTeacher](https://freesound.org/people/BennettFilmTeacher/sounds/523783/)
- tail — [tommccann](https://freesound.org/people/tommccann/sounds/235968/)
