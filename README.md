# what-if-toon

A Claude Code skill for making "What if you could…" animated story videos in an original house
style, **Pebble**: 2D toon characters on bright 3D sets, eye-driven acting, cuts every 1–3 seconds,
gadget-screen graphics and sound effects on every beat.

- [`skills/what-if-toon/SKILL.md`](skills/what-if-toon/SKILL.md): workflow, story structure,
  pacing, overlays, sound, prompt templates, thumbnail formula and a quality checklist.
- [`skills/what-if-toon/references/character-bible.md`](skills/what-if-toon/references/character-bible.md):
  the hero, recurring cast, expression sheet and set palettes. Edit it to change the look.

A second skill, **three-kingdoms-shadow**, retells the Three Kingdoms in the house style
**Lantern**: backlit Chinese shadow puppets on a glowing paper screen, with light moods that
follow the story, wide-medium-close coverage, name and act cards, and a storyteller narrator.

- [`skills/three-kingdoms-shadow/SKILL.md`](skills/three-kingdoms-shadow/SKILL.md): workflow,
  story rules, shot grammar, puppet motion, light moods, text, sound, thumbnail and checklist.
- [`references/puppet-bible.md`](skills/three-kingdoms-shadow/references/puppet-bible.md): puppet
  construction and locked descriptions for the cast (Liu Bei, Guan Yu, Zhang Fei and more).
- [`references/stage-library.md`](skills/three-kingdoms-shadow/references/stage-library.md): the
  stage, sampled palette, light moods, reusable sets, battle staging and graphics.
- [`references/motion-physics.md`](skills/three-kingdoms-shadow/references/motion-physics.md):
  causal puppet physics: motion contracts, harness and hitch types, wheel rolling, validation gates.
- [`references/scene-intelligence.md`](skills/three-kingdoms-shadow/references/scene-intelligence.md):
  the seven-part shot analysis, inference rules (riding, driving, walking, holding), carts by job, gate limits.
- [`references/caption-design.md`](skills/three-kingdoms-shadow/references/caption-design.md):
  caption presets (Imperial Chronicle, Traditional Scroll, Minimal Cinematic), timing, 9:16 and QA.

## Install

In Claude Code (this repository is private, so your GitHub account needs access):

```
/plugin marketplace add PunleuNoob/what-if-toon
/plugin install what-if-toon@what-if-toon
```

Or copy `skills/what-if-toon` into `~/.claude/skills/`.

Then ask for a video, for example: "Make a What-If video: what if you could pause time for
10 seconds a day?"

## Code-drawn keyframes (`pebble/`)

The Pebble cast is drawn in code (`pebble/pebble.mjs`), so every character looks identical in
every shot; expressions and poses are parameters. `pebble/shots.mjs` composes scenes.

Render PNGs (needs Node and Playwright with Chromium):

```bash
node pebble/render.mjs out
```

Pass shot names after the folder to render only those, e.g. `node pebble/render.mjs out shot-17-bathroom-door`.

## Code-drawn clips

Each shot in `pebble/shots.mjs` is a function of time, and `TIMING` gives its start and length
in the narration. Render MP4 clips (1920×1080, 30 fps) with the matching narration under each,
plus a preview reel:

```bash
node pebble/animate.mjs clips --audio path/to/narration.mp3
```

Leave out `--audio` for silent clips; add shot names to render only those.

## Code-drawn full film

`pebble/film/` builds a whole video from code. `kit.mjs` holds reusable sets (bedroom, hallway,
bathroom, city, lake, river, explainer grid…) and graphics (stat cards, pop-in titles, map pins,
the wristband timer). `film001.mjs` is the 84-shot film for test 001; each shot is placed at its
transcript time and moved onto the real audio clock with `alignment.json`.

```bash
# re-time the transcript against the audio (silence detection)
python3 pebble/align.py narration.mp3 tests/001-tomorrow-morning/transcript.txt tests/001-tomorrow-morning/alignment.json
# one still per shot, for checking
node pebble/film/render-film.mjs --stills stills
# the full MP4 with narration (4 parallel workers)
node pebble/film/render-film.mjs tests/001-tomorrow-morning/film/tomorrow-morning-full.mp4 --audio narration.mp3 --workers 4
```

Run with `NODE_PATH=$(npm root -g)` if Playwright is installed globally.

### Music and sound effects

