# Kit parts: every option, part and landmark

On for every video. Files: kit2/anatomy_v2.js, kit2/props_v2.js, kit2/backdrop_v3.js (frozen copies; the .on files name them).

## Anatomy

**Anatomy props** (`KIT_ART=anatomy.js`). Detail is baked and deterministic. Identical teeth and jaws share one sprite. Sizes and landmarks are at s=1.

`K.tooth(S,{kind:'lowerMolar'|'upperMolar'|'premolar'|'incisor',x=540,y=900,s,z,pulp,cut=true,color='enamel',dentin='dentin',upper=false})`
- Parts: outer, dentin, pulp. With `cut:false` it is the whole outside, part outer only.
- lowerMolar: crown top -306, gum line -50, crest 30, furcation 48, root tips y 326 at x -105 and 117, chamber -150 to -40.
- upperMolar is drawn crown down: crown bottom 298, neck 58, chamber 40 to 120, root tips y -326 at x -116, -8, 114.
- premolar: crown -306, tip 344 at x -2, one canal to 314. incisor: crown -318, tip 336, canal to 304.
- `pulp`: pulp or red = vessels, nerve and odontoblast fringe. pdl or any dark = empty with debris. orange or other = smooth filling.
- New outlines: `D.upperMolarDentin`, `D.upperMolarPulp`, `D.premolarDentin`, `D.premolarPulp`.

`K.jaw(S,{x,y=960,s=1.12,z,pulp,neighbours=true,upper,gap=398,bone=true,seed,middle:'tooth'|'implant'|'gap'})`
- Parts: bone, sockets[], gum, teeth[], tooth, implant. Structure, order and landmarks are unchanged.

`K.apex(S,{x,y=968,s,z,curve=.35,laterals=0,pulp,fill=null,fillColor='orange',lesion=0,lesionKind,seed,w=980,h=730})`
- `curve` runs -1 to 1 (minus = left). `laterals` is 0-3, or `[[height 0-1, side 1 or -1],...]`.
- `fill` is mm short of the foramen: .7 good, 3 short, -1 overfilled with a puff. `lesion` is a radius; keep it to about 120.
- Parts: bone, root, canal, and when used fill (wipe, dir down), puff, lesion.
- 980 x 730, origin centre, 110 units = 1 mm.
- `.at`: constriction (36,62), foramen (84,164), apex (53,172) at the default curve; also path (canal centre line, top to foramen), laterals, mm.

`K.lesion(S,{x,y,s,z,r=200,kind:'granuloma'|'cyst'|'abscess',seed,bed=false})`
- Parts: capsule, core, and bed (the hollow in the bone, with `bed:true`). About 2.1r wide, 2.6r with bed.
- On a tooth or jaw, add it at the root tip, for example x -105, y 352, r 56.

`K.rootSection(S,{x,y,s,z,canals:1|2|'joined',pulp,seed})`
- Parts: root, canals[], isthmus (joined only). 890 x 580, or 660 x 600 with one canal.
- Canal centres x -212 and 206 (one canal: 0). `.at.canals`, `.at.isthmus`.

`K.occlusal(S,{x,y,s,z,upper=false,canals=3 (upper 4),access=true,pulp='pdl',seed})`
- Parts: crown, access, orifices[]. 815 x 630, upper 735 x 680. Mesial left, facial up.
- Lower orifices: (-176,-92), (-172,98), (120,6). With 4 canals the distal pair is (118,-58), (116,66). With 5, add (-182,4).
- Upper orifices: MB (-168,-92), DB (86,-78), P (-52,132), MB2 (-138,-14). `.at.orifices`, `.at.access` (box).

`K.boneBlock(S,{x,y,s,z,w=900,h=640,seed,cell=88,cortex=true,depth=46,marrow=true})`
- Parts: floor, back, mid, front. The cells are real openings; `marrow:false` lets the scene show through.

`K.sinus(S,{x,y=1010,s=.8,z,pulp,neighbours=true,gap=398,swell=0,seed})`
- Parts: cavity, membrane, swell (wipe up), bone, gum, teeth[], tooth. `swell` is 0-1, or a height.
- Tooth coordinates, crown down, bleeds off both sides. Crest y -30, root tips about y -326. `.at.floor(x)`, `.at.tips`.

`K.pulpTree(S,{x,y,s,z,body=true,seed,red=false})`
- Parts: body, vein, nerve, artery (the last three wipe up). Crown pulp at 3.4x, about 700 x 730.

