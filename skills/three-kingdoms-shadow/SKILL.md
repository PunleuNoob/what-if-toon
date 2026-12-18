---
name: three-kingdoms-shadow
description: Plan, write and produce Three Kingdoms (Romance of the Three Kingdoms) history episodes in the house style "Lantern", a backlit Chinese shadow-puppet theater on a glowing paper screen. Use when the user asks for a Three Kingdoms episode, chapter script, shot list, puppet or set design, keyframe or video prompts, narration, thumbnail, or any video "in the shadow-puppet style" or "in the Lantern style", including other Chinese history and legend stories told this way.
---

# Three Kingdoms — house style "Lantern"

A narrated retelling of the Three Kingdoms performed as **shadow-puppet theater (皮影戏)**: flat,
finely carved puppets on rods, pressed against a paper screen lit from behind by a warm lamp.
The art form's origin legends go back to the Han dynasty, the era where this story begins, so the
look itself tells viewers "an old Chinese tale is being performed for you".

This style was chosen over the ink-and-paper-cutout test (Dec 2026) because it is rooted in the
story's culture, holds up over long episodes, scales to armies and battles, and stands out among
history-animation channels. It keeps that test's best idea, **lighting moods**, and fixes the
first test episode's weak points: figures too small, one monotone amber, no close-ups.

Read before working:
- `references/puppet-bible.md` before designing or prompting any character;
- `references/stage-library.md` before building any set, battle or graphic;
- `references/scene-intelligence.md` before planning any shot: the seven analyses and inference rules;
- `references/motion-physics.md` before animating anything that moves (walks, horses, carts, props);
- `references/caption-design.md` before placing any caption or on-screen text.

Repeat the locked descriptions verbatim in every image/video prompt so puppets stay identical across shots.

## Workflow

1. **Chapter pick**: one episode covers one novel chapter or one self-contained arc
   (e.g. Ch. 1 The Peach Garden Oath). Note where the novel (*Romance*, 14th c.) differs from the
   history (*Records of the Three Kingdoms*, 3rd c.); see *Story rules*.
2. **Script**: third person, past tense, storyteller voice. ~140 words/min. A 10-min
   episode ≈ 1,400 words ≈ 120–160 shots (longer holds than a What-If video: 3–6 s).
3. **Shot list**: table `# | time | narration | shot size | puppets + action | stage/set | light mood | caption/card | SFX`.
   Every scene gets at least one wide shot, one medium shot and one close-up (see *Shot grammar*).
4. **Puppets and sets**: build or prompt from the bibles; reuse, never redesign mid-series.
5. **Keyframes → motion**: run the **Scene Intelligence** analysis on every shot line first
   (characters, objects, relationships, physics, camera, environment, validation; see
   `references/scene-intelligence.md`). It yields the **motion contract** for every moving object
   (driver, attachments, path, ground contacts, speed; see `references/motion-physics.md`). Then animate.
   Puppets move like puppets (see *Motion rules*). Code-drawn (SVG + Playwright,
   in `lantern/`) or image-to-video tools both work; keep the same reference sheet every time.
   The code puppets live in `lantern/` of the what-if-toon repo:
   - `lantern.mjs`: rig, cast, stage, cards, walk cycle.
   - `mount.mjs`: horse, mule and ox; riders; seven cart types with harness, teams and reins.
   - `trees.mjs`: peach in four forms and four bloom stages, willow, pine, bamboo.
   - `world.mjs`: depth layers and parallax, the shot camera, wind, petals, lamp flicker and soft shadows.
   - `intel.mjs`: Scene Intelligence (plan → graph → build → gates → quality gate → render).
   - `graph.mjs`, `occlusion.mjs`, `quality.mjs`: relationship graph, occlusion priority, visual quality gate.
   - `transitions.mjs`: screen slide, ink bloom, lantern fade.
   - `gates.mjs`: motion and gait gates for every rig.
   - `clip.mjs`: MP4 and still rendering.
