# Motion and physics bible — "Lantern" style (V2)

## Principle
Use **causal stylized physics**: a shadow puppet is theatrical, but visible mechanical relationships must be believable. Do not require a heavy rigid-body engine for ordinary 2D shots. Preserve flat profiles, pinned joints and deliberate puppet timing; control rods appear only in Traditional Theater mode.

## Before animation: build a motion contract
For every moving object record: `id`, `driver`, `parent/attachments`, `world path`, `ground/contact points`, `dimensions`, `speed`, `timing`, and `visibility`.
- Driver can be horse, human, gravity, wind, impact, or explicitly magical/narrative. Never default to unexplained translation.
- For each carriage, identify the horse or puller, shafts/pole, harness connection, axle, wheel centers and stage contact.
- If a driver is offscreen, establish it in a preceding shot and keep the connection plausible. A stationary parked cart may have no driver.

## Horse-drawn carriage rig
1. Create one vehicle group with body, axle, two or more wheels as appropriate, and hitch anchors. Keep the horse as a separately articulated group.
2. Connect horse harness anchor to carriage hitch with visible shafts/traces. Preserve attachment distance within a small visual tolerance through the shot; no disconnected floating lines.
3. Drive the horse's root position along the path; calculate carriage position from the hitch constraint and fixed separation. Do not animate carriage translation independently.
4. Wheel angle in radians is `theta = theta0 + distance_traveled / wheel_radius` (reverse sign if the drawing coordinate system requires it). Use wheel-center travel, not elapsed time alone.
5. Tie horse gait phase to travel distance. Hooves alternately plant and lift; no obvious backward foot skating during stance.
6. Apply small, damped body bob and pitch to the carriage, keeping wheels grounded and harness endpoints connected. Avoid excessive bounce.
7. During acceleration and braking, ease the speed curve; do not snap the horse, harness or carriage to different velocities.
8. If wheels are decorative and do not rotate, do not show the carriage traveling in a close or medium shot.

## Harness and hitch (as built in `lantern/mount.mjs`)
| Hitch | Animal anchor | Cart side | Used by |
|---|---|---|---|
| **Yoke** | Yoke saddle (轭) straddling the withers, terret ring on top; throat and breast straps | Two curved shafts rise to the yoke and are lashed to it; breast-strap trace to the near shaft | `official` |
| **Pole** | Yoke saddles on the centre pair, a yoke bar (衡) across them | One pole pinned at the bar's middle; outer horses pull on traces to the box | `war`, `canopy` |
| **Tug** | Saddle pad with girth; a leather tug loop at the barrel side; breast collar; breeching round the rump | Horizontal shafts pass through the tugs; collar trace to the shaft tip; breeching strap to the shaft | `covered`, `palace` |
| **Neck** | Ox neck yoke ahead of the hump, bow under the throat; nose ring | Two shafts rise to the yoke ends, lashed; lead rope hand → nose ring | `cage`, `ox` |

The solve is one way: distance → animals → hitch point → cart (axle and pitch from the rigid shaft
length) → wheel angle. Drivers and passengers are parented to the cart (seat, shaft or bed).
Teams share one distance; each animal has its own gait phase and depth offset.
Run `node lantern/gates.mjs` for numeric proof over a full eased journey.

## Human carts and other interactions
- Pushers: palms must meet the cart handles; body leans into the direction of force.
- Pullers: hands or harness must connect to the pole; body leads the cart.
- Riders: body follows mount translation and controlled bob; hands stay on reins where depicted.
- Weapons and held props: use parented attachment transforms until visibly released.
- Falls: pivot around support/contact before dropping; avoid passing through the stage.

## Shot grammar and camera
- First establish a complete vehicle + pulling mechanism in a wide or medium shot; close-ups may crop the mechanism after it is established.
- Camera pan, parallax and backdrop slide must not create contradictory world-space motion.
- For crowded scenes, prioritize correctness of foreground mechanical relationships; background silhouettes can use simplified loops.

## Validation gates (must pass before render)
1. **Causality:** every moving cart/carriage has a visible or previously established driver, or an explicit story exception.
2. **Connection:** hitch, shafts, reins and handholds remain attached frame-to-frame.
3. **Rolling:** when wheel radius is `r`, angular change agrees with travel distance `d` via `d/r`; no wheel slide.
4. **Contact:** wheels, hooves and planted feet meet ground; no visible sinking/floating.
5. **Continuity:** vehicle size, orientation, horse identity and travel direction persist across cuts.
6. **Puppet style:** flat silhouettes, articulated rivets and intentionally theatrical movement remain intact; no rods in Cinematic mode, rods attached to neck/hands/body in Theater mode.
8. **Scene, not preview:** only participating puppets and objects at shot scale on the ground line; no preview plaques, labels or QA marks.
7. **Preview:** inspect start, quarter, middle, three-quarter and end frames, plus the entire short motion clip; fix defects before final export.
9. **Reins:** every rein starts in a hand and ends at a bit (through the terret ring for driven carts); its length is fixed, so it may sag or go taut but never stretch.
10. **Teams:** every animal of a team plants its own hooves (zero skate) at the shared distance, out of step with its neighbours; the pole/shafts follow the hitched animals only.
11. **Camera:** tracking has no jerk (≤ 1.2 px/frame² at the frame centre); shot sizes stay in range on hold frames (wide 25–40%, medium 55–65%, close-up 66–74%); the tracked subject never leaves a wide or medium frame.

