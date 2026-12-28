# Building a scene (kit2)

One folder per video. `script.json` (words, beats, sources) and `timing.json` (when every word is spoken) already exist or are
estimated for you. You write `scene.js`. Everything visible is cut paper drawn in code: no images, no browser.

    node kit2/render.js videos/<slug> --sheet        # contact sheet, look at this first
    node kit2/render.js videos/<slug> --strip 4,6.5  # 12 moments between two times: check the motion
    node kit2/render.js videos/<slug> --at 3.2,9     # full-size stills
    node kit2/render.js videos/<slug> --cover        # grid cover
Do NOT run the full video render or the voice builder; those are run centrally. The machine has four cores shared by everyone,
so render only what you will look at. Edit only your own folder. If the kit lacks something, write it inside your scene.js.

## The look: match the account's own "Endo explainer" posts
Blurred gold-to-navy backdrop, dark ENDO EXPLAINER pill, large left-aligned Inter headline (first line cream, second line gold),
real anatomy colours, coloured stat blocks, gold callout pills, handle and citation in small type. On top of that: layered paper with
thickness, soft shadows and parallax.
The renderer already draws: backdrop pill, progress bar, headlines, handle, citation, captions, navy ground. **Never redraw those**, and
never repeat the caption or headline words as art.

Anatomy colours: `enamel` `dentin` `pulp` (vital red) `red` (inflamed) `pdl` (dark; necrotic, sockets) `gum` `bone` `marrow` `orange` (gutta-percha).
Data colours: `green` `yellow` `orange` `red` for a real good-to-bad scale only. Otherwise `steel` for the group, `yellow` for the ones that matter.
Structure: `night` `navy` `navy2` `blue` `blue2` `sky` `pale` `gold` `gold2` `cream` `enamel` `purple` (size 10 file). Any hex works. Navy text on light, cream on dark.

## The frame (1080 x 1920, origin top left)
- y 0-600: header. Two-line headline ends near y 560; a subline near 600. One-line headlines end near 440, so art may rise to y 480.
- **Stage: x 40-1040, y 610-1325.** Put the picture here and fill it. One big subject, at least 450 px tall. Art may bleed off the left and right edges
  (the jaw should) and may tuck behind the header or the ground, but nothing that must be read goes outside the stage.
- y 1330-1920: citation line, captions, ground. Keep clear.
- If art runs up behind the headline (upper jaws), set `S.opts.scrim=true`.
- Text you add: at least 34 px, few words. Numbers that matter: 90 px or more.

## scene.js
    module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng})=>{ ... }
- `S.B.b3.t0`, `.t1` beat start and end; `S.at('b3','sixty')` the moment a word is spoken (matches the word in `say`; third argument picks a repeat). **Time every
  reveal with S.at**, 0.05-0.15 s before the word, so picture and voice land together. Never hard-code seconds.
- `S.world(kind,{seed,...})` backdrop: `house` (plain gradient, best behind a jaw), `cavern` (x,y centre of the opening), `hills`, `stage` (curtains and a lit disc), `rays`,
  `strata`, `sky`, `waves`, `panel` (dark card, best behind data). Option `tone:'night'` for all navy. Call once. Add `S.dust()` for slow specks.
- `S.headline('b2',{sub:'short subline',gold:['words'],text:'Break\nhere',size:110})` adjusts the headline of a beat. Give the first beat a `sub`.
- `S.cam.to(t,{x,y,s,rot},d)` slow camera; x,y pan in px, s zoom (1-1.35). Header and captions stay put. At least two gentle moves per video; return to s:1 for data.
- `S.coverAt=seconds`, `S.coverCam={s,x,y}` choose the cover frame. It must show the hook picture, complete, readable at thumbnail size.
- `S.sfx(t,name,gain)`: slide, whoosh, tap, thud, flip, snip, tear, pop, tick, drop. One per meaningful move, not on every item in a list.