6. **Narration**: one continuous storyteller track (see *Sound*). Named characters may get short
   voiced lines, always introduced by the narrator.
7. **Assemble**: cut to the narration; captions, act cards, map cards, SFX, music. 16:9 1080p,
   plus a 9:16 Short of the episode's strongest 30–45 s moment.
8. **Thumbnail** (see *Thumbnail formula*).

Tool-agnostic. If vidIQ / ElevenLabs / Runway / Remotion tools are available, use them; always
quote credit costs and wait for a yes before spending.

## Story rules

- **Cold open (0:00–0:20)**: the episode's most dramatic image first (the oath, a duel, a fire),
  one line of narration, then the title card. Promise what the viewer will see.
- **Three acts per episode**, each opened by an act card ("Act I — An Empire Cracks").
  Act I: the world and the problem. Act II: the heroes act; things escalate. Act III: the payoff
  plus a hook into the next episode ("But in the capital, a eunuch was already plotting…").
- **One clear protagonist per scene.** Introduce every named character with a *name card* the first
  time (name in English + Chinese characters + one-word role: "Zhang Fei 张飞 — the butcher").
  Never more than three new names in one minute.
- **Novel vs. history**: when the famous version is from the novel, say so in one light line
  ("Legend says…", "In the novel…"). Never present invented details as fact.
- **Numbers on screen**: armies, distances and years appear as cards, rounded ("about 360,000").
- Explain old terms in passing (li ≈ 400–500 m; "Son of Heaven" = the Emperor).

## Shot grammar

Shadow theater is staged side-on, so the camera does the work. Mix sizes in every scene:

| Size | Framing | Use |
|---|---|---|
| **Stage wide** | Whole figure (rider + horse, cart + team) **25–40%** of frame height, ground low in frame | Establish place, crowds, armies, journeys |
| **Medium** | Whole figure **55–65%** of frame height, feet near the frame bottom: little empty sky above heads | Conversations, oaths, arguments, arrivals (default) |
| **Close-up** | Head + upper body (head to waist) fill **70%** of height; carving and painted face readable | Emotion, decisions, reveals, every named-character intro |
| **Insert** | A prop alone: seal, spear, sword, letter, wine jar | Plot objects, weapons, "this matters" beats |
| **Map card** | Parchment map of the Han provinces, armies as puppet tokens/dots | Campaigns, distances, who is where |

- Default hold 3–6 s; action and battle beats 1–2 s.
- Camera moves are slow and smooth: push-in for tension, truck sideways for journeys, rack focus
  between puppet and its shadow. Never handheld shake except impacts (≤ 0.3 s).
- **Tracking**: the camera follows a lagged running mean of the subject (≈ 0.8 s), so it never
  jerks when the horse starts, bobs or stops. A moving subject rides into open frame (lead room ahead).
  Push-ins ease in log-zoom while the new subject glides to the centre. Measured gate: camera
  jerk ≤ 1.2 px/frame².
- **Depth and parallax**: the painted scenery is layered.
  - The sky is fixed, with the lamp and uneven parchment.
  - Far hills (light, soft) move at 0.12 of the camera, mid hills (moderate) at 0.3, the near bank (darker, sharp ink edge) at 0.62.
  - Roadside trees sit at 0.85, puppets and the floor at 1.
  - Dark, sharp foreground grass and stones sit at 1.3.
  - No heavy blur, no 3D: it must still read as painted theater scenery.
- **On a phone the hero must be readable**: no scene stays wide for more than ~8 s of narration.

## Stage modes

Every rig has control rods, but whether they show is a per-sequence choice. The artistic
identity (carved flat puppets, pinned joints, rivets, the lit screen) is the same in both.

