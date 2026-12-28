# The art bar

Museum-quality layered paper relief, moving. Many stacked sheets with visible cut edges and real shadow between them, light raking in from the upper left,
colour shifting from sheet to sheet, crisp hand-cut detail, a little gold foil, anatomy an endodontist would admire. Rich, yet one subject reads at a glance on a phone.

## What was wrong with the drafts
- The art filled only the middle of the screen: a small object floating on an empty gradient.
- Flat shapes with no inner detail; plain dark cards; one stock tooth in the same place again and again.
- Nothing in front of or behind anything else, so no depth.
- Changes of picture where two scenes cross-fade into a muddle.

## Rules for every picture
1. **Fill the stage.** The scene's world runs edge to edge (x -60 to 1140) and from under the header (y 560) down to the ground (y 1420). The hero is at least 600 px tall or wide,
   often cropped by the frame on purpose. A small thing is shown by going closer, not by drawing it small.
2. **Change the distance.** Use at least four clearly different pictures: a wide view, a middle view, and at least one extreme close-up (inside the canal, at the foramen, in the bone,
   on the instrument tip). Never the same centred tooth twice in a row.
3. **Three planes, always.** Something large, dark and softly out of the way in front (z 40 to 90, cropped by an edge), the subject, and at least two planes behind it. The camera drifts
   slowly so the planes slide against each other.
4. **Detail that belongs to the topic**, cut into the sheet: strata, tubules, trabeculae, vessels, fibres, threads, engraved scales, stitches, folds, wood grain, tiles, a label on a bottle.
   Aim for detail in the subject and calm around it.
5. **Light tells the eye where to look.** One warm pool of light on the subject, darker edges, a rim of light on the top left. Glow only from things that glow.
6. **Numbers become objects.** A figure is carved, stacked, weighed, poured or counted out in the scene's own material, never typed on an empty panel. The number itself stays huge (110 px or more)
   and exact, with a label of one to three words. Bars start at zero and are to scale.
7. **Clean changes.** One picture leaves before or while the next covers it: a sheet slides over, a page turns, an iris opens, the camera dives into a detail, the hero transforms. Never fade
   two busy pictures through each other. `exit` the old one in 0.25-0.4 s, with the new one covering it.
8. **Motion with weight.** Anticipation, overshoot, settle, follow-through; parts trail the body; liquids wobble; paper bends. Something meaningful moves at least every 2 s, on a spoken word.
9. **First frame and cover.** At t=0 the most surprising true picture of the video is already there, large and complete, and the question is clear in one second. No empty stage, no build-up.
   The cover is that picture at its best: one subject, strong silhouette, high contrast. No gimmicks, no clickbait, no emoji.
10. **The end is useful.** The last beat holds one clear picture that a resident can use chairside that day: the decision, the sequence or the threshold, drawn, in at most three short labels.
    Hold it still at least 1.5 s. No "save this", no "follow me".
11. **Exact and true.** Numbers, counts, proportions and anatomy stay exactly right. Beauty never overrides truth.
12. **Its own look.** Give this video a setting, palette accent and composition of its own within the house colours, so that 41 videos side by side never look alike.

## New tools
Every sheet cut with `S.paper` now gets a stacked edge, uneven hand-painted colour and a material that follows its colour name (bone pores, dentin tubules, enamel bands, gum stipple, metal sheen).
Options: `plies:0-2` stacked edges (0 = none, for thin or tiny parts), `step` width of the edge, `grainy:false` no material, `rich:false` a plain sheet, `mottle:0-1`.

Rich detail is drawn once, inside a sheet's `paint(c)`, and costs nothing per frame:
```js
const M=require('../kit2/material.js');
S.paper(shape,{color:'bone',x,y,paint:c=>{
  M.plies(c,outline,{n:4,step:16,color:'#e4c38a',to:'#fff0cf',lift:5});        // n nested sheets, each cut 16 further in, like a relief map
  M.hole(c,G.blob(0,40,60,44,{seed:3}),{color:'marrow',depth:12});              // a real cut-out with the shadow falling in
  M.cut(c,otherShape,{color:'gold',to:'gold2',lift:6,rim:1});                   // one more lit piece of paper on top
  M.vessels(c,{from:[0,-80],dir:90,len:160,w:9,color:'pulp',seed:4,depth:4});   // branching vessels or nerve, dir 90 = down
  M.lines(c,[[[0,0],[40,10],[80,4]]],{color:'#8a5a26',w:2,a:.5,taper:true,emboss:true});
  M.foil(c,x,y,w,h,{angle:-30,a:.5});                                           // metal sheen over what is there
}});
```
Bone: a plain `S.paper(shape,{color:'bone'})` gets a real two-layer trabecular lattice by itself. If the sheet has its own paint, call `M.trabecle(c,shape,{seed,pitch:60,open:.7,keep:p=>true})`
in it (pitch = cell size; `keep` leaves plates of solid bone, for example near the lamina dura or the crest). Never scatter flat ovals for bone.
`c` is an ordinary canvas context, so gradients, clips and arcs also work. Things that move on their own must be their own sheets; everything else belongs in a paint callback.
Speed: at most about 60 sheets on stage at once and about six full-screen layers. Hide what is no longer seen (`.hide(t)` or `.exit(t)`).
Everything is deterministic: use `rng(seed)`, never Math.random.

## Kit parts
The rich layered backdrop is on for every video: gold relief behind the headline, haze and arches behind the art, a cross-section ground under the captions, dark corner shapes in front.
It picks one of six designs per zone from the video's number. `S.opts.backdrop=[header,middle,ground]` (each 0-5) chooses by hand, `S.opts.glowAt=[x,y]` moves the pool of light behind the subject,
`S.opts.frame=false` drops the dark edge shapes (do that when your art runs edge to edge). So spend your effort on the stage, not on the header or the caption ground.
The header ends in a crisp cut-paper edge near y 620 (y 480 under a one-line headline): art may run up underneath it.
On now: richer `K.tooth`, `K.jaw`, `K.file`, `K.syringe`, `K.clock`, `K.calendar`, `K.balance`, `K.magnifier`, `K.pill` (same names, sizes and landmarks). At about 20:57 UTC come the final versions, more
instruments, people and new close-ups (apex, canal wall with tubules, pulp tree, occlusal view, root section, sinus floor, bone block); their list will then be here. Read this section again
if you are still working at that time. Draw the hero of your topic yourself with the tools above, or build on these.
