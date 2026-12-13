# Hotwire 97

**Alpha 0.17 · Street Life** is an offline, top-down arcade game set in a fictional city in 1997. Start outside the Rialto cinema, answer yellow payphones and build a personal car collection. Explore five districts on foot or by car.

The game, documentation and development language are English. Android, macOS and the standalone browser edition share [one game source](assets/index.html).

## Street Life • One Night Only

With no active job, tap **STORY** then **STREET LIFE** or press **C** then **3**. Switch back to **THE LAST TAPE** the same way. The two stories keep separate progress and share district reputation. An existing save starts with both new calls available in sequence.

1. Choose Nell’s orange Rivets in Foundry or Kit’s pink Neons in South Strip. Deliver the concert permit for $750. The chosen district gains two reputation points and the other loses one.
2. **SHARE** takes you to the other crew for a joint show ($1,200 and two points in both districts). **SOLO** sends you to Rialto ($1,800, two points in Rialto and another point lost with the rival district).

Walk into the marked ring or slow down inside it. You can resume either call after saving. In free roam, look for a protest, a dance contest, a street gig or a turf dispute on a nearby sidewalk. Approach the group to see how its leader greets you. A joint show replaces disputes after the shared ending. These scenes are ambient, with no collision or combat mechanics.

## Street Guide

Pause with **II** or **P**. Choose **SET PIN** and tap or click the map. A tap on water or a building selects the nearest connected street. You can also choose Rialto, an available respray garage, Motor Kings or Iron Garage. Choose **RESUME** or tap the map outside pin mode to return to the city.

Follow the amber line on the street and minimap. The route updates when you change streets. It follows the road grid and does not predict traffic or check lane direction. The pin survives a save and clears on arrival or with **CLEAR**. Older saves start without a pin.

Stories, deliveries and service jobs take priority and show a turquoise route. Getaway hides the pin until the job ends. After a job your personal route returns. For the first story, follow the route into Milo’s green ring on foot or slow down inside it.

## Road Feel

**Story meetings** now accept arrivals on foot. Drive slowly into the green ring or walk up to the named contact. The next dialogue opens automatically with the payment and reputation change. Continue an existing chapter from an Alpha 0.14 save. If the meeting was already credited, select STORY 02 to see Milo’s choice.

**Police balance** limits the number of active pursuit cars to one per star. Other patrol cars follow normal traffic rules. Pursuers slow down when approaching, inflict less collision damage and no longer increase the wanted level for a collision they caused. Nearby units no longer multiply new heat. The arrest timer requires 2.8 seconds of close contact at low speed. The timed Getaway mission retains its three-star minimum.

**Driving** now uses spring-damped body motion, braking load transfer and speed-dependent wet grip. Watch the rear tires for curling smoke on dry pavement and spray on wet roads. Severe front or rear damage can scatter glass. Marked streetlights and bins react to player impacts. These transient effects reset on reload. Traffic continues to use its own steering and braking model.

## Street Details

- Pedestrian poses follow distance travelled. Walkers turn their shoulders, plant their feet and settle into an idle pose. Look for backpacks, caps, briefcases and open umbrellas during showers.
- Collision marks follow the impact direction. Side scrapes, damaged lights, cracked glass and smoke appear as damage accumulates. Repainting restores the bodywork. Saved vehicles keep their damage marks. Vehicles from older saves use a generic damage pattern until the next impact or repair.
- Rialto has warm brick paving. Foundry has hazard stripes and rooftop fans. South Strip has neon marquees and pavement stars. Look for striped parasols and rooftop pools in Palm Heights, copper details and blue glass in West End.
- Approach arrows, stop bars and parking markings share the existing terrain cache. The update preserves street geometry, driving physics and the Alpha 0.13 save format.

See [street-art.js](game/street-art.js) for rendering and [art.py](tests/art.py) for gait, impact directions and repair checks.

## City Stories • The Last Tape

Tap **STORY** or press **C** when free of other jobs. June, a radio host, needs a ride for a missing recording. Meet Milo in Foundry, decide who gets the tape, then finish the story in one of two districts. The second chapter changes the route, payout, reputation and ending. Each of the three chapters starts from the story panel. Walk into the turquoise ring or slow down inside it for 0.35 seconds in a car. A white arc fills during the stop.

Tap the story objective or press **C** to review or drop the current call. A failed call can be retried. The panel pauses the simulation. On a keyboard use **1** or **2** to choose, **Enter** for the first option and **Escape** to return. Story progress and active calls persist in the existing save format. Older saves start with neutral reputation.

Each completed chapter adds two points in the destination district. Choosing a side costs one point with the other district. Each completed service call adds one point where it ends. Existing positive reputation adds $25 per point to local service pay, up to $250 per call. Check the five scores on the pause map or story panel.

### In-car radio and weather