| Mode | Rods | Use |
|---|---|---|
| **A · Cinematic** (default) | Hidden: no control rods or strings anywhere | All storytelling. Joints, rivets and articulated movement stay visible; mechanical connections (reins, shafts, held props) stay real; composition comes first |
| **B · Traditional Theater** | Shown: neck and hand rods for puppets, two belly rods for horses, carriage rods | Special sequences: episode intros, a "puppeteer's stage" moment, behind-the-scenes, design previews |

The engine starts in Cinematic (`STAGE.mode`); `--theater` on `render.mjs` / `animate.mjs` switches
a sequence to Theater. Don't mix modes inside one scene.

## Design previews vs. story scenes

Keep the two strictly apart.

- **Design previews** (`lantern/previews.mjs`, `render.mjs --previews`): enlarged characters, horses,
  carriages and set pieces with their construction details (rods, rivets, pivots, QA overlays such
  as planted-foot marks). Each sheet carries a "Design preview · not for episodes" plaque.
- **Story scenes** (`lantern/scenes.mjs`): only puppets and objects that take part in the shot,
  at the scale the shot size calls for, standing on the scene's ground line. No reference puppets,
  no enlarged models, no labels, no QA marks, no floating pieces.
- Never cut a preview frame into an episode. If a shot needs a bigger puppet, change the camera
  (push-in, close-up), not the puppet's scale against its scene partners.

## Scene Intelligence

Every shot line is analyzed before it is animated (`references/scene-intelligence.md`,
`lantern/intel.mjs`). "Guan Yu riding toward the Peach Garden" automatically means:
- Guan Yu needs a horse, and his hip stays on its saddle.
- His hand holds the reins, and the reins end at the bit.
- The horse's legs animate from distance travelled, and the hooves touch the floor.
- He slows and stops at the garden.
- The camera tracks the horse smoothly, then pushes in to medium and to a close-up.
- The set is the Peach Garden (*oath* light, petals in the wind).

The plan, its seven sections and the measured gates are written to a `.plan.md` next to the render.
Relationships beat body realism: **a correct mechanical connection matters more than a realistic
body movement**.

The pipeline is fixed: **plan → relationship graph → build → motion gates → graph check → visual
quality gate → render**. A scene that fails any gate is not rendered.

- **Scene Relationship Graph** (`lantern/graph.mjs`). Before drawing, write the scene as nodes and
  edges, for example:
  - *Guan Yu rides the horse*, and *Guan Yu's hands hold the reins*.
  - *The reins connect to the bit*, and *Guan Yu carries the Green Dragon Crescent Blade*.
  - *The hooves contact the floor*, and *the horse moves along the road*.
  - *The willow belongs to the background*, and *the peach trees stand behind the horse*.
  The builder reads the graph, and every edge is measured on every frame, so the relationships stay
  the same from the first frame to the last.
- **Occlusion priority** (`lantern/occlusion.mjs`). Each priority level has a limit on how much of
  it may be covered, and on what decoration does when it crosses it:

  | Priority | What | May be covered | Decoration that crosses it |
  |---|---|---|---|
  | 1 | The main character's face | ≤ 10% | Fades to 12% |
  | 2 | Their hands and important props | ≤ 30% | Fades to 40% |
  | 3 | The animal or vehicle in the action | ≤ 60% | Hooves in contact thin the grass over them |
  | 4 | Supporting characters | ≤ 85% | — |
  | 5 | Environmental decoration | Anything | — |

  Peach blossoms may pass in front of a horse, but never hide Guan Yu's face in an important shot.
- **Visual quality gate** (`lantern/quality.mjs`). Before rendering it asks eight questions on every
  frame, and each is answered by a measurement:
  1. Are the characters recognizable?
  2. Are vehicles and mounts connected?
  3. Do hooves and wheels touch the ground?
  4. Are weapons attached?
  5. Is a foreground object hiding the action?
  6. Are the scales consistent?
  7. Are there unintended rods?
  8. Is the composition right for the shot size?

## Environment (alive, never busy)