### Sheets
`S.paper(shape,{x,y,color,to,lift,thick,z,rough,paint,dir,px,py})` shape is an SVG path string or a `G` shape. Draw at 0,0 and place with x,y, or draw in screen
coordinates and leave x,y out. `to` = gradient end colour. `lift` = shadow distance (2 flat on its parent, 12 normal, 30 floating). `z` = depth and default draw order
(-600 far to 100 near); `order` overrides the draw order. `paint(c)` prints flat detail on the sheet in the same coordinates. Inside a group, children draw in the order added.
`G`: svg, poly, rect, rrect, ellipse, arc(cx,cy,r0,r1,a0,a1), star, blob, smooth(pts,closed), strip(pts,width or [start,end]), hill, tf(shape,{x,y,s,sx,sy,rot}), add(...) (overlaps become holes), offset, bbox.
Others: `S.text(str,{size,x,y,color})`, `S.tag(str,{x,y,color,size,sub})` pill label, `S.callout(str,{x,y,tx,ty,t0,t1})` gold pill with a line and ring on a target,
`S.counter({x,y,size,suffix,from})` animate `v`, `S.glow({x,y,r,color,a})`, `S.group({x,y,z}).add(...)`, `S.morph(shapeA,shapeB,o)` animate `m` 0-1, `S.confetti(t,{x,y})`,
`S.dyn((c,t)=>{},{x,y,z})` free canvas drawing for liquids, light or particles.

### Motion
`.from(t,{y:'+=300',rot:-12},.7,'soft')` hidden before t, arrives at rest. `.to(t,{...},d,ease)`. `.exit(t,{a:0,y:'-=80'},.4)`. `.show(t)`, `.hide(t)`, `.set(t,{...})`.
`.sway({rot,x,y,period,phase})` constant small life. Properties: x y rot s sx sy a z lift flip(deg) fold(deg) wipe(0-1, with `dir` up/down/left/right) reveal(0-1 along `along`:[pts], `alongW`) shade m v.
Eases: lin in out io sine expo soft back spring bounce.

### Props (`K`), all paper, all return a node or group with `.parts`
`K.jaw(S,{y,s,pulp,neighbours,upper})` the hero: teeth in bone with gum, edge to edge. `.parts.tooth` is the middle tooth (a K.tooth group); add things to it in tooth coordinates.
`K.tooth(S,{kind:'lowerMolar'|'incisor',x,y,s,pulp,upper})` `.parts.outer/.dentin/.pulp`. Tooth coordinates at s 1: crown top -306, gum line -50, bone crest 30, furcation 48, root tips y 326 at x -105 and 117; pulp chamber y -150 to -40.
`K.crack(S,pts)` then `.open(t,d)`; `K.stat(S,{x,y:bottom,w,h,color,label,value,sub})` result block, height to scale, grow with `.from(t,{wipe:0},.6)`; `K.panel` dark card; `K.study(S,{title,year,result})`;
`K.grid(S,{shape:'mini'|'person',cols,rows,x,y,gap,s})` then `.enter(t)`, `.light(t,count,d,from)`; `K.balance` with `.tilt(t,deg)` and `.parts.left/.right` pans; `K.clock` `.parts.hour/.min` rot; `K.calendar` with `.page(t,'14')`;
`K.file` (tip at 0,0), `K.syringe` (needle tip at 0,0, `.parts.plunger/.fluid`), `K.crown`, `K.implant`, `K.film`, `K.magnifier`, `K.pill`, `K.bar`, `K.microbe`.
Outlines in `D`: lowerMolar, upperMolar, premolar, incisor, implant, heart, flame, drop, person, check, cross, arrow, bolt, mini, and their Dentin/Pulp parts. Draw anything else yourself as an SVG path; it is worth it for the hero.

## What makes it good
1. **One idea per beat, shown not listed.** The picture must explain the mechanism or the comparison with the sound off. Do not decorate a sentence; act it out.
2. **First two seconds carry the payoff picture.** At t=0 the subject is already on stage and moving. No empty stage, no title card.
3. **Transform, don't replace.** Keep one hero alive through the video and change it (cut it open, zoom in, fill it, tip it). Move to a new picture only when the idea changes; carry one object across.
   Use at least three clearly different pictures or views across the video.
4. **Something changes at least every 2.5 seconds**, tied to a word. Overlap the moves. Things overshoot, settle and sway; nothing pops on dead or slides linearly.
5. **Data is exact.** Counts, bar heights and proportions are computed from the number in the script. 69 of 100 means 69 lit icons. Bars share one zero baseline. Never invent a value, a trend line or an error bar.
6. **Anatomy is right.** Pulp in the chamber, files in canals, lesions at the root tip, sinus above upper roots, gum on bone. Nothing overlaps by accident. Schematic is fine; wrong is not.
7. **Few words on stage.** Labels of one to three words. Say facial, not buccal; caries, not decay. No "save this", no hype, no emoji.
8. **End on the take-home picture**: the hero in its final state, held still enough to read, no logo card.
Vary it: choose the world, hero and composition that fit this topic, not the same centred tooth each time.
