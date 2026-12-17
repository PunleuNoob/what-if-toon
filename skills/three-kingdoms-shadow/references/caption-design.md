# Caption design bible — "Lantern" style (V2)

**Captions are off by default.** Render scenes without narration captions unless the user asks for
them for a given video. Everything below applies only when captions are turned on. Name cards, act
cards and map labels are separate graphics and are not affected.

## Default preset (when captions are on): Imperial Chronicle
Match the original Lantern stage palette rather than imposing modern social-video captions.
- Text: **Cormorant Garamond SemiBold** for English; **Noto Serif SC** for simplified Chinese. Fall back to EB Garamond / a locally installed CJK serif if fonts are unavailable; bundle licensed font assets if the renderer cannot load them reliably.
- Text color: warm ivory `#F3E4C5`; frame: wood `#2B1A0E`; border: antique gold `#C9A24A` (1–2 px at 1080p); seal accent `#B3261E`.
- Keep the existing `说` seal at the left, but reserve a separate width for it so it never collides with the first word.
- English captions: **at least 44 px at 1920×1080**, 1–2 lines, at most 52 characters per line; increase to 48–54 px if the wording allows. Use moderate line height (~1.15–1.3).
- Use a dark panel behind subtitles, around 88–92% opacity, with 16–24 px interior padding at 1080p; test actual contrast against all light moods.
- Bottom-center within title-safe area, with at least ~60 px from the video edge at 1080p; do not cover the main puppet's feet, wheels or hitch. Reposition within the safe region when necessary.
- Fade in/out over about 120–200 ms; avoid bouncing, karaoke highlighting or letter-by-letter typewriter effects for routine narration.

## Alternatives
### Traditional Scroll
Warm parchment panel `#E8DCC0`, dark ink text `#28140B`, subtle carved scroll edges. Best for quotations, proclamations and short story interludes; less ideal for rapid dialogue.
### Minimal Cinematic
Warm ivory serif text with a restrained dark outline/shadow, no panel. Best for uncluttered close-ups and dramatic pauses; switch back to Imperial Chronicle over complex backgrounds.

## Timing and language
- Align captions to spoken phrases, not arbitrary equal-duration chunks. Target roughly 1–6 seconds per subtitle cue, splitting long lines at natural clauses; ensure sufficient reading time.
- Prefer sentence case, preserve Chinese names accurately, and use the same spelling throughout an episode.
- Do not render English and Chinese in a single tiny line. For bilingual subtitles, use separate clearly sized lines and test the vertical crop.
- Avoid punctuation or line breaks that separate a person's title from their name.

## Format and QA
- At 9:16, recompute layout from the actual output width rather than shrinking a 16:9 caption image; preserve a readable font size and two-line maximum where possible. Shorten/resegment text if necessary.
- Test long proper names, punctuation, seal alignment, all six light moods, and both 16:9 and 9:16 exports.
- Check actual font availability and glyph coverage; never silently substitute a sans-serif font that changes the visual identity.
- Keep act cards, name cards and map labels visually distinct from spoken narration captions.