## Human gaits (gait quality gates)

`walkPose(dist, gait)` drives the feet from distance travelled: a stance foot keeps one world x, the swing
foot arcs to the next plant, the hips ride the stance leg (inverted pendulum). Runs (`duty` < 0.5) add a
flight parabola, a dip as the landing leg loads (`comp`) and a heel kick in the swing. A swinging foot
coming down in front also limits the hip height, so the hips settle onto it with no pop at heel strike.

`node lantern/gates.mjs` checks every human gait over three cycles:

| Check | Limit |
|---|---|
| Over-reach (hip → target ankle longer than the leg) | ≤ 0.5 units |
| Pop (hip height change per unit travelled) | ≤ 2 |
| Airborne share | walks 0%; jog / run / sprint 5–45% |
| Arm phase at a near-foot contact | near arm behind the far arm |

Cadence for natural speed (cycles of two steps per second): shuffle 1.1, sneak 0.7, stroll 0.8, walk 1.0,
march 1.0, brisk 1.05, jog 1.3, run 1.45, sprint 1.6. Test clip: `node lantern/animate.mjs out.mp4 gaits`.

## Puppet physics (`lantern/lantern.mjs`, gates in `node lantern/gates.mjs`)

**1. Foot locking.** A planted foot keeps its world position until it lifts for the next step.
- Gaits: feet are driven by distance travelled, and every reach is measured from that leg's own hip pivot
  (8 units either side of the centre, turned by the lean), so the IK never has to clamp a planted foot.
- Poses: `plant: 'far' | 'near'` keeps that boot where it stands in the standing pose. Stepping into a guard
  or a lunge moves the body, not the planted boot. A planted stance also puts both boots flat on the floor.
- Gate: rendered ankles in the walk test drift ≤ 0.5 px during each stance (measured 0.000 px); the planted
  foot through Guan Yu's stand → guard → lunge blends drifts ≤ 0.5 px (0.000 px).

**2. Joint limits** (`JOINT_LIMITS`, degrees):

| Joint | Range | Meaning |
|---|---|---|
| Waist | −20 … 70 | chest, arms and head turn at the belt (`pose.waist`), + = forward: bows |
| Neck | −30 … 40 | head tilt, + = chin down |
| Shoulder | −75 … 175 | upper arm from straight down, + forward |
| Elbow | −4 … 160 | forearm bends forward only |
| Hip | −60 … 120 | thigh from straight down, relative to the torso |
| Knee | −176 … 2 | shin bends backward only; no hyperextension |

`jointViolations(pose, character)` also rejects a forearm that would have to cross the whole trunk (near
elbow behind the back with the hand past the chest, or the far arm the other way). `puppet()` clamps with
`limitPose()` as a safety net. The gate requires zero violations for every authored pose × every cast
member and every gait frame.

**3. Weight transfer.**
- Walking: the hips lean over the loaded foot (`weightShift`, factor `WEIGHT_K` 0.04). In double support the
  load passes smoothly from the trailing foot to the leading one; in a run's flight the hips travel from the
  last support to the next. The feet stay locked; the IK legs absorb the shift. Gate: hip speed varies ≤ 25%
  at cruise (measured ±21%).
- Stances: `weight` (units, + forward) carries the hips toward the front foot with both feet locked; the legs
  are re-solved and the hips drop if the back leg would over-reach. `lunge` uses 14, `fightReady` 10. Gate:
  lunge hips ≥ 55% of the way from the back foot to the front foot.

**4. Secondary motion** (`secondary(c, sample, t)` → `puppet(c, { sec })`). Each part follows its anchor
through a damped spring started 1.4 s back, so it trails a moment behind the body and settles when it stops.
All channels are soft-clamped so the puppets keep their carved, handmade look:

| Part | Anchor | Spring | Clamp |
|---|---|---|---|
| Beard | chin (+ head turn) | 1.5 Hz, ζ 0.42 | 7° |
| Headwear tails, ribbons, plume, crown strings | crown of the head | 1.7 Hz, ζ 0.38 | 9° |
| Wide sleeve cuffs | each hand | 2.2 Hz, ζ 0.36 | 12 units |
| Robe hem | hips | 2.0 Hz, ζ 0.5 | 8 units |
| Held weapon | near hand | 3.2 Hz, ζ 0.6 | 4° |

`sample(tt)` returns `{ x, scale, pose, flip }` for any time, so a scene passes the same functions it already
uses to place the puppet. Gate: every channel inside its clamp, and settled (≤ 0.3) once the body stops.
Tight sleeves do not flap; rigid hats (court, official, topknot) have no tails.

