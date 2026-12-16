# what-if-toon

A Claude Code skill for making "What if you could…" animated story videos in an original house
style, **Pebble**: 2D toon characters on bright 3D sets, eye-driven acting, cuts every 1–3 seconds,
gadget-screen graphics and sound effects on every beat.

- [`skills/what-if-toon/SKILL.md`](skills/what-if-toon/SKILL.md): workflow, story structure,
  pacing, overlays, sound, prompt templates, thumbnail formula and a quality checklist.
- [`skills/what-if-toon/references/character-bible.md`](skills/what-if-toon/references/character-bible.md):
  the hero, recurring cast, expression sheet and set palettes. Edit it to change the look.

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
