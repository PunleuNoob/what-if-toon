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

## Failure example
**Reject:** carriage moves right while no horse/puller is visible or previously established, wheels remain static, and pole floats ahead.
**Accept:** a flat carved horse walks right, harness/shafts connect to the carriage, wheel rotation matches travel, and the whole group follows the stage baseline.