`pebble/film/audio_kit.py` synthesizes everything in code (numpy/scipy, no sample library):
pads, plucks, bass, bells and drums for the score; about 40 effects (whooshes, pops, door
slams, splashes, bubbles, heartbeats, ticks, sirens, record scratch, sparkles…); and ambience
beds (stream, underwater, shower, wind, city, waterfall). `sound001.py` holds film 001's cue
sheet and a nine-section score that follows the story. It ducks the music under the voice,
normalizes the mix to −14 LUFS, and muxes it onto the rendered picture without re-encoding it:

```bash
pip install numpy scipy
python3 pebble/film/sound001.py narration.mp3 picture.mp4 final.mp4 [--stems stems/]
```

## Lantern puppets (`lantern/`)

Code-drawn shadow puppets for the three-kingdoms-shadow skill. `lantern.mjs` holds the puppet
rig (carved see-through panels, pinned joints, opera face paint, swappable headgear and
weapons), the cast from the puppet bible, crowd extras, the lit stage with six light moods, and
captions, name cards and act cards. `scenes.mjs` has the style tests.

**Walking** follows `references/motion-physics.md`: the gait is driven by distance, not time.
`walkPose(dist, gait)` plants each ankle at a fixed stage position for its whole stance, swings the
other foot in an arc to the next plant, and solves both legs with 2-bone IK (hip → knee → ankle).
The hip bob follows from the stance leg's reach. `walkDistance(t, {dur, dist, gait})` eases in and
out and stops on a stride boundary, so a walk always ends with both feet down. Gaits: `walk`,
`stride` (heroic), `stomp` (Zhang Fei), `shuffle` (eunuchs, the old). Pass the pose to
`puppet(c, {x: x0 + scale * dist, pose})`.

**Animals, harness and carts** (`mount.mjs`). The mechanical chain is one-way and unbroken:
distance → each animal's gait → harness point → cart → wheel.
- **Animals.** `horse(coat, {dist, gait, rider, harness})` draws a horse, mule (`'mule'`) or ox (`'ox'`). Hooves are planted through each stance (4-beat `walk`, diagonal `trot`) with 2-bone IK legs. Leg reach sets the shoulder and hip heights, which set the body pitch.
- **Riders** are parented to the saddle. Reins run hand → bit with a fixed length, so they sag and tighten as the head nods but never stretch.
- **Carts.** `carriage(type, {dist, driver, passenger, crew})` builds the animal team, harness and cart as one rig. Seven types each have a job:
  - `official`: officials and envoys.
  - `war`: four horses on one pole.
  - `canopy`: the Emperor's procession.
  - `covered`: families, pulled by a mule on horizontal shafts through the saddle tugs.
  - `palace`: court ladies.
  - `cage`: prisoners, pulled by an ox.
  - `ox`: supplies.
- **Harness.** Each hitch is drawn: yoke saddle and lashing, yoke bar and pole, tug loops with breast collar and breeching, or an ox neck yoke. The cart's axle and pitch are solved from that hitch point and the rigid shaft length; the wheel turns by axle travel ÷ radius.
- **Drivers** sit in the box, stand in the chariot, or perch on the shaft. Their reins run hand → terret ring → bit.
- **Proof.** `node lantern/gates.mjs` measures every rig at each gait over a full eased journey: 0 hoof skate, 0 hooves off the ground, no over-reaching legs, 0 shaft-to-hitch gap, 0 wheel slip, 0 rein-end error, no rein stretch.

**World** (`world.mjs`).
- **Depth.** The painted scenery is layered with parallax: fixed sky and parchment, far hills (light, soft), mid hills, near bank (dark, ink edge), roadside trees, the floor, then dark foreground grass and stones. `frame({mood, cam, layers})` composes the layers under one camera.
- **Shots.** `shotCam('wide'|'medium'|'close', subject)` frames the subject at 36% / 60% / 70% of the frame height. `track()` follows a moving subject with a lagged mean; `camBlend()` pushes in, easing in log-zoom.
- **Atmosphere.** Wind blows a breeze with irregular gusts. Petals fall at three depths, each with its own speed, drift, flutter and size. The lamp flickers (±5%). Set pieces cast soft shadows.

