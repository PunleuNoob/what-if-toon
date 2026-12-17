# Scene Intelligence — "Lantern" style

Before any shot is animated, analyze the scene line and write down what it **physically requires**.
Motion comes from that analysis, never from a sprite slid across the screen. In code this is
`lantern/intel.mjs` (`planScene` → `buildScene` → `validateScene` → `planMarkdown`).

```bash
node lantern/intel.mjs "Guan Yu riding toward the Peach Garden" --render --still 0.5,7,11
```

It writes `lantern/samples/intel/<slug>.plan.md` (the seven analyses and the measured gates),
stills, and the clip. The exit code is 1 if any gate fails.

## Pipeline

**plan → relationship graph → build → motion gates → graph check → visual quality gate → render.**
`--render` renders only when every gate passes. `--force` overrides that, but don't use it for
episode footage. `--occlusion <t>` renders a stress test: a blossoming branch in the foreground
crossing the rider, shown raw and resolved.

## Scene Relationship Graph (`lantern/graph.mjs`)

Nodes are characters, faces, hands, horses, reins, weapons, set pieces and the floor. Each has a
priority (below) and a depth band (`stage`, `background`, `foreground`, `farAir`…). Edges are relations, and each relation
promises an invariant that `checkGraph` measures on every frame:

| Relation | Invariant | Tolerance |
|---|---|---|
| rides | The rider's hip stays on the saddle seat (constant distance) | 0.05 px |
| holds | The reins start exactly in the hand | 0.05 px |
| connects | The reins end at the bit ring and never stretch | 0.05 px |
| carries | The weapon grip is in the near hand; blade and butt stay above the floor | 0.05 px |
| contacts | Stance hooves are on the floor and do not slide | 0.5 px |
| movesAlong | The horse travels along the road at the planned distance (no surge, no backing) | 0.5 px/frame |
| belongsTo | A set piece is drawn in the same depth band on every frame | 0 frames |
| behind | A set piece is drawn behind the rider on every frame | 0 frames |
| pulls | The shaft tip stays on the harness; wheels turn by distance ÷ radius | 0.05 px |

The builder reads the graph: who rides what, what is carried, and every tree's depth band.

## Occlusion priority (`lantern/occlusion.mjs`)

| Priority | What | Max covered | Decoration that crosses it |
|---|---|---|---|
| 1 | The main character's face | 10% | Fades to 12% |
| 2 | Their hands, reins and important props (the blade) | 30% | Fades to 40% |
| 3 | The animal or vehicle in the action | 60% | Hooves in contact: grass fades to 35% |
| 4 | Supporting characters | 85% | — |
| 5 | Environmental decoration | — | — |

Only something drawn above the target and of lower priority counts as covering it. The resolver
fades decoration smoothly as it approaches a protected region (over a 50 px margin), so nothing pops.
Measured on the demo:
- Face: 7.8% covered raw, 0.9% resolved.
- Hooves: 90% raw (grass in front of the stage), 31.5% resolved.
- With a branch across the close-up: 64% raw, 8% resolved.

## Visual quality gate (`lantern/quality.mjs`)

| Question | Measured as | Pass |
|---|---|---|
| Are important characters recognizable? | Face height on screen, coverage, frames off screen | ≥ 40 px, ≤ 10%, 0 |
| Are vehicles physically connected? | rides / holds / connects / pulls edges | All hold |
| Are hooves and wheels touching the ground? | contacts / movesAlong edges | All hold |
| Are weapons attached correctly? | carries edges | All hold |
| Are foreground objects hiding important actions? | Coverage by priority (raw and resolved) | 10 / 30 / 60% |
| Are all characters drawn at consistent scales? | Measured hip–neck and leg-span scale ÷ scene scale × bible height | ±1% |
| Are there unintended control rods? | `class="rod"` count in every frame (Cinematic mode) | 0 |
| Is the composition suitable for the shot type? | Framing range, headroom (wide ≤ 56%, medium ≤ 40%, close-up ≤ 15%), lead room ≥ 40%, subject in frame | All |

## The seven analyses (fill in for every shot)

| # | Question | Output |
|---|---|---|
| 1 | **Characters**: who is in the shot, and in what role (rider, driver, passenger, walker, standing)? | Cast list with roles; the lead is the subject the camera follows |
| 2 | **Objects**: what does each role need? | Horse, cart (type by job), harness, reins, weapon, set props |
| 3 | **Relationships**: who holds, rides, pulls or carries what, and at which joint? | A → relation → B, with the exact anchor (hip → saddle seat, far hand → rein, rein → bit) |
| 4 | **Physics**: what drives what? | A cause → effect chain: distance → gait → hooves → body → saddle → rider |
| 5 | **Camera**: which shot sizes, which subject, how it moves | Wide / medium / close-up timings, the tracked subject, push-ins |
| 6 | **Environment**: place, mood, depth layers, wind, petals, lamp, shadows | Set list and atmosphere |
| 7 | **Validation**: which numeric gates prove 3 and 4 | Gate list with limits, measured over every frame |

## Inference rules

