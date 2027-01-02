# What this skill took, and what it changed

Both sources are MIT; the licence texts are in `LICENSE.txt` beside this file.

## `junjie721/canvas-explainer-videos` — code

Copyright (c) 2026 WANG JUN · https://github.com/junjie721/canvas-explainer-videos

The architecture is theirs: one HTML file whose Canvas draws every frame, a
picture that is a pure function of the frame number (`renderFrame(n)`), a CONTENT
section that is the only part a writer edits, `canvas.toDataURL` plus parallel
pages for export, and ffmpeg for the mux. The helper vocabulary in
`template.html` (`prog` / `vis` / `ease` / `rnd`, `box` / `arrow` / `packet` /
`panel`, the segmented progress bar, the `?capture=1` export flag) is theirs too.

What changed:

- **No music and no browser speech.** Their template synthesizes a soundtrack with
  Web Audio and previews narration with `speechSynthesis`. Both were removed: the
  soundtrack is mixed under nothing here, and the narration has to be the voice
  `video` actually produced, so a browser preview that sounds different would be
  a second source of truth. The preview now animates silently, and the audio exists
  only in the exported MP4.
- **The example is Japanese** and runs 30 seconds. The font stacks name Japanese faces, because a box without one draws
  every CJK character as an empty box.
- **The export and the checks are a rewrite**, not a copy. What they keep from the
  original is the interface (`?capture=1`, `window.renderFrame`,
  `window.VIDEO_META`) and the shape of the checks — every frame rendered, the
  timeline tiling, narration fit against its window, previews written for a person
  to look at.
- Their `references/` documents, `agents/` definitions, `install.mjs` and worked
  examples were not taken.

## `yuma-seno/atomaton` — where hisho took it from

hisho ported the skill from `src/content/skills/design/explainer-video/` of
https://github.com/yuma-seno/atomaton. The scripts became the `video` command
(`tools/render/src/video.ts`, `video-page.ts`). The template gained subtitles drawn
from `NARRATION` and lost the frame counter, narration became a flag (`--narrate`), and WebM
output was added. The look was then replaced with a plain light one with minimal
motion (no glow, particles or decorative background).

## `addsumtech/topic-to-video` — no code

Copyright (c) 2026 Leo-Lyu · https://github.com/addsumtech/topic-to-video

"One claim per segment" and the rule that a number without a source is not spoken
are taken from that project's way of structuring an explainer. Its beat sheet
(hook → tension → mechanism → boundary → payoff) is no longer used: `SKILL.md`
has the writer order each video to fit its content. No file, line or code was
copied; `SKILL.md` carries the ideas, restated for this skill.