**Scene Intelligence** (`intel.mjs`) turns a one-line shot into a plan with seven parts: characters, objects, relationships, physics, camera, environment and validation. It builds the scene from that plan and measures it:
```bash
node lantern/intel.mjs "Guan Yu riding toward the Peach Garden" --render --still 0.5,7,11
```
For riding, it adds a horse, keeps the rider on the saddle, puts the reins in the hand, drives the gait from distance, keeps the hooves on the floor, tracks with the camera, then pushes in to medium and to a close-up at the garden gate. It writes [the plan and gate report](lantern/samples/intel/guan-yu-riding-toward-the-peach-garden.plan.md) and [the clip](lantern/samples/intel/guan-yu-riding-toward-the-peach-garden.mp4).

**Before rendering.** `intel.mjs` runs: plan → relationship graph → build → motion gates → graph check → visual quality gate → render.
- **Relationship graph** (`graph.mjs`). Who rides, holds or carries what; reins to the bit; hooves on the floor; travel along the road; each set piece's depth band and its place behind the rider. Every edge is measured on every frame.
- **Occlusion priority** (`occlusion.mjs`). The order is: face, then hands and props, then mount or vehicle, then supporting characters, then decoration. Decoration fades where it would hide the face or hands. [Branch stress test](lantern/samples/intel/guan-yu-riding-toward-the-peach-garden-occlusion-t11.png): the face goes from 64% hidden (raw) to 8% (resolved).
- **Visual quality gate** (`quality.mjs`). Eight measured questions: recognizable faces, connected rigs, grounded hooves and wheels, attached weapons, important actions not hidden, consistent scales, no unintended rods, composition right for the shot size. A failing scene is not rendered.

**Transitions** (`transitions.mjs`):
- Screen slide, with a carved seam post, for journeys.
- Ink bloom for dramatic turns.
- Lantern fade, where the lamp gutters to an ember and relights in the next mood, for time and emotion.

`reel()` joins scenes, and both keep moving through the transition. See the [demo reel](lantern/samples/transitions/transitions-reel.mp4).

**Trees** (`trees.mjs`) are carved set pieces. The peach comes in four forms (`round`, `tall`,
`wide`, `young`) and four bloom stages (`bud`, `full`, `fall`, `bare`). There are also a swaying
willow, a pine with tiered needle pads, and a bamboo grove. Every tree is seeded, so no two repeat.

**Captions are off by default.** Add `--captions` to `render.mjs` or `animate.mjs` to show them.

**Stage modes.** Cinematic is the default: no control rods anywhere, while joints, rivets, reins and
shafts stay. Add `--theater` for Traditional Theater sequences, where the rods are shown.

**Design previews vs. story scenes.** `scenes.mjs` holds story-scene tests only: correctly scaled,
grounded, and in Cinematic mode. `previews.mjs` holds the design sheets: enlarged cast, horses,
carriage and tree, with rods and QA overlays. They render in Theater mode, and each sheet carries
a "Design preview · not for episodes" plaque.

```bash
node lantern/render.mjs lantern/samples                     # story-scene test frames
node lantern/render.mjs --previews lantern/samples/previews # design previews
node lantern/animate.mjs lantern/samples/oath-motion-test.mp4
node lantern/animate.mjs lantern/samples/walk-motion-test.mp4 walk
node lantern/animate.mjs lantern/samples/road-motion-test.mp4 road
node lantern/gates.mjs                                     # motion + gait gates for every rig
node lantern/transitions.mjs lantern/samples/transitions/transitions-reel.mp4
```

Previews: [cast sheet](lantern/samples/previews/cast-sheet.png), [carts](lantern/samples/previews/carts-sheet.png), [draught animals and harness](lantern/samples/previews/mounts-sheet.png),
[peach trees](lantern/samples/previews/trees-peach.png), [willow, pine, bamboo](lantern/samples/previews/trees-species.png),
[walk QA](lantern/samples/previews/qa-walk-contacts.png) (cyan = planted feet).

Scenes: [oath medium](lantern/samples/test-oath-medium.png),
[Guan Yu close-up](lantern/samples/test-guanyu-closeup.png), [court wide](lantern/samples/test-court-wide.png),
[fire rebellion](lantern/samples/test-fire-rebellion.png), [oath motion test](lantern/samples/oath-motion-test.mp4),
[walk motion test](lantern/samples/walk-motion-test.mp4),
[road: Guan Yu escorts a covered cart](lantern/samples/test-road-horses.png), [road motion test](lantern/samples/road-motion-test.mp4) (tracking camera, parallax, wind).