**5. Riders.** `horse(h, { rider, t, motion })` gives the rider secondary motion too: `motion(tt)` returns
`{ dist, liftK, accel }` and the rider's beard, hat, sleeves, hem and weapon follow the saddle's bob,
pitch and the horse's acceleration (`road()` and the intel scenes pass it).

## Pose transitions (`node lantern/posetest.mjs`, summary in the gates)

Every pose is tested in motion, not only as a still, for three cast members:
- **Idle → Pose → Idle**: entered over 0.8 s (1.2 s for ground poses) with `rodEase`, held 0.6 s, released.
- **Chains**: Ready → Lunge → Recover; Bow → Salute → Idle; Stand → Kneel → Kowtow → Rise; Think → Grief →
  Idle; Stagger → Fall → Lie → Get up (via sitting and squatting); Face down → Kneel → Rise; Squat →
  Cross-legged → Stand; and every emotion combination.
- **Jump and leap**: `jumpPose` through all four phases.

Checks on every frame (px for a puppet drawn 200 px tall, 30 fps):

| Check | Rule | Measured |
|---|---|---|
| Joint continuity | no joint outside `JOINT_LIMITS`, no limb through the trunk | 0 violations |
| Snap | no frame leaves the smooth curve through its neighbours (cubic through frames i±1, i±2) by > 4 px; a fall's impact frame is exempt | worst ≈ 3.3 px (a glitch frame scores ≈ 90) |
| Speed | ≤ 45 px/frame (jumps ≤ 75: the arm swing) | ≤ 35 (jumps ≤ 53) |
| Ground contact | a planted foot keeps its x (≤ 0.05 px); stance feet stay on the floor; nothing sinks below it | 0.000 / 0.00 / 0.00 |
| Jump | feet on the floor before takeoff and after landing; apex clearance 25–40 px | 0.00 px; 29.5 px |

Rules the tests enforce in the engine:
- `rodEase` takes up the slack first (soft start), pulls, overshoots a touch and settles: no jolt at the start.
- In `blendPose` only rod-held parts (head, arms, torso lean) overshoot, and only inside the joint limits.
  Legs, seat, feet, weight and air use the clamped blend, so a knee never swings into hyperextension.
- A pose entered by a blend is held as that blend's last frame (it keeps the foot it was planted on).
- Leaving the floor, the stance fades out with height instead of switching off; as the body tips into a
  fall, the feet are let go. Legs and body hand the weight over through a soft maximum, and the hips settle
  onto a seat through a soft minimum, so falls roll and sits settle without a hop.

## Silhouettes (`node lantern/posetest.mjs --silhouettes out.png`, gate `silhouettes`)

Every pose is drawn as a solid black silhouette (carved holes closed) about 200 px tall, and every pair is
compared (intersection over union, best over small x shifts). No two poses may overlap more than 0.82
(`SIL_ALIKE`; `idle` is the same as `stand`). The pairs named in review must stay well apart (≤ 0.6):
think/grief 0.21, rage/jump 0.51, beckon/shade 0.30. When two poses collide, change the posture (lean,
stance, where the arm leaves the body), not the costume.

## Horse animation (gait quality gates)

`node lantern/gates.mjs` also checks each animal's gait at steady speed over three strides:

| Check | Rule | Measured (horse) |
|---|---|---|
| Four-leg coordination | Walk: lateral sequence LH → LF → RH → RF, ¼ stride apart. Trot: diagonal pairs land together | Order error 0.000 |
| Support | At least 2 hooves on the ground at every frame (walk and trot) | Minimum 2 |
| Hoof contact | Stance hooves are on the floor and planted | 0 skate, 0 off the ground |
| Standing | At rest, the far legs stand slightly off the near ones (fore −34, hind +30 units), so all four legs show | 4 hooves visible |
| Bounce (theatrical) | The withers rise and fall ≤ 3% of their height at a walk, ≤ 5% at a trot | 1.9% / 3.7% |
| Ground speed | The body centre advances with distance | ≤ 0.06 units/frame surge |
| Rider sync | The rider's head travels no more than the saddle; the torso counter-rotates 60% of the pitch; leans back when braking | Head = saddle |

Secondary motion (never leads the body, never bounces):
- **Neck.** Dips twice per stride as each forefoot lands, with amplitude scaled by speed. At rest it
  breathes (±0.8°).
- **Tail.** A 4-segment chain. A wave travels down it behind the stride (follow-through); it streams
  back with speed, sways with the wind, and swishes now and then at rest.
- **Offsets.** In `GAITS`, an offset is a phase lag, so touchdown order is the reverse of the offset
  order. Always confirm it with the gate.

## Failure example
**Reject:** carriage moves right while no horse/puller is visible or previously established, wheels remain static, and pole floats ahead.
**Accept:** a flat carved horse walks right, harness/shafts connect to the carriage, wheel rotation matches travel, and the whole group follows the stage baseline.