`K.canalWall(S,{x,y,s,z,fluid='sky'|null,film='cream'|null,depth=.55,filmDepth=.3,open=true,seed,w=960})`
- Parts: wall, plugs (fluid in the tubules, wipe down), fluid (on the surface, wipe right), tags and film (sealer in the tubules and on the surface; animate wipe 0 to 1).
- 960 x 580. Canal surface on top (y -250 back to -24 front), broken face below to y 330.
- `.at.surface`, `.at.back`, `.at.tubules`; `.at.in(i,t)` = the point t (0-1) down tubule i, for placing bacteria.
- `open:false` = smear layer over the tubule mouths.

## Instruments, documents, people and things

Colours are palette names or `#rrggbb`. Unless noted, each prop takes `x,y,s,z` and sizes are at s=1. The working tip is at 0,0 pointing down, so `rot` turns it about the tip.

**Redrawn. Names, sizes, tip positions, .parts and helpers are unchanged.**
- `K.file({color='purple',len=360,iso,rot})` tip 0,0, flutes to 68% of len, top y -(len+170), `.parts.shaft/.stop/.handle`. The ISO number follows the colour (purple 10, white/cream 15, yellow/gold 20, red 25, blue 30, green 35, night 40); `iso:''` hides it.
- `K.syringe({fluid='gold',rot})` needle tip 0,0, top y -662, `.parts.needle/.hub/.barrel/.plunger/.fluid/.glass/.flange`. Plunger y +70 matches fluid wipe .68.
- `K.balance({color='gold',arm=300})` `.tilt(t,deg)`, `.parts.post/.base/.beam/.knob/.left/.right`. Things stand on a pan at y 200; base bottom y 252.
- `K.clock({r=230,color='cream',rim='gold'})` no `s`, outer radius r+34, `.parts.rim/.face/.hour/.min/.pin/.glass`.
- `K.calendar({label,sub})` page 380x420 (y -190 to 230), `.page(t,label,sub,d)`, `.parts.back/.coil`.
- `K.study({title,year,result,w=420,h=540,color,rot})` one sheet.
- `K.film({w=560,h=720,rot})` empty framed film, `.parts.frame/.glass`.
- `K.magnifier({r=170,rot,glass=true})` clear radius r, outer r+34, handle end r+262, `.parts.handle/.ring/.glass`.
- `K.pill({a='gold',b='cream',rot=30})` 260x104, `.parts.body/.cap`.
- `K.stat({w=220,h=320,color,label,value,sub,size,ink})` and `K.bar({w=150,h=400,color})` stand on y.
- `K.panel({w=900,h=660,rot})` keep content 24 px inside the stitched foil edge.
- `K.grid({shape:'mini'|'person',cols,rows,gap,s,color,on})` `.enter(t,d)`, `.light(t,count,d,from)`. Lit copies live in `.on`; end them too (`g.on.forEach(q=>q.t1=T)`).
- `K.microbe({r=40,color,seed,kind:'cocci'|'rod'})`.

**Instruments**
- `K.paperPoint({len=440,wet=0,bent=0,size=35,tint})` wet is the soaked share from the tip (0-1), `.soak(t,share,d)`, `.parts.dry/.wet`.
- `K.paperPoints({sizes=[15,20,25,30,35,40],title='PAPER POINTS',gp=false})` pack 460x330, centred, one sheet.
- `K.gpCone({len=440,size=35,bent=0,sealer=0,color})` `.coat(t,share,d)`, `.parts.cone/.sealer`.
- `K.needle({len=430,stop=250,bend=0,color='yellow',jet='sky'})` 30G, closed tip, side vent on the right y -36 to -11. `.flow(t0,t1)` shows the jet (hidden otherwise). `.parts.jet/.shaft/.stop/.hub`.
- `K.sealerSyringe({label='BIOCERAMIC',sub='SEALER'})` to y -658, `.squeeze(t,d)`, `.parts.bead/.tip/.plunger/.barrel`.
- `K.vacuumTip({color='blue2'})` hose to about (96,-630), `.parts.tip/.hub`.
- `K.plugger({hot=0,w=9})` depth rings y -60/-96/-132, handle x 10 to y -640, `.heat(t,0-1,d)`, `.parts.body/.heat/.glow`.
- `K.explorer()` DG16, handle x 35 to y -636, second tip y -714, `.parts.body`.
- `K.handpiece({bur:'round'|'endoZ'|'diamond'})` bur tip 0,0, head y -214 to -98, body to (510,-350), `.parts.bur/.body`.
- `K.ultrasonicTip()` handle x 77 to y -660, `.buzz(t0,t1)`, `.parts.tip/.body`.
- `K.mirror()` glass centre 0,0, r 84 (ring 99), handle down x 27 to y 640, `.parts.handle/.head`.
- `K.apexLocator({reading=3})` 500x430 centred. Scale 3, 2, 1, 0.5, APEX (0), over (-1). `.read(t,value,d)`, `.parts.body/.needle/.hub/.value/.unit`. It is labelled "meter reading", not mm.
- `K.microscope({beam=true})` lens centre 0,0, head to y -440, eyepieces upper left, arm to (470,-520), beam to y 560, `.parts.beam/.arm/.body`.
- `K.clampDam({color='blue2',access=true,frame=true,orifices=4})` occlusal view, tooth centre 0,0, about 310 wide, sheet 620, frame 660, `.parts.dam/.frame/.tooth/.clamp`.
- `K.scan({w=420,h=540,lesion=true,filled,healed,rot})` periapical radiograph with clip, one sheet, centred. `healed` shrinks the lesion.
- `K.cbct({lesion=true,filled})` screen 600x480 centred, main slice x -276..122, y -206..186, `.parts.body/.lesion/.root/.cross`.