| Scene words | The plan must contain |
|---|---|
| *riding, rode, on horseback, mounted* | A horse (the character's steed: Guan Yu chestnut, Liu Bei white, Zhang Fei dark, Cao Cao bay). The rider's hip is parented to the saddle seat. Far hand holds the reins; near hand holds the signature weapon if it is a pole arm, otherwise both hands hold reins. Reins run hand → bit with a fixed length. The gait is driven by distance; hooves plant on the stage floor. The camera tracks the horse. |
| *galloping, charging, hurrying, fleeing* | The trot gait (faster cycle, higher lift); shorter holds |
| *cart, carriage, chariot, carried, driving* | The cart type that fits the job (table below), its animal team and harness as one rig. A driver is parented to the seat or shaft; reins run hand → terret ring → bit. The cart is solved from the hitch point; wheels turn by distance / radius. If no driver is named, add an extra. |
| *walking, marching, on foot* | Distance-driven walk cycle with planted feet |
| *holding X, with X* | X parented to that hand until a release is shown |
| *toward / to / into / arriving at PLACE* | Travel screen-right; decelerate and stop at the place; PLACE sets set, mood and props |
| *Peach Garden* | Mood *oath*; garden gate with the 桃园 plaque, peach trees in bloom, petals at three depths carried by the wind |
| *palace / court* | Mood *court*; *camp / night* → *night*; *battle / rebels* → *fire* |

### Cart type by job

| Type | Use | Pulled by | Hitch |
|---|---|---|---|
| `official` 轺车 | Officials, envoys, scholars on the road | 1 horse | Yoke saddle on the withers; curved shafts lashed to it; breast-strap trace to the shaft |
| `war` 战车 | Battles, charges, generals reviewing troops | 4 horses abreast | One pole pinned to the yoke bar over the centre pair; outer horses on traces to the box |
| `canopy` 安车 | The Emperor, lords, processions (after the Qin bronze chariot) | 4 white horses | Pole and yoke bar, as `war` |
| `covered` 辎车 | Families, women, long journeys (the sisters-in-law escorted by Guan Yu) | 1 mule | Horizontal shafts through the saddle tugs; breast collar to the shaft tip; breeching |
| `palace` 辇 | Court ladies, the Empress, a regent in state | 1 white horse | Horizontal shafts, as `covered` |
| `cage` 槛车 | Arrests and prisoners (Lu Zhi in Ch. 1) | 1 ox | Neck yoke ahead of the hump; shafts lashed to it |
| `ox` 牛车 | Grain, supplies, refugees, farmers | 1 ox | Neck yoke |

## Worked example: "Guan Yu riding toward the Peach Garden"

1. **Characters**: Guan Yu, rider, lead.
2. **Objects**: chestnut horse (he is riding, so he needs one); reins; Green Dragon glaive.
3. **Relationships**:
   - Guan Yu's hip → saddle seat (moves with the body, its pitch and bob).
   - Far hand → reins → bit ring (moves with the head nod).
   - Near hand → glaive.
4. **Physics**:
   - Eased distance: he enters at walking speed, brakes and stops. Distance drives the gait, and hooves are planted during stance.
   - Leg reach sets the body height and pitch.
   - The body carries the saddle, which carries the rider.
   - The head nod sets rein sag (length fixed, never stretched).
   - Hoof lift scales with speed, so the horse settles instead of freezing mid-stride.
5. **Camera**:
   - Wide, tracking (0–4.2 s, 36% of frame height; he rides into open frame).
   - Push-in to medium as he slows (6.4–7.8 s, 60%).
   - Push-in to close-up on his face as he looks at the gate (10–12 s, 70%).
   - Tracking is a 0.8 s lagged running mean; push-ins ease in log-zoom.
6. **Environment**:
   - Mood *oath*.
   - Willow and pine behind the road (parallax 0.85).
   - Garden gate with the 桃园 plaque, then three peach trees.
   - Petals at three depths, wind gusts, lamp flicker, soft cast shadows.
   - Dark foreground grass bending in the gusts.
7. **Validation**: hoof skate 0, hoof contact 0, over-reach 0, rider ↔ saddle drift 0, rein ends 0,
   rein stretch 0, camera jerk 0.62 px/frame² (limit 1.2), framing 36% / 60% / 70%, subject always
   in frame.

## Validation gates and limits

| Gate | Limit | Measures |
|---|---|---|
| Hoof skate | ≤ 0.5 units/frame | Change in a stance hoof's x |
| Stance hoof off ground | ≤ 0.5 units | Fetlock height during stance |
| Leg over-reach | 0 frames | IK clamps (a leg that would have to stretch) |
| Rider ↔ saddle drift | ≤ 0.01 | Change in the hip-to-seat distance |
| Rein ↔ hand, rein ↔ bit | ≤ 0.01 | Rein endpoints against the hand and bit anchors |
| Rein stretch | 0 | Rein chord longer than its fixed length |
| Shaft tip ↔ hitch | ≤ 0.01 | Gap between the shaft tip and the harness point |
| Wheel slip | ≤ 0.01 units/frame | Wheel arc minus axle travel |
| Camera jerk | ≤ 1.2 px/frame² | Acceleration of the frame-centre point as the viewer sees it |
| Framing | wide 25–40% · medium 55–65% · close-up 66–74% | Subject height on hold frames |
| Subject in frame | 0 frames out | The tracked subject stays on screen (wide and medium) |

Run `node lantern/gates.mjs` for every rig (horse, mule, ox, all seven cart types, walk and trot)
over a full eased journey.