- **Petals**: each has its own fall speed, side drift, flutter and size, at three depths. All are
  carried by the same wind, so they are never synchronized.
- **Wind**: a light breeze with occasional gusts (about every 4–7 s). Gusts bend the foreground
  grass, sway willows and trees, fly the banners and swing the canopy tassels.
- **Lamp**: subtle flicker (±5%) of the lamp glow; the parchment is never lit flat.
- **Shadows**: trees, gates and carts cast soft shadows on the screen, pushed away from the lamp.
  Hooves and wheels get soft contact shadows on the floor.

## Motion rules (puppet physics)

- Puppets are **flat** and always in profile or ¾ profile; they turn around by flipping, with a quick
  1–2-frame squash, never by rotating in 3D.
- Joints (shoulder, elbow, wrist, hip, knee, neck) are pinned: limbs swing on arcs with a slight lag
  and overshoot, like a rod pulling them. Walks are a stylized glide with a gentle bob and leg
  swing, but the planted foot must not visibly skate.
- **Causal physics**: nothing moves without a driver. Carts and carriages are pulled by a visible
  (or already established) horse or person, stay hitched, and their wheels turn by distance / radius.
  - Shafts end at a named harness point: a yoke saddle, the saddle tugs or a neck yoke.
  - Reins run from the hand through the terret ring to the bit, with a fixed length (sag, never stretch).
  - Each cart type has its job (official, war, canopy, covered, palace, cage, ox); see `puppet-bible.md`.
  Held props follow the hand; riders follow the mount. Full rules and validation gates:
  `references/motion-physics.md`.