**People and things**
- `K.person({role:'patient'|'resident',skin:'light|tan|brown|deep',hair:'short|long|bun|curly|cap|none',hairColor:'black|brown|blond|red|grey',clothes,mood:'calm|worried|pain',pose:'rest|cheek|open|clasp|point|down'})`
  - Origin is the middle of the waist. Tuck the waist behind the ground, because resting hands hang just below y 0.
  - Body 340 wide, `open` about 700 wide. Head top y -612, neck -350, shoulders (±146,-262).
  - `pain` starts with the hand on the cheek. When switching later, call both `.mood(t,'pain')` and `.pose(t,'cheek',d)`.
  - `.nod(t,deg,d)`. `.parts.back/.torso/.head/.face/.moods/.hair/.armL/.armR` (each arm has `.fore`).
- `K.pillBottle({label='IBUPROFEN',sub='400 mg',color})` stands on y 0, 220x390, `.parts.body/.cap`.
- `K.icePack()` 360x270 centred.
- `K.hourglass({sand='gold'})` 280x470 centred, `.run(t,d)`, `.parts.frame/.back/.top/.bottom/.stream/.glass`.
- `K.sign({text,sub,color='green',kind:'hang'|'post',size=64,w,h,ink})` hang: board centre 0,0. post: stands on y 0.

`lit` (from the scene's second argument) = `{cut,hole,plies,line,dot,txt,foil,free,strips,metal}`. `lit.free(S,[x0,y0,x1,y1],c=>{...},{x,y,z,lift})` makes a free-form sprite whose outline and shadow come from what you draw.

## Backdrop

Designs come from the folder number. By hand: `S.opts.backdrop=0..5` for all zones, or `[header,middle,ground]`.

| | Header | Middle | Ground |
|---|---|---|---|
| 0 | rays and rosette | vaults | strata with nerve and vessel canal |
| 1 | contour plies | strata | lit bone windows |
| 2 | pleated fans | trabecular lattice | roots of one quadrant in their sockets, a nerve branch to each apex (mirrored on odd numbers) |
| 3 | vellum scales | hanging fronds | relief map with gold peaks |
| 4 | canyon strata | growth rings | scales with lit windows |
| 5 | trabecular lattice | row of molar roots | vessel and nerve trees |

Options:
- `S.opts.glowAt=[x,y]`: moves the pool and the planes round it (default 540,960).
- `S.opts.frame=false`: no wings or corners.
- `S.opts.ground=false`: no ground.
- `S.opts.scrim=false`: in a `house` world the header hangs behind the art. In other worlds there is no header relief.

Landmarks:
- **Header edge** follows the text. The lowest ply ends about 20 px lower, so keep labels below about y 640.

| Header text | Edge at y |
|---|---|
| one line | 520 |
| one line + subline | 560 |
| two lines | about 597 |
| two lines + subline | about 612 |

- **Ground**: rim y 1404 ±15, calm to about 1600, richest 1610-1800. On the cover it sits 112 px lower.
- **Wings** (y 610-1325): reach at most 56 px in, 73 px with their soft shadow (measured). Contour-ply wings go with middles 0, 3 and 5, frond wings with 1, 2 and 4.
- **Corners**: about 300 x 300.