Tap the radio strip or press **R** to cycle through Wave 97, Pulse FM and silence. Each station plays an original instrumental loop. Synthesized spoken breaks include ads, story updates and local news. Radio tuning is stored separately from game progress. All audio stays offline. See [audio notes](AUDIO.md).

A six-minute city day includes two rain showers, wet streets, reflected vehicle lights and patches of fog. Rain is quieter inside a car and follows the City volume slider. Rain and residual moisture reduce player tire grip. Fog affects visibility only.

## City Shifts

Walk east from Rialto to the yellow taxi by the park, across from Motor Kings. Look north along the avenue for the ambulance or south for the fire engine. Enter a service vehicle and tap **JOB** or press **J** while free of other missions. The same controls work in service vehicles found elsewhere.

Follow the arrow to the colored ring. Brake until the white progress arc fills. Moving interrupts the stop. Leave the vehicle to cancel. A shift can be resumed from a save, including after boarding a passenger.

| Vehicle | Call | Base pay before distance |
| --- | --- | ---: |
| Taxi | Pick up a passenger and drive to the marked stop | $450 |
| Ambulance | Collect a patient and drive to the green clinic marker | $700 |
| Fire engine | Hold position for four seconds to extinguish a street fire | $800 |

The HUD shows pay including distance. Finish without losing vehicle health for an extra $150. Every third completed call in each role pays another $300. The three counts persist across saves. Calls have their own locations and run alongside ambient street events.

## Living City

Stand outside Rialto and watch the surrounding streets. Customers hail taxis, board and get out at another curb. Shoppers visit open businesses. Ambulances respond to casualties and fire crews put out vehicle fires. Watch for cones at temporary roadworks, impatient drivers and occasional arguments after collisions.

The clock starts at 08:00 on a new game. One day takes six minutes of outdoor play. Traffic peaks at 07:00–10:00 and 16:00–19:00 and thins out overnight. Cars change course around work sites when the lane allows it. Congestion or player intervention can interrupt a response.

The game simulates these short events near the player. They pause indoors and reset when loading a save. Alpha 0.10 saves keep the same format.

## Buying and owning cars

From the cinema, cross the avenue on foot. Motor Kings is just northeast of the red sports car. Black Market is one block farther east and Iron Garage is immediately north of Motor Kings. Look for gold, pink and turquoise entrance signs. Walk to a doorway and tap **ENTER** or press **E**. Walk up to the counter and choose **SHOP** or press **E** again.

Select an offer, then choose the action at the bottom of the catalog. On a keyboard use the arrow keys and Enter. Tap Close or press Escape to return to the room. Use the Street button, Android Back or Escape to go outside. Street simulation and mission clocks pause indoors. An unattended kiosk takes over outside staffed hours.

| Model | Price | Speed rating | Durability |
| --- | ---: | ---: | ---: |
| Viper GT | $8,000 | 189 | 145 |
| Desert Wolf | $12,000 | 146 | 310 |
| Midnight RS | $18,000 | 214 | 190 |
| Iron Buffalo | $25,000 | 141 | 650 |
| Titan X | $50,000 | 132 | 2,400 |
| Phantom 97 | $100,000 | 238 | 960 |

Motor Kings puts you in the purchased car outside. Iron Garage retrieves any owned model in full condition at no extra charge, including after a wreck. Only one copy of each owned model can be on the street. Black Market sells gear, medkits and free passes.

The garage also offers deposits and withdrawals of up to $1,000 per transaction. Savings are separate from cash penalties. A $5,000 garage share earns $500 in savings per 120 seconds of active outdoor play. All transactions use in-game currency. Purchases, savings and the garage share persist within the current save. Starting a new game or losing the last life clears that save.

There is no longer a $30,000 finish line. Extra lives depend on cumulative earnings, so spending money does not defer the next reward. Alpha 0.9 saves start with an empty garage and retain cash, active missions, vehicles and inventory.

## Street Life

- Discover 89 pickups across the city. Fifty new locations are spread evenly across the five districts. A floating badge identifies each item and a label appears as you approach.
- Select **FISTS** to punch on foot. A swing can briefly stagger one nearby pedestrian. Bystanders may flee and a reported incident can increase your wanted level. Punches award no cash.
- Resume an Alpha 0.8 save with its current mission, cash and pickup cooldowns. The game migrates the old getaway identifier and adds the new locations on load.

## Controls

| Action | Android | Mac or desktop browser |
| --- | --- | --- |
| Start or continue | Tap the title screen button | Enter |
| New game | Tap New Game and confirm if a save exists | N, then N again to confirm |
| Story panel | STORY or current story objective | C |
| Change radio station | Radio strip | R |
| Start a service call | JOB | J |
| Move or drive | Drag the left stick | WASD or arrow keys |
| Enter or exit a car | ENTER or EXIT | E |
| On-foot action | PUNCH or FIRE | Space or X |
| Cycle gear, including fists | Tap the gear label | Q |
| Handbrake | BRAKE | Space |
| Pause and view map | II or Android Back | P or Escape |
| Change camera | Camera in the pause menu | V |
| Mute | Music note | M |
| Full screen | Automatic | F |