- Faces do not animate. Emotion comes from **posture** (head tilt, bow, arm thrust), **light**
  (flare, dimming, color shift) and **shadow** (a puppet's shadow growing huge behind it = menace).
- Puppets may press closer to the screen (sharp, bright) or drift back (softer, larger, dimmer
  shadow); use this for focus and for ghosts, memories and dreams.
- **Knees**: every main character's leg is jointed (thigh → knee rivet → shin → boot). Poses
  `kneel` (one knee), `kneelBoth`, `kowtow`, `sitHeels` (跪坐, the Han way of sitting on a mat),
  `sitStool` (with `seatY`) and `crouch` drop the body until the lowest knee or boot rests on the
  floor. The robe hem never passes through the floor, and on seated poses it drapes over the thigh.
  `blendPose('stand', 'kneelBoth', k)` bends the knee through, for kneeling down and rising.
- **Puppet physics** (rules and gates in `references/motion-physics.md`):
  - **Foot locking.** A planted foot never slides. Gaits are driven by distance; stances use `plant` so stepping
    into a guard or lunge moves the body, not the planted boot.
  - **Joint limits.** Shoulders, elbows, hips, knees and neck stay in range (no backward knees, no forearm
    through the trunk); the gates check every pose for every cast member.
  - **Weight transfer.** Walking hips lean slightly over the loaded foot; `lunge` and `fightReady` carry the
    hips toward the front foot (`weight`).
  - **Secondary motion.** Pass `sec: secondary(c, sample, t)` to `puppet()` so beards, hat tails, wide
    sleeves, robe hems and weapons trail the body a moment and settle. Keep it restrained: a few degrees.
    Riders get it too: pass `t` and `motion` to `horse()`.
  - **Transitions and silhouettes.** `node lantern/posetest.mjs --silhouettes sheet.png` runs every pose
    Idle → Pose → Idle, the related chains (Ready → Lunge → Recover, …), jumps and the black-silhouette
    comparison; the gates include the summary. A new pose must pass before it is used.
- **Natural poses and gaits**: greetings (`salute` 拱手, `bowGong`, `beckon`), feelings (`think`,
  `grief`, `laugh`, `rage`, `shade`, `handsBehind`), fighting (`fightReady`, `lunge`, `stagger`),
  ground (`squat`, `sitCross` with its crossed-leg rig, `sitGround`), air (`jumpPose(u)`: anticipation,
  takeoff, airborne, landing) and lying (`fallen`, `prone`). Layer feelings with `EMOTIONS` (`angry`,
  `grieving`, `confident`, `afraid`, `exhausted`) on any base, action, gait or rider pose
  (`composePose`, `withEmotion`, `walkPose(d, gait, base, emotion)`). Gaits
  from slow to fast: `shuffle`, `sneak`, `stroll`, `walk`, `march`, `stomp`, `brisk`, `jog`, `run`,
  `sprint`. Pick the gait from the character and the moment, not one walk for everyone. Runs have
  a flight phase and pumping arms; falls accelerate (k²). Tables in `references/puppet-bible.md`.
- **Horses** (`lantern/mount.mjs`; gates in `node lantern/gates.mjs`):
  - **Standing.** The far legs stand a little off the near ones, so all four legs read in profile.
  - **Legs.** The walk is a lateral sequence (LH → LF → RH → RF, a quarter stride apart) and the trot
    lands in diagonal pairs. At least two hooves are on the ground at all times, and stance hooves
    are planted.
  - **Speed.** The ground speed is constant with distance.
  - **Neck.** The neck dips twice per stride, scaled by speed. At rest the horse breathes.
  - **Tail.** The tail is a 4-segment chain: it follows through behind the stride, streams back with
    speed, sways in the wind, and swishes now and then at rest.
  - **Rider.** The rider's torso counter-rotates 60% of the horse's pitch and leans back when braking.
  - **Bounce.** The withers rise and fall ≤ 3% at a walk and ≤ 5% at a trot: theatrical, never bouncy.

## Transitions (`lantern/transitions.mjs`)

Both scenes keep moving through a transition; nothing freezes.

| Transition | What happens | Use for |
|---|---|---|
| **Screen slide** | The painted screen slides sideways behind a carved wooden seam post, and the next place comes in | Journeys, travel between places |
| **Ink bloom** | A drop of dark ink spreads over the parchment, floods it, and then clears from the centre onto the next scene | Dramatic story turns, omens, a battle begins |
| **Lantern fade** | The backlight gutters and dims to an ember, whose glow shifts to the next light mood, and the next scene relights from it | Time passing, night falling, deaths, grief, memory |

`reel([{ scene, dur }, { transition: 'slide' | 'ink' | 'lantern', dur }, …])` joins scenes into one clip.

## Light moods (the color system)

One lamp behind the screen sets the mood. Change it with the story, never at random.
Full values in `references/stage-library.md`.

| Mood | Lamp | Use |
|---|---|---|
| **Amber** (default) | warm gold glow, sepia screen | Everyday life, travel, narration |
| **Court** | pale gold with cold edges, lattice shadows | Palace, eunuchs, intrigue |
| **Night** | deep indigo screen, small warm lanterns | Plots, escapes, camps |
| **Fire** | red-orange flicker, smoke shadows | Battles, rebellion, burning cities |
| **Omen** | sickly green-grey, slow pulse | Portents, plague, the dying dynasty |
| **Oath / triumph** | bright white-gold bloom, peach petals | Vows, victories, heroes' big moments |

## On-screen text

- **Captions are OFF by default.** Do not put narration captions on scenes unless the user asks
  for them for that video (the engine's `TEXT.captions` is false; `--captions` turns them on).
  Name cards, act cards, number cards and map labels are not captions and stay on.
- **When captions are on** (default preset *Imperial Chronicle*): bottom center in a dark wood frame `#2B1A0E`
  at ~90% opacity with a thin gold border `#C9A24A`, warm ivory text `#F3E4C5` in Cormorant Garamond
  SemiBold at **≥ 44 px on 1080p**, max 2 lines of ≤ 52 characters, the 说 seal on the left in its
  own reserved width. At least 60 px from the bottom edge; never over the hero's feet, wheels or
  hitch. Fade 120–200 ms; no bounce or karaoke. Cue to spoken phrases (1–6 s each).
  Alternatives (*Traditional Scroll*, *Minimal Cinematic*), 9:16 layout and QA:
  `references/caption-design.md`.
- **Act cards**: lower-left wooden plaque, small italic "Act I" above a large title.
- **Name cards**: red seal stamp with the Chinese name + English name and role beside it.
- **Map cards**: parchment, ink rivers, red seal for the protagonist's side, black for enemies.

## Sound

- **Narrator**: calm, warm, older storyteller; measured (~140 wpm); pauses before reveals.
- **Music**: Chinese traditional palette, kept original: guzheng and pipa plucks, erhu for
  sorrow, dizi flute for journeys, large drums (tanggu) and gongs for war. Duck 10 dB under voice.
- **SFX**: rod clicks and paper rustle on puppet entrances, wood clacks (bangzi) on act cards,
  gong on deaths and big reveals, crowd murmur for armies, horse whinnies, steel rings for weapons,
  lamp whoosh on blow-out transitions.
- Loudness −14 LUFS, peaks ≤ −1 dBTP.

## Thumbnail formula

- One hero puppet in close-up, 60% of the frame, against a strong lamp glow (light mood of the
  episode); its shadow enlarged behind it for drama.
- 2–4 words in bold serif, cream with dark outline, one key word in seal red `#B3261E`.
  ("THE OATH THAT SHOOK CHINA", "3 BROTHERS. 1 VOW.")
- A red seal stamp with the episode number in a corner. No clutter, no third face.

## Originality

Shadow puppetry is a public folk art; the *Romance of the Three Kingdoms* is public domain. Keep
everything else ours: our own puppet carvings, our palette and stage frame, our captions and music.
Do not copy another channel's puppets, layouts or title graphics, game art (e.g. *Dynasty
Warriors*, *Total War*), or film/TV costume designs.

## Checklist before delivery

- [ ] Cold open shows the episode's biggest image in the first 5 s
- [ ] Every named character has a name card on first appearance; ≤ 3 new names per minute
- [ ] Each scene has wide + medium + close-up; no wide shot held > 8 s
- [ ] Puppets match `puppet-bible.md` (colors, face paint, headgear, weapon) in every shot
- [ ] Light mood changes follow the story beats
- [ ] No narration captions unless the user asked for them. If on: readable on a phone (≥ 44 px, ≤ 2 lines), ≥ 60 px from the edge, checked in all
      light moods and in the 9:16 crop; Chinese glyphs present in the font (no silent fallback)
- [ ] Stage mode chosen per sequence: Cinematic (no rods) unless a Theater sequence was planned
- [ ] No design-preview material in the cut: no plaques, labels, QA marks, enlarged or floating puppets
- [ ] Every shot has a Scene Intelligence plan; its gates pass (`node lantern/intel.mjs "<shot>"`)
- [ ] The relationship graph holds on every frame (attachments, contact, depth bands, draw order)
- [ ] The visual quality gate passes: faces recognizable and ≤ 10% covered, hands and props ≤ 30%,
      weapons attached, consistent scales, no unintended rods, composition right for the shot size
- [ ] Transitions match their purpose: slide for journeys, ink for drama, lantern fade for time and emotion
- [ ] Shot sizes hit their range: wide 25–40%, medium 55–65%, close-up 70% (no tall empty skies in mediums)
- [ ] Depth layers and parallax read as painted scenery; wind, petals and lamp are alive but never busy
- [ ] Every moving object passes the motion gates in `motion-physics.md` (causality, connection,
      rolling, contact, continuity, puppet style) on start / ¼ / ½ / ¾ / end frames
- [ ] Novel-vs-history flagged where it matters
- [ ] Narration −14 LUFS mix, music ducked, SFX on entrances, cards and impacts
- [ ] Ending hooks the next episode; 9:16 Short cut exported
