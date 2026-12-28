# Night cut-paper kit

Vertical 1080x1920 explainer reels for @natebrooksendo, drawn as layered cut paper in navy and gold.
Each video is one folder with an `index.html`; `01-where-canal-ends/` is the reference.

## Page structure
```html
<link rel="stylesheet" href="../kit/kit.css">
<div class="frame" data-duration="37">          <!-- total seconds -->
  <svg class="layer stage" viewBox="0 0 1080 1920">…paper diagram…</svg>   <!-- sits under the navy and gold sheets -->
  <svg class="layer over"  viewBox="0 0 1080 1920">…leader lines, dots…</svg> <!-- above the sheets -->
  <h1 class="txt a rise" style="--at:0s;--out:12s">Headline</h1>
  <div class="txt tag a drop" style="left:…;top:…;--r:-2deg;--at:6s">Label</div>
  <p class="txt cap a fade" style="--at:0s;--out:5s">Caption = the narration line.</p>
  <p class="txt src a fade" style="--at:10s">Author, Journal Year.</p>
  <script src="../kit/kit.js"></script>           <!-- last child of .frame -->
</div>
```
`kit.js` adds the gradient background, the navy headline sheet (top, to y≈520), the gold caption sheet (from y≈1385) and the paper grain.

## Layout zones (Instagram safe areas)
- Headline: starts y=250, at most 2 lines (`h1`, or `h1.sm` for 3 short lines).
- Stage for the diagram: y 560 to 1360. Shapes may run up under the navy sheet.
- Caption: y 1418 to about 1580, at most 3 lines of 48 px. Source line at y=1596, one line.
- Nothing important below y=1640 or in the right-hand 110 px below y=1000.

## Timeline
Everything is a CSS animation on an absolute clock, so the renderer can seek.
- Class `a` + one enter preset (`fade rise fall from-l from-r pop drop draw`) + `--at` (enter time) + optional `--out` (exit time) + optional `--dur`.
- `draw` needs `pathLength="1"` on the path.
- Custom motion: write your own `@keyframes` and `animation: name 2s 14s both` (delay = absolute time). Use the individual `translate`, `scale`, `rotate` properties so presets and `--r` still work.
- Never use `display:none`, JS timers or transitions: hidden elements must stay in the animation timeline.

## Look
- Colours: only the variables in `kit.css` (navy, blues, gold, amber, cream, white).
- Paper: wrap each shape in `<g class="sheet">` (large) or `<g class="sheet-s">` (small). Build depth by stacking sheets; reveal things by sliding a sheet in or away. No outlines, no gradients inside shapes.
- Labels are `.tag` paper slips, slightly rotated with `--r`. Leader lines use `.lead`, landmarks `.dot`.
- One idea on screen at a time, few words, large type.

## Render
```bash
node kit/render.js 01-where-canal-ends --stills
```
```bash
node kit/render.js 01-where-canal-ends
```
`--stills` writes `out/contact.png` (one frame every 2 s). Without it, writes `out/<folder>.mp4` at 30 fps (about 2 minutes).