Start beside the red sports car. Push the stick farther to accelerate and slow down before getting out. Dynamic view widens at speed. Classic keeps the scale fixed and Close-up uses 1.76× zoom.

On the pause map, white marks your position, yellow marks payphones and pink marks garages. A delivery highlights its destination in yellow. Tap the map to resume. On Android a second Back press while paused backgrounds the app.

## City guide

| District | Look for |
| --- | --- |
| Rialto | Cinema queue, Wave 97 radio tower, basketball court and lakeside runners |
| Foundry | Numbered industrial bays, smoking stacks and amber streetlights |
| South Strip | Neon signs, motels and rooftop pools |
| Palm Heights | Terracotta roofs and warm lighting |
| West End | Metal roofs, skylights and record shops |

## Saves and audio

Progress saves locally every three seconds of play, on pause and after missions or penalties. Traffic and pedestrians regenerate. Each platform has separate storage. For browser play, keep the same browser profile and file path outside private mode. Back up your progress where possible before uninstalling. Removing the Android app deletes local data.

The pause menu has separate levels for sirens, city ambience and effects. The sirens slider also controls the helicopter. All 21 audio samples are embedded for offline playback. See [audio credits and CC0 sources](AUDIO.md).

## Android build

Android 8 or later with an up-to-date System WebView. The package is `it.masidivigo.hotwire97`, version `0.17.0-alpha`, version code 19. No internet permission is required.

On Linux, install JDK 17, zip, Android SDK Platform 35 and Build Tools 35.0.0. Set `ANDROID_HOME` to the SDK root and run `bash build.sh`. The output is `Hotwire97-Alpha-17.apk`. Set `ECJ` to the path of ecj.jar to use the Eclipse compiler.

The default development keystore is `~/.android/hotwire97-alpha.p12`. Override the location with `KEY` and provide its password through `HW_PASS`. Keep the original key private and reuse it for upgrades. Use a separate production key for public releases.

The Android Alpha workflow builds and verifies pushes to main. Run it manually to download an APK artifact. Manual builds on main can use the secrets `HOTWIRE_ALPHA_BASE64` and `HOTWIRE_ALPHA_PASSWORD` for the base64-encoded PKCS12 key and its password. Builds with temporary keys require a fresh installation.

## Mac and browser builds

Run `python3 mac/desktop.py` to create the self-contained `Hotwire97-Mac.html`. Open it in a current desktop browser. On macOS with Xcode and Python 3, run `bash mac/build.sh --smoke` to build a universal app and check startup and audio in WebKit.

The Hotwire 97 Mac workflow provides the HTML file and `Hotwire97-Mac.zip`. Unzip the app and move it to Applications. It supports Intel and Apple Silicon on macOS 12 or later. The build is ad hoc signed and has no Apple notarization. If macOS blocks launch, use the browser edition.

## Development

Use English for game text, code comments, documentation, commits, issues and pull requests. Preserve existing save keys and package identifiers. Update the version code for each Android release. Never commit signing keys.

The renderer combines Canvas 2D with a WebGL mesh for 15 Rialto buildings. Canvas renders the same roof artwork if WebGL is unavailable. The engine caches terrain chunks, uses up to six canvas pixels per world unit and draws vehicle artwork at 8× resolution.

Edit the modules in [game](game) (living-city, shifts, stories, broadcast, street-art, patrol, handling, navigation or crews) and run `python3 game/sync.py` to embed changes into the self-contained HTML before building either platform.

Install Python 3, Playwright and Chromium. Set `CHROME` to a custom Chromium executable if needed. Run from the repository root.

```bash
python3 game/sync.py --check
python3 mac/desktop.py
for test in crews navigation handling art stories shifts living check commerce street city signals district quarters audio mac; do
  python3 "tests/$test.py" || exit 1
done
```

The tests cover simulated touch input, save migration, pedestrian reactions, pickups, perspective, traffic, district rendering, audio and desktop controls. Test orientation, performance, pause and audio on physical devices before release.

## Ideas for discussion

- An Easter egg hidden in the city.
- Optional cheat modes.

Both ideas are awaiting design discussion. Neither is scheduled for a release yet.

## Credits and license

Design references include [Bencepapa/gta](https://github.com/Bencepapa/gta), [SwapCityClassic](https://github.com/brentshiely/SwapCityClassic) and [GTA Geelong](https://github.com/BradleyFord/gta-geelong). Hotwire 97 uses original code, geometry and procedural artwork.

The project is distributed under [GNU GPL version 3](LICENSE) (`GPL-3.0-only`) without warranty to the extent allowed by the license. Provide corresponding source for the same revision when distributing builds. The audio samples retain their separate CC0 dedication.
