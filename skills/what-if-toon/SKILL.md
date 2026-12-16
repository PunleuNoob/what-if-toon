---
name: what-if-toon
description: Plan, write and generate "What if you could…" second-person animated story videos in the house style "Pebble" (2D toon characters on bright 3D sets, eye-driven acting, fast cuts, gadget-screen graphics, synced SFX). Use when the user asks for a new What-If video, script, storyboard, scene prompts, voiceover, thumbnail, or wants any video "in my animation style".
---

# What-If Toon — house style "Pebble"

An original take on the viral "What if YOU…" animated-story genre. It keeps the genre's proven
*techniques* (second-person narration, one color-coded hero, expressions carried by the eyes,
2D-characters-in-3D-sets, 1–3 s cuts, gadget-screen overlays, SFX on every beat) and replaces every
*signature* with our own. **Never** reproduce another channel's characters or look: no black
sphere heads, no white circle heads with indigo line, no yellow or blue hero hoodie.

Read `references/character-bible.md` before generating any image or video. It is the source of
truth for how the hero and cast look; repeat its locked descriptions verbatim in every prompt.

## Workflow

1. **Concept** – one-line premise: "What if you could ___?" Concrete, visual, with an obvious
   everyday payoff (school, family, work, rivals). Check the premise produces 5+ escalating set-pieces.
2. **Script** (see *Story engine*). Write narration in second person ("you"), present tense.
   ~150 words/min. A 10-min video ≈ 1,500 words ≈ 250–350 shots.
3. **Shot list** – split narration into beats of 1–3 s; one shot per beat (see *Shot grammar*).
   Table columns: `# | time | narration words | shot type | action/expression | overlay | SFX`.
4. **Keyframes** – generate a still per shot from the *Scene prompt template*, using the
   character sheet as reference image(s) every time for consistency.
5. **Motion** – image-to-video per still (3–5 s clips, trim to beat). Prefer subtle motion: blink,
   head tilt, gesture, camera push. Big actions → speed FX instead of full animation.
6. **Voiceover** – one continuous narration track (energetic, warm, slightly smug, fast).
   Dialogue lines for other characters go in speech bubbles + short voiced lines.
7. **Assemble** – cut to the voiceover; add overlays, SFX, music bed, captions. Export 16:9 1080p
   (and a 9:16 cutdown of the hook for Shorts).
8. **Thumbnail** (see *Thumbnail formula*).

Tool-agnostic. If vidIQ / ElevenLabs / Runway / Remotion tools are available, use them for
keyframes, image-to-video, voiceover and assembly; always quote credit costs and wait for a yes.

## Story engine

- **0:00–0:05 Hook**: say the What-If question over the most spectacular use of the power.
- **0:05–0:20 Instant proof**: the power wins a small, relatable contest (race, test, game) against
  the **Rival**. Establish the hero's calm, smug confidence.
- **Rules beat (~0:30–1:30)**: how the power works, shown on the gadget UI (limits, a lock, a cost).
- **Escalation loop** (repeat 4–8×): everyday problem → creative use of power → comic payoff →
  small consequence. Each set-piece bigger than the last; alternate wins with embarrassments.
- **Midpoint twist**: the rule/limit bites (power glitches, someone finds out, a cost appears).
- **Climax**: power used for someone else (family/friend), not for showing off.
- **Button**: a one-line joke or tease of a sequel premise. No long outro.
- Keep a recurring cast: Rival, Best Friend, Parent, Crush/Admirer (wholesome), Teacher/Coach.

## Shot grammar & pacing

- Cut every **1–3 s** (never hold a static shot > 4 s; if needed, slow push-in).
- Rotate shot types: wide establishing (3D set, low angle) → medium two-shot → close-up face
  (eyes react) → **insert on a screen** (watch/phone/scoreboard) → reaction of bystanders.
- Camera: eye-level or slightly low; occasional aerial pull-out for scale; whip-pan or speed
  streaks for transitions in motion; soft cloud-vignette frame for memories/dreams;
  grid-paper "explainer" cutaway for rules.
- Characters are flat 2D cutouts standing in 3D sets **with real cast shadows** on the ground.
- Every visual beat lands on the spoken word that names it (show the number when it's said).

## Overlays & typography

- **Gadget UI**: the hero's signature gadget screen (see bible) — big rounded numerals, one accent
  color, tick/click animation when values change.
- **Speech bubbles**: rounded rectangle, off-white `#FFF8EE`, 4 px outline in line color,
  short tail; font **Nunito ExtraBold** (or Baloo 2 Bold); words pop in one at a time with a
  slight 105% → 100% scale overshoot.
- **Stat cards**: floating rounded cards for scores/times/money, slide in 6 frames, out on cut.
- **Captions** (optional burn-in): 2–4 words at a time, bottom-center, white with line-color stroke.

## Sound

- Narration on top, music bed −18 to −22 LUFS under voice: bouncy pizzicato / ukulele / light
  synth-pop with claps; switch to a tense pulse at the midpoint twist.
- SFX on every beat: gadget click/beep, whoosh on speed, crowd cheer, record-scratch on
  embarrassments, sparkle on the hero's confident moments, pop on bubble appearance.

## Scene prompt template (keyframe still)

```
2D toon character cutout composited into a stylized bright 3D-rendered environment, soft global
illumination, real contact shadow under the character. Line art: uniform thick warm-charcoal
outline (#3B2B26), flat cel shading with one soft shade tone.
CHARACTER: <paste locked description from character-bible.md>, <pose>, <expression: eyes ...>.
SET: <location>, <time of day>, palette <set palette>.
CAMERA: <shot type>, <angle>, shallow depth of field on background.
16:9, clean composition, room for a speech bubble at <top-left/top-right>, no text.
```

Image-to-video prompt: `subtle character motion: <blink / head tilt / gesture>; camera <static |
slow push-in | pan left>; keep character design, outline and colors identical; no morphing.`

## Thumbnail formula

- Hero close to camera at ~40% of frame, exaggerated reaction or smug side-eye; one secondary
  character reacting; the power visualized as a glowing **mint** effect trail.
- Short quote headline in top third, 2–4 words, Nunito Black, white with thick charcoal stroke,
  one key word in **coral** `#FF6B4A`.
- Saturated, high-contrast background tied to the premise; no clutter; readable at 160 px wide.

## Quality checklist (before delivery)

- [ ] Hero matches the character bible in every shot (head shape, antenna curl, jacket, colors).
- [ ] No shot longer than 4 s without motion; average 1–3 s.
- [ ] Every number/word that matters appears on screen when spoken.
- [ ] SFX on every gag; music ducks under voice.
- [ ] No element copied from another channel's characters, logos or thumbnails.
