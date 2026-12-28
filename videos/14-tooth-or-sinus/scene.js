// Tooth or sinus? Hero: a coronal section of the face with one open and one packed maxillary sinus.
module.exports=(S,{K,G,D,PAL,mix,lerp,clamp,rng,E})=>{
const at=(b,w,n)=>S.at(b,w,n),B=S.B,P=c=>PAL[c]||c;
S.world('house');S.dust({n:12});
S.headline('b1',{sub:'Check the teeth under a cloudy sinus',width:930,size:116});
S.headline('b2',{sub:'134 ENT patients, one side affected'});
S.headline('b3',{sub:'105 confirmed cases, four centers'});
S.headline('b6',{sub:'96 patients, tooth extracted'});
S.headline('b7',{sub:'Position statement, 2018'});
S.headline('b8',{sub:'Both small and retrospective',text:'Two studies\nsplit'});
// two lit discs of paper far behind the art: depth whenever the stage opens up
const halo=[S.paper(G.ellipse(540,985,520),{color:'#282f44',to:'#283c60',z:-420,lift:34,thick:5,res:.8}),S.paper(G.ellipse(540,985,392),{color:'#2f374d',to:'#2f4870',z:-340,lift:30,thick:5,res:.8})];halo.forEach((d,i)=>d.set(-2,{s:0}).sway({x:6,y:5,period:9+i*2,phase:i*.3}));
const haloIn=t=>halo.forEach((d,i)=>d.to(t+i*.08,{s:1},.65,'soft')),haloOut=t=>halo.forEach((d,i)=>d.to(t+(1-i)*.05,{s:0},.4,'in'));

// ---------- helpers ----------
const mir=s=>s.map(p=>p.map(([x,y])=>[1080-x,y])),off=G.offset;
const fillP=(c,s,col)=>{c.fillStyle=P(col);c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fill('evenodd')};
const wave=(base,amp,seed)=>{const r=rng(seed),a=r()*6,b=r()*6;return x=>base+amp*(Math.sin(x/58+a)*.62+Math.sin(x/25+b)*.34)};
// part of an outline that lies below a wavy line: a sheet of cloudy filling
const below=(shape,f)=>{const p=shape[0],n=p.length,ins=p.map(([x,y])=>y>f(x)),i0=ins.findIndex((v,i)=>v&&!ins[(i-1+n)%n]);if(i0<0)return shape;const run=[];for(let i=i0;ins[i%n]&&run.length<n;i++)run.push(p[i%n]);const a=run[run.length-1],b=run[0],w=[];for(let j=0;j<=50;j++){const x=lerp(a[0],b[0],j/50);w.push([x,f(x)])}return[[...run,...w]]};
const flat={lift:0,thick:0,rim:0,shadow:0};
const CLOUD=['#dba038','#eec465','#d8a849','#f1d892','#e3bd62','#efe2bd'];
// levels from low to high; returns nodes low to high. They grow from the sinus floor.
const cloud=(hole,levels,floor,o={})=>levels.map((y,i)=>{const s=y===null?off(hole,10):below(off(hole,10),wave(y,o.amp??15,i*7+(o.seed||3))),b=G.bbox(s);return S.paper(s,{color:CLOUD[i],to:mix(CLOUD[i],'#a8752a',.35),lift:9,thick:4,rough:2.4,px:b.x+b.w/2,py:floor})});
const lesion=(x,y,r,seed=3)=>{const g=S.group({x,y});g.glow=S.glow({x:0,y:0,r:r*2.5,color:'#ff5a3c',a:.5});g.add(g.glow,S.paper(G.blob(0,0,r,r*.92,{seed,amp:.16}),{color:'#a92f33',to:'#7c1f2a',lift:7,thick:3}),S.paper(G.blob(0,0,r*.72,r*.64,{seed:seed+4,amp:.16}),{color:'red',to:'pulp',lift:3,thick:2}),S.paper(G.blob(-r*.12,-r*.12,r*.32,r*.27,{seed:seed+8,amp:.2}),{color:'#f6a27a',lift:0,thick:0,rim:0}));return g};
const pulse=(g,t0,t1,k=1.12,p=.9)=>{for(let t=t0;t+p<=t1;t+=p){g.to(t,{s:k},p*.42,'sine').to(t+p*.45,{s:1},p*.5,'sine')}return g};

// ---------- upper teeth, roots up. y=0 is the CEJ, tips near -355, cusps near 220 ----------
const T2={ // coronal cut: palatal root left, facial root right
 outer:'M-132 14 C-138 -50 -150 -110 -156 -170 C-166 -240 -160 -300 -138 -352 C-130 -372 -108 -372 -100 -352 C-84 -290 -62 -220 -34 -150 C-20 -118 -4 -100 8 -100 C22 -102 34 -124 46 -156 C66 -220 78 -290 88 -346 C94 -368 116 -370 124 -350 C144 -296 150 -230 146 -166 C142 -106 136 -50 132 14 C150 60 164 110 152 160 C144 202 112 226 80 214 C54 204 34 186 4 172 C-24 188 -50 214 -84 220 C-124 226 -152 200 -158 158 C-164 106 -150 60 -132 14Z',
 dentin:'M-114 10 C-120 -50 -134 -110 -141 -170 C-149 -236 -145 -296 -126 -342 C-120 -354 -116 -354 -111 -342 C-96 -282 -74 -212 -46 -144 C-28 -104 -8 -84 8 -84 C26 -86 42 -110 58 -150 C78 -214 90 -284 98 -336 C102 -350 110 -350 114 -338 C130 -290 136 -228 132 -166 C128 -106 120 -50 112 10 C122 50 128 92 114 128 C98 154 74 152 52 144 C34 136 20 126 4 122 C-14 128 -32 144 -58 152 C-86 158 -108 146 -120 120 C-128 86 -124 48 -114 10Z',
 pulp:'M-66 40 C-76 74 -74 94 -66 100 C-54 84 -40 66 -24 58 C-4 52 16 52 30 58 C44 66 56 84 66 98 C76 86 76 64 66 36 C64 0 70 -46 86 -112 C100 -182 107 -250 109 -326 C99 -260 82 -190 60 -128 C46 -88 32 -58 16 -42 C4 -34 -12 -36 -26 -48 C-46 -70 -64 -104 -80 -148 C-100 -212 -112 -272 -119 -330 C-125 -262 -122 -196 -108 -130 C-94 -60 -74 -6 -66 40Z'};
const T3={ // facial view: mesial and distal facial roots in front, palatal root behind
 pal:'M-56 -30 C-62 -140 -58 -240 -38 -330 C-28 -374 -4 -388 12 -378 C32 -366 42 -330 46 -290 C54 -210 56 -120 52 -30Z',
 outer:'M-128 12 C-140 -60 -160 -130 -168 -200 C-174 -262 -160 -322 -132 -354 C-120 -368 -102 -362 -98 -344 C-90 -280 -76 -210 -50 -140 C-34 -104 -16 -90 0 -90 C16 -90 30 -106 44 -140 C64 -206 84 -276 108 -336 C116 -356 136 -356 142 -338 C156 -290 160 -230 154 -170 C148 -108 136 -50 126 12 C148 56 172 102 166 154 C158 200 126 222 90 214 C58 206 30 184 4 172 C-22 186 -50 212 -86 218 C-126 222 -160 198 -166 154 C-172 102 -150 58 -128 12Z',
 dentin:'M-110 8 C-122 -60 -143 -130 -152 -200 C-158 -254 -146 -308 -124 -338 C-117 -346 -113 -346 -110 -336 C-102 -274 -88 -204 -62 -134 C-44 -92 -20 -74 0 -74 C20 -74 40 -92 56 -134 C76 -200 96 -270 118 -326 C122 -336 128 -336 130 -326 C142 -284 145 -228 140 -170 C134 -108 120 -50 108 8 C126 54 138 92 128 126 C114 154 88 154 62 144 C42 134 22 124 4 122 C-16 126 -36 144 -62 152 C-92 158 -118 144 -128 120 C-136 88 -126 52 -110 8Z',
 pulp:'M-64 34 C-76 72 -76 92 -68 100 C-54 84 -40 66 -24 58 C-4 52 16 52 30 58 C46 66 58 84 70 98 C78 88 78 64 66 32 C66 -10 78 -60 92 -118 C108 -186 118 -250 124 -314 C110 -254 92 -190 72 -132 C56 -86 40 -54 20 -40 C4 -32 -12 -32 -24 -40 C-48 -58 -66 -92 -82 -138 C-102 -204 -112 -266 -118 -328 C-128 -264 -128 -200 -114 -134 C-100 -64 -74 -10 -64 34Z'};
const T1={ // upper premolar
 outer:'M-84 12 C-92 -60 -84 -150 -66 -230 C-54 -290 -36 -336 -14 -352 C0 -362 14 -356 22 -340 C46 -296 66 -230 78 -150 C88 -90 90 -40 84 12 C104 56 120 104 108 148 C92 186 50 200 2 218 C-46 200 -92 186 -108 148 C-120 104 -104 56 -84 12Z',
 dentin:'M-68 8 C-76 -60 -68 -148 -52 -226 C-42 -280 -26 -322 -8 -336 C2 -342 8 -338 14 -328 C34 -286 52 -226 62 -148 C70 -90 74 -40 68 8 C84 52 86 92 74 118 C54 136 28 144 2 156 C-26 144 -54 136 -74 118 C-86 92 -84 52 -68 8Z',
 pulp:'M-30 10 C-36 40 -38 66 -28 86 C-18 74 -8 68 2 66 C12 68 22 74 32 86 C40 66 38 40 32 10 C30 -60 24 -140 14 -220 C10 -262 4 -292 -2 -312 C-10 -280 -18 -240 -22 -190 C-30 -120 -30 -60 -30 10Z'};
const tooth=(kind,{x=0,y=0,s=1,pulp='pulp'}={})=>{const g=S.group({x,y,s}),p={},root=mix('dentin','marrow',.42);
 if(kind.pal)g.add(p.pal=S.paper(kind.pal,{color:mix('dentin','marrow',.62),to:mix('dentin','marrow',.8),lift:4,thick:3}));
 p.outer=S.paper(kind.outer,{color:'enamel',to:mix('enamel','dentin',.25),lift:13,thick:4,res:1.4,paint:c=>{c.fillStyle=root;c.beginPath();c.moveTo(-260,-10);c.quadraticCurveTo(0,34,260,-10);c.lineTo(260,-460);c.lineTo(-260,-460);c.fill()}});
 p.dentin=S.paper(kind.dentin,{color:'dentin',to:mix('dentin','marrow',.25),lift:2,thick:0,rim:-1,res:1.4});
 p.pulp=S.paper(kind.pulp,{color:pulp,to:mix(pulp,'pdl',.25),lift:2,thick:0,rim:-1,res:1.4});
 g.add(p.outer,p.dentin,p.pulp);g.parts=p;g.kind=kind;
 // same canal shape in gutta-percha, packed from the root tips toward the crown
 g.fill=(t,d=.9)=>{const q=S.paper(kind.pulp,{color:'orange',to:mix('orange','rust',.3),lift:1,thick:0,rim:-1,dir:'down',res:1.4});g.add(q);q.set(-2,{wipe:0});if(t<0)q.set(-1,{wipe:1});else q.to(t,{wipe:1},d,'io');return q};
 return g};
const socket=(kind,x,y,s,top)=>S.paper(G.tf(off(G.svg(kind.outer),12).map(p=>p.map(([a,b])=>[a,Math.min(b,top)])),{x,y,s}),{color:'pdl',...flat,rough:.5});

// ---------- the coronal face ----------
const sinR=G.smooth([[678,716],[728,692],[810,684],[896,692],[952,722],[968,780],[946,850],[918,915],[886,968],[838,998],[780,997],[722,982],[688,935],[676,860],[674,780]]),sinL=mir(sinR);
const noseR=[[541,628],[562,640],[582,690],[596,740],[620,792],[640,850],[648,918],[636,974],[600,998],[541,1002]];
const nose=G.smooth([...noseR,...noseR.slice().reverse().map(([x,y])=>[1080-x,y])]);
const sym=r=>G.smooth([...r,...r.slice().reverse().map(([x,y])=>[1080-x,y])]);
const face=S.group({px:540,py:960}),FT={x:806,y:1194,s:.5};
const add=(...n)=>{face.add(...n);return n[0]};
add(S.paper(sym([[600,330],[790,360],[940,440],[1016,570],[1040,720],[1034,860],[1006,990],[984,1120],[958,1260],[916,1420],[860,1540],[600,1560]]),{color:'#d9a184',to:'#a9654f',lift:26,thick:6,res:1}));
add(S.paper(sym([[600,356],[780,386],[920,462],[990,580],[1016,720],[1010,860],[982,990],[960,1120],[932,1260],[890,1420],[836,1540],[600,1560]]),{color:'#b8604f',to:'#8d3f3b',lift:5,thick:3,res:1,paint:c=>{c.strokeStyle='rgba(90,24,26,.28)';c.lineWidth=4;for(const d of[-1,1])for(let i=0;i<9;i++){c.beginPath();c.moveTo(540+d*(470-i*5),820+i*16);c.quadraticCurveTo(540+d*(452-i*7),1060,540+d*(400-i*8),1420);c.stroke()}}}));
// mouth and tongue
add(S.paper(sym([[560,1030],[700,1060],[900,1110],[950,1180],[944,1290],[900,1420],[840,1520],[600,1540]]),{color:'#3a1a22',to:'#1b1626',lift:2,thick:0,rim:-1,res:1}));
add(S.paper(sym([[560,1136],[630,1146],[690,1190],[706,1270],[690,1360],[660,1480],[600,1520]]),{color:'#cf6f72',to:'#94404a',lift:16,thick:5,res:1,paint:c=>{c.strokeStyle='rgba(110,30,40,.4)';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(540,1146);c.quadraticCurveTo(534,1220,540,1330);c.stroke()}}).sway({y:3,period:4}));
// open air: deep navy, with a lighter step so the hole has depth
for(const h of[sinL,sinR])add(S.paper(off(h,8),{color:'#0a1128',to:'#13234a',...flat}));
add(S.paper(off(nose,8),{color:'#0d1026',to:'#1a1b36',...flat}));
for(const h of[sinL,sinR])add(S.paper(G.add(off(h,8),off(h,-20)),{color:'#24427a',to:'#1b3266',lift:8,thick:3}));
const fills=cloud(sinR,[930,868,806,754,714,null],1000);add(...fills.slice().reverse());
const drops=[...Array(13)].map((_,i)=>add(S.paper(G.blob(0,0,8+i%4*4,8+i%3*5,{seed:i+2,amp:.16}),{x:858,y:972,color:CLOUD[1+i%3],to:'#c98f2f',lift:9,thick:3})));
const bubs=[0,1,2].map(i=>add(S.paper(G.ellipse(0,0,13+i*4),{x:812+i*24,y:972,a:0,color:'#f6dc8c',to:'#d8a849',lift:8,thick:3})));
for(const h of[sinL,sinR])add(S.paper(G.add(off(h,8),off(h,-7)),{color:'#dd8f98',to:'#b7606c',lift:4,thick:2}));
// septum and turbinates
add(S.paper(sym([[549,628],[547,760],[552,880],[550,1006]]),{color:'gum',to:'#b7606c',lift:8,thick:3}));
const turb=['M600 716 C578 722 560 756 562 792 C564 820 586 830 600 818 C610 806 602 792 592 794 C592 776 604 758 618 756Z','M656 858 C624 846 588 856 574 888 C564 920 578 950 604 948 C624 946 626 920 610 914 C620 904 640 902 656 904Z'];
for(const d of turb){const s=G.svg(d);add(S.paper(s,{color:'#e39aa3',to:'#b85f6b',lift:9,thick:4}));add(S.paper(mir(s),{color:'#e39aa3',to:'#b85f6b',lift:9,thick:4}))}
// maxilla
const bonePaint=(seed,n,x0,x1,y0,y1)=>c=>{const r=rng(seed);for(let i=0;i<n;i++){const X=lerp(x0,x1,r()),Y=lerp(y0,y1,r()),R=4+r()*9,k=r();c.fillStyle=k>.5?'rgba(176,132,74,.75)':'rgba(196,154,94,.65)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.3)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}};
const ostR=G.tf(G.rrect(-32,-9,64,18,9),{x:652,y:772,rot:-24});
add(S.paper(G.add(sym([[600,480],[780,490],[930,530],[996,610],[1006,710],[1000,810],[974,890],[956,970],[950,1050],[936,1116],[900,1150],[806,1156],[722,1150],[692,1104],[668,1062],[610,1046]]),sinR,sinL,nose),{color:'bone',to:mix('bone','marrow',.4),lift:12,thick:5,res:1.1,paint:bonePaint(4,420,60,1020,500,1160)}));
for(const o of[ostR,mir(ostR)])add(S.paper(o,{color:'#141432',...flat,rough:.6}));
// orbits
for(const h of[0,1]){const m=s=>h?mir(s):s;add(S.paper(m(G.blob(806,582,94,86,{seed:5,amp:.05})),{color:'#eeb070',to:'#d08a55',lift:3,thick:0,rim:-1}));add(S.paper(m(G.add(G.ellipse(806,515,30,10),G.ellipse(806,649,30,10),G.ellipse(735,582,10,28),G.ellipse(877,582,10,28))),{color:'#b4504a',to:'#8d3a3a',lift:3,thick:2}));add(S.paper(m(G.ellipse(806,582,56)),{color:'#e4dfd6',to:'#b9c3d0',lift:7,thick:3}));add(S.paper(m(G.ellipse(806,582,43)),{color:'#a9bfda',to:'#7f9cc2',lift:1,thick:0,rim:-1}))}
// teeth in their sockets
for(const X of[FT.x,1080-FT.x])add(socket(T2,X,FT.y,FT.s,-40));
const les=lesion(860,1022,46);add(les);
add(S.paper(sym([[560,1040],[616,1044],[672,1062],[698,1104],[724,1128],[806,1136],[892,1130],[922,1104],[934,1060],[956,1066],[958,1112],[938,1166],[900,1192],[806,1184],[712,1192],[678,1166],[654,1108],[606,1078],[560,1072]]),{color:'gum',to:mix('gum','pulp',.3),lift:9,thick:4,res:1.2}));
const tR=tooth(T2,{...FT,pulp:'pdl'}),tL=tooth(T2,{x:FT.x,y:FT.y,s:FT.s,pulp:'pulp'});const tLg=S.group({x:1080});tLg.k.sx=[{t:-1e9,d:0,a:-1,b:-1,e:E.lin}];tLg.add(tL);add(tLg,tR);

// ---------- scope, swab ----------
const scope=({len=440,...o}={})=>{const g=S.group(o),p={},k=len-440,mv=q=>G.tf(q,{y:k});
 p.beam=S.dyn((c,t)=>{const L=230,w=104,q=c.createLinearGradient(0,0,0,-L);q.addColorStop(0,'rgba(255,240,190,.75)');q.addColorStop(.5,'rgba(255,226,150,.32)');q.addColorStop(1,'rgba(255,226,150,0)');c.globalCompositeOperation='screen';c.fillStyle=q;c.beginPath();c.moveTo(-8,0);c.lineTo(-w,-L);c.quadraticCurveTo(0,-L-50,w,-L);c.lineTo(8,0);c.fill();c.globalCompositeOperation='source-over'});
 p.tube=S.paper(G.rrect(-12,0,24,len,6),{color:'#e8edf3',to:'#9fb0c6',lift:26,thick:4});p.tip=S.paper(G.rrect(-13,-3,26,22,5),{color:'navy',lift:3,thick:2});p.lens=S.paper(G.ellipse(0,3,7,5),{color:'yellow',...flat});
 p.collar=S.paper(mv(G.rrect(-24,404,48,34,8)),{color:'gold',to:'gold2',lift:24,thick:4});p.post=S.paper(mv(G.rrect(20,446,56,24,8)),{color:'steel',lift:18,thick:3});p.head=S.paper(mv(G.rrect(-42,432,84,210,20)),{color:'navy2',to:'navy',lift:28,thick:7,paint:c=>{c.translate(0,k);c.fillStyle=P('blue2');c.fillRect(-42,470,84,12);c.fillRect(-42,600,84,12);c.fillStyle=P('gold');c.beginPath();c.arc(0,540,15,0,7);c.fill()}});p.cable=S.paper(mv(G.strip([[0,630],[10,740],[60,860],[40,1000]],22)),{color:'navy',lift:18,thick:4});
 g.add(p.beam,p.cable,p.tube,p.tip,p.lens,p.post,p.head,p.collar);g.parts=p;return g};
const swab=(o={})=>{const g=S.group(o);g.add(S.paper(G.strip([[14,12],[224,122]],15),{color:'cream',to:'tan',lift:20,thick:4}));g.add(S.paper(G.blob(0,0,46,42,{seed:6,amp:.1}),{color:'#eaf5ff',to:'#8fc0ee',lift:22,thick:6}));const r=rng(5);for(let i=0;i<9;i++){const a=r()*6.28,d=10+r()*30;g.add(S.paper(G.star(Math.cos(a)*d,Math.sin(a)*d*.9,2.5,7+r()*5,6,r()*60),{color:'white',lift:1,thick:0,rim:0}))}
 g.add(S.dyn((c,t)=>{for(let i=0;i<5;i++){const u=(t*.9+i*.2)%1,a=i*1.3+4;c.fillStyle=`rgba(214,234,255,${.5*(1-u)})`;c.beginPath();c.arc(Math.cos(a)*(34+u*46),-26-u*62+Math.sin(a)*18,8+u*15,0,7);c.fill()}}));return g};
const ring=(parent,x,y,t,o={})=>{const n=S.dyn((c,q)=>{for(const k of[0,.18]){const u=clamp((q-t-k)/.75);if(u<=0||u>=1)continue;c.globalAlpha=1-u;c.strokeStyle=P(o.color||'yellow');c.lineWidth=(o.w||14)*(1-u*.7);c.beginPath();c.arc(x,y,lerp(o.r0||40,o.r1||170,E.out(u)),0,7);c.stroke()}},{z:o.z??80});n.show(t);n.hide(t+1.1);if(parent)parent.add(n);return n};

// ========== b1: the infection breaks through the floor, the sinus packs ==========
const tInf=at('b1','infect')-.1,tSin=at('b1','sinus')-.15;
face.from(-.6,{y:'+=60',s:.95},1.1,'soft');
// wide at first, in on the tooth, then back out to the pair of windows
S.cam.set(-9,{s:.93,x:0,y:-30}).to(-.1,{s:1.23,x:196,y:26},1.5,'sine');
les.glow.set(-2,{a:.9});les.set(-2,{s:.74}).to(-.1,{s:.92},.3,'sine').to(.2,{s:.76},.32,'sine').to(.55,{s:.96},.3,'sine').to(.86,{s:.78},.3,'sine').to(1.18,{s:1},.3,'sine').to(1.5,{s:.8},Math.max(.1,tInf-1.55),'sine').to(tInf,{s:1.16,y:1006},.5,'spring').to(tInf+.6,{s:1},.4,'sine');
les.glow.to(tInf+.8,{a:.5},.6);
// droplets thrown up into the window as the floor gives way
drops.forEach((d,i)=>{const u=tInf+.02+i*.035,k=i/(drops.length-1),px=lerp(-150,40,(i*5%drops.length)/(drops.length-1)),h=110+95*Math.sin(i*2.4+1)+60*k;d.show(u);d.to(u,{x:'+='+px},.95,'lin').to(u,{y:'-='+h,rot:200},.42,'out').to(u+.42,{y:'+='+(h+30)},.55,'in');d.hide(u+.98)});
const tTo1=at('b1','tooth')-.12;tR.to(tTo1,{s:.57},.2,'out').to(tTo1+.2,{s:.5},.45,'spring');ring(face,806,1240,tTo1+.05,{r0:70,r1:170,w:12});S.sfx(tTo1,'pop',.5);
ring(face,860,1010,tInf+.02,{color:'#ff8a5c',r0:30,r1:150});S.sfx(tInf,'tear',.8);
fills.forEach(f=>f.set(-2,{sy:0}));
// a first pool already lies on the floor of the sick side, bubbling, before the floor gives way
fills[0].set(-2,{sy:.42}).to(.1,{sy:.56},.55,'sine').to(.7,{sy:.48},.5,'sine').to(1.25,{sy:.6},Math.max(.2,tInf-1.3),'sine').to(tInf+.12,{sy:1},.7,'soft');
bubs.forEach((b,i)=>{for(let k=0;k<2;k++){const u=-.35+i*.42+k*1.05;if(u+.9>tInf+.3)continue;b.set(u,{y:972,s:.3,a:1}).to(u,{y:846-i*26,s:1},.85,'out').to(u+.62,{a:0,s:1.35},.23,'in')}b.hide(tInf+.3)});
[1,2,3,4].forEach((k,i)=>{fills[k].to(tSin-.25+i*.17,{sy:1},.7,'soft');S.sfx(tSin-.25+i*.17,'slide',.35+.05*i)});
fills.forEach((f,i)=>f.sway({x:2.5,y:2,period:3.6+i*.5,phase:i*.21}));
S.cam.to(tSin+.42,{s:.95,x:0,y:-24},1.05,'io');
S.coverAt=B.b1.t1+.05;S.coverCam={s:1.1,x:0,y:96};

// ========== b2: that packed sinus becomes a to-scale stack of causes ==========
const tCom=at('b2','completely')-.1,tOp=at('b2','opaque')-.12,t45=Math.max(at('b2','45%')-.1,tOp+.55),tDen=at('b2','dental')-.1,tTum=at('b2','tumors')-.1;
S.cam.to(B.b2.t0+.35,{s:1.36,x:234,y:-74},Math.max(1.2,tCom-B.b2.t0-.9),'io');
ring(face,820,840,at('b2','one')-.05,{r0:120,r1:230,w:12});
fills[5].to(tCom,{sy:1},.55,'soft');S.sfx(tCom,'thud',.5);[4,3,2,1,0].forEach((k,i)=>fills[k].to(tCom+.1+i*.03,{sy:1.045},.16,'sine').to(tCom+.28+i*.03,{sy:1},.3,'sine'));S.cam.to(tCom+.05,{s:1.42},.5,'back');
// the window becomes a tall well in a slab of bone: its whole height is every opaque case
const CX=296,CW=356,BASE=1258,U=5.8,TOP=BASE-100*U,well=G.rrect(CX-CW/2,TOP,CW,100*U,26);
const stack=S.morph(off(sinR,2),off(well,4),{color:CLOUD[3],to:'#c99a3c',lift:16,thick:5,z:20});stack.k.m=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];
stack.from(tOp-.14,{a:0},.14,'lin').to(tOp,{m:1},.6,'io');S.sfx(tOp,'whoosh',.7);
face.to(tOp,{y:1500},.5,'in').set(tOp+.51,{a:0});haloIn(tOp+.1);
S.cam.to(tOp,{s:1,x:0,y:0},.55,'io');
const lip=S.paper(G.add(off(well,6),off(well,-7)),{color:'#dd8f98',to:'#b7606c',lift:5,thick:2,z:39,order:39}),slabB=S.paper(G.add(G.rrect(CX-CW/2-48,TOP-44,CW+96,100*U+84,44),well),{color:'bone',to:mix('bone','marrow',.45),lift:24,thick:8,z:40,order:40,paint:bonePaint(17,230,60,540,650,1350)});
for(const n of[lip,slabB])n.from(tOp+.16,{y:'+=760',rot:5},.62,'soft');S.sfx(tOp+.5,'thud',.5);
// layers of the filling, each as tall as its share, all counted from the same floor
const slab=(lo,hi,c,o={})=>{const h=(hi-lo)*U;return S.paper(G.rect(-CW/2-6,-h,CW+12,h),{x:CX,y:BASE-lo*U,px:0,py:0,z:30,order:30,rough:2,color:c,to:mix(c,'night',.14),lift:12,thick:5,dir:'up',...o})};
const label=(txt,sz,h,ink)=>c=>{c.fillStyle=P(ink);c.textAlign='center';c.font='700 '+sz+'px Int700';const L=txt.split('\n');L.forEach((l,i)=>c.fillText(l,0,-h/2+sz*.36+(i-(L.length-1)/2)*sz*1.1))};
const gold=slab(0,45,'yellow',{paint:label('Dental',62,45*U,'night')});gold.from(t45,{wipe:0},.75,'out').sfx(t45,'slide',.8);
const other=slab(45,81,'steel',{order:29,paint:label('Other\ninflammation',44,36*U,'night')});other.from(tDen+.42,{wipe:0},.4,'out');
const n45=S.counter({x:776,y:914,size:222,suffix:'%',color:'yellow',z:50,ls:-.04});n45.from(t45,{a:0,x:'-=60'},.35,'out');n45.to(t45,{v:45},.75,'out');
// the tooth plugs its root tips into the gold layer
const mol=S.group({x:730,y:BASE-22.5*U,rot:-90,s:.76,z:42});{const l=lesion(-104,-352,44,9);mol.add(l,tooth(T2,{pulp:'pdl'}));mol.les=l}
mol.o.order=42;mol.from(tDen-.18,{x:'+=560',rot:-66},.5,'soft').to(tDen+.34,{x:'-=10'},.12,'out').to(tDen+.46,{x:'+=10'},.3,'back');S.sfx(tDen+.12,'thud',.6);mol.les.to(tDen+.3,{s:1.3},.2,'back').to(tDen+.5,{s:1},.3,'sine');gold.to(tDen+.3,{sx:1.02,sy:1.03},.14,'sine').to(tDen+.44,{sx:1,sy:1},.3,'back');
const tum=slab(81,100,'purple',{order:41,z:41});tum.from(tTum-.02,{wipe:0},.35,'out').to(tTum+.26,{x:'+=34',y:'-=8',lift:36,rot:-2.6,s:1.03},.45,'back').sfx(tTum,'snip',.7);
const tumT=S.tag('Tumor',{x:716,y:BASE-90.5*U-6,size:62,color:'purple',z:50,order:44});tumT.from(tTum+.12,{x:'-=110',a:0},.4,'back');
const chart=[stack,lip,slabB,other];

// ========== b3: four confirmed cases, one report names the tooth ==========
const t3=B.b3.t0-.2,tMis=at('b3','missed')-.1,tOne=at('b3','one')-.1,tFour=at('b3','four')-.05,X4=[-1.5,-.5,.5,1.5].map(k=>540+k*246);
for(const n of[...chart,tum,tumT])n.exit(t3,{y:'+=900'},.42,'in');
n45.exit(t3-.02,{x:'+=700'},.4,'in');mol.exit(t3+.02,{x:'+=620',rot:-50},.4,'in');gold.exit(t3+.1,{y:'-=560',s:.5},.35,'io');
const miniFace=(c,{x,y,s})=>{const q=z=>G.tf(z,{x:x-540*s,y:y-860*s,s});
 fillP(c,q(sym([[600,470],[790,490],[950,550],[1020,650],[1030,760],[1000,950],[960,1130],[900,1290],[600,1330]])),'#3c4452');
 fillP(c,q(sym([[600,520],[930,540],[996,610],[1006,710],[974,890],[950,1050],[936,1116],[900,1150],[722,1150],[668,1062],[610,1046]])),'#a9b2bd');
 fillP(c,q(sinL),'#0a1020');fillP(c,q(sinR),'yellow');fillP(c,q(nose),'#0a1020');fillP(c,q(sym([[552,640],[552,1000]].concat([[548,1002]]))),'#a9b2bd');
 for(const X of[FT.x,1080-FT.x])fillP(c,q(G.tf(G.svg(T2.outer),{x:X,y:FT.y,s:FT.s*1.05})),'#eef1f4');
 fillP(c,q(G.ellipse(862,1006,52)),'red')};
const CWD=230,CH=446,CY=872,scanY=-CH/2+116;
const LOW=66,card=i=>{const g=S.group({x:X4[i],y:CY+LOW});
 const sh=S.paper(G.rrect(-CWD/2,-CH/2,CWD,CH,14),{color:'cream',to:'#e8dcc0',lift:18,thick:5,paint:c=>{c.save();c.beginPath();c.roundRect(-CWD/2+14,-CH/2+14,CWD-28,204,8);c.clip();c.fillStyle='#10151f';c.fillRect(-200,-300,400,600);miniFace(c,{x:0,y:scanY-2,s:.205});c.restore();c.fillStyle='rgba(27,50,102,.30)';[1,.92,.97,.6].forEach((w,k)=>c.fillRect(-CWD/2+20,8+k*24,(CWD-40)*w,10))}});
 const dash=S.dyn(c=>{c.strokeStyle='rgba(27,50,102,.55)';c.lineWidth=5;c.setLineDash([13,10]);c.beginPath();c.arc(0,160,47,0,7);c.stroke()});
 g.add(sh,dash);g.sh=sh;g.dash=dash;dash.from(tMis+i*.09,{s:.4,a:0},.35,'back');return g};
const cards=X4.map((_,i)=>card(i));
cards.forEach((g,i)=>{g.from(t3+.22+i*.13,{x:CX,y:900,s:.25,rot:-14+i*9},.62,'soft').sway({rot:.7,y:2,period:4+i*.4,phase:i*.23});S.sfx(t3+.22+i*.13,'flip',.5)});
S.sfx(tMis,'tick',.6);
cards.forEach(g=>g.to(tOne-.32,{y:'-='+LOW},.3,'io'));
const tRad=at('b3','2025')-.15,LR=128,MG=2.1,LX=42,loupe=S.group({x:X4[0]+LX,y:CY+LOW+scanY+14,z:62,order:44});loupe.o.order=44;
// a lens that really enlarges what is under it: the root-tip lesion is there on every scan
loupe.add(S.paper(G.ellipse(0,0,LR+8),{color:'#10151f',lift:30,thick:0,rim:0}),S.dyn((c,t)=>{const lx=loupe.get('x',t),ly=loupe.get('y',t);c.save();c.beginPath();c.arc(0,0,LR,0,7);c.clip();c.fillStyle='#1d2740';c.fillRect(-LR,-LR,2*LR,2*LR);X4.forEach((X,i)=>{const u=(X-lx)*MG,v=(cards[i].get('y',t)-ly)*MG;if(Math.abs(u)>LR+CWD*MG/2)return;c.save();c.translate(u,v);c.scale(MG,MG);c.fillStyle='#f3ead6';c.beginPath();c.roundRect(-CWD/2,-CH/2,CWD,CH,14);c.fill();c.beginPath();c.roundRect(-CWD/2+14,-CH/2+14,CWD-28,204,8);c.clip();c.fillStyle='#10151f';c.fillRect(-200,-300,400,600);miniFace(c,{x:0,y:scanY-2,s:.205});c.restore()});const g=c.createRadialGradient(-40,-50,10,0,0,LR);g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(6,12,34,.38)');c.fillStyle=g;c.fillRect(-LR,-LR,2*LR,2*LR);c.restore()}),S.paper(G.tf(G.rrect(-19,LR+4,38,190,18),{rot:-34}),{color:'gold2',to:'bronze',lift:26,thick:7}),S.paper(G.add(G.ellipse(0,0,LR+18),G.ellipse(0,0,LR-6)),{color:'yellow',to:'gold2',lift:12,thick:7}));
loupe.from(tRad,{x:'-=360',y:'+=300'},.45,'soft');{const t0=tRad+.45,n=Math.max(.6,tOne-.5-t0)/3;for(let k=1;k<4;k++)loupe.to(t0+n*(k-1)+n*.3,{x:X4[k]+LX},n*.68,'io').to(t0+n*(k-1)+n*.3,{y:'-=34'},n*.34,'sine').to(t0+n*(k-1)+n*.64,{y:'+=34'},n*.34,'sine')}loupe.exit(tOne-.42,{x:'+=460',y:'+=360'},.42,'in');S.sfx(tRad,'slide',.6);
const stamp=S.group({x:0,y:160});stamp.add(S.paper(G.ellipse(0,0,54),{color:'yellow',to:'gold2',lift:10,thick:4}));{const m=tooth(T2,{x:0,y:12,s:.135,pulp:'pdl'});stamp.add(m)}
cards[0].add(stamp);stamp.from(tOne,{s:2.2,a:0},.28,'in');cards[0].to(tOne+.22,{y:'-=4',s:1.04},.35,'back');ring(cards[0],0,160,tOne+.24,{r0:50,r1:130,w:12});S.sfx(tOne+.24,'thud',.8);
[1,2,3].forEach((i,k)=>{cards[i].sh.to(tFour+k*.06,{shade:.42},.35);cards[i].to(tFour+k*.06,{y:'+=14',s:.96},.4,'io')});S.sfx(tFour,'drop',.5);
const pct=S.counter({x:304,y:1222,size:164,suffix:'%',dp:1,color:'yellow',z:40,ls:-.04});pct.from(tOne+.1,{y:'+=60',a:0},.35,'out').to(tOne+.1,{v:23.8},.7,'out');
const pctT=S.text('of CT reports named\na dental source',{x:560,y:1222,size:50,color:'enamel',align:'left',z:40,lh:1.12});pctT.from(tOne+.35,{x:'+=60',a:0},.4,'out');

// ========== b4: the zoomed-in scan is the face again. No toothache, but smell and pus ==========
const t4=B.b4.t0-.3,tAch=at('b4','toothache')-.1,tSme=at('b4','smell')-.15,tPus=at('b4','pus')-.1,tEnd=at('b4','endoscopy')-.35,tTo=at('b4','points')-.05,tHit=at('b4','tooth.')-.05;
cards.forEach((g,i)=>g.exit(t4+(i?.0:.1),{y:'+=1050',rot:(i-1)*14},.5,'in'));pct.exit(t4,{y:'+=600'},.4,'in');pctT.exit(t4,{y:'+=600'},.4,'in');
face.set(t4,{a:1,x:X4[0]-540-0,y:CY+scanY-960+22,s:.205}).to(t4+.02,{x:0,y:0,s:1},.75,'io');haloOut(t4);S.sfx(t4,'whoosh',.7);
S.cam.to(t4+.3,{s:1.12,x:120,y:40},1.1,'io');
// a pain bolt that does not take
const bolt=S.group({x:918,y:1196,z:60,order:44,s:.74,rot:34}),bA=S.paper(D.bolt,{color:'yellow',to:'orange',lift:22,thick:7}),bB=S.paper(D.bolt,{color:'#8d97a6',to:'#5d6878',lift:22,thick:7});bolt.add(bA,bB);bB.set(-2,{a:0}).to(tAch+.3,{a:1},.22);
bolt.from(tAch-.42,{x:'+=230',y:'-=330',s:1.15},.42,'in').to(tAch,{x:'+=16',y:'-=12',rot:42},.12,'out').to(tAch+.12,{x:'-=10',y:'+=8',rot:38},.2,'sine').to(tAch+.6,{y:1750,x:'+=60',rot:150},.7,'in');bolt.hide(tAch+1.3);S.sfx(tAch,'thud',.6);S.sfx(tAch+.62,'drop',.4);
S.cam.to(tSme-.75,{s:1.42,x:196,y:-66},1.2,'io');
// smell: ribbons curling out of the nose
const curl=(y0,dy,amp,ph)=>[...Array(15)].map((_,k)=>{const u=k/14;return[606-262*u,y0+dy*u+amp*Math.min(1,u*2.2)*Math.sin(u*8.6+ph)]});
const ribs=[curl(790,-90,40,0),curl(816,10,44,.5),curl(838,100,38,.2)].map((p,i)=>{const n=S.paper(G.strip(p,[10,30]),{color:['#a8a53e','#8f9638','#bdb450'][i],to:'#6d7630',lift:16,thick:4,along:p,alongW:120,z:30});n.set(-1,{reveal:0}).show(tSme).to(tSme+i*.14,{reveal:1},.85,'io').sway({x:7,y:8,rot:2,period:2.6+i*.4,phase:i*.3});n.exit(tEnd-.05,{a:0,x:'-=60'},.4,'in');return n});S.sfx(tSme,'slide',.6);
// pus leaves the ostium and beads in the middle meatus
const bead=S.group({x:617,y:814}),beadG=S.glow({x:0,y:0,r:110,color:'yellow',a:.0});bead.add(beadG,S.paper('M8 -46 C22 -34 22 -8 24 8 C26 30 10 40 -4 38 C-20 36 -24 18 -18 4 C-12 -10 -12 -34 8 -46Z',{color:'#f7dc7c',to:'#dba038',lift:8,thick:3}));
const ooze=S.paper(off(ostR,-1),{color:'#f1cf68',to:'#dba038',lift:0,thick:0,dir:'left'});add(ooze,bead);ooze.set(-2,{wipe:0}).to(tPus-.25,{wipe:1},.35,'io');bead.set(-2,{s:0}).to(tPus,{s:.84},.5,'spring');S.sfx(tPus,'pop',.5);
const sc4=scope({x:566,y:900,z:80,order:44,rot:27});sc4.from(tEnd,{x:'-=330',y:'+=560'},.75,'soft').exit(B.b5.t0-.5,{x:'-=360',y:'+=640'},.42,'in');sc4.parts.beam.set(-1,{a:0}).to(tEnd+.55,{a:1},.25).to(B.b5.t0-.52,{a:0},.1);S.sfx(tEnd,'slide',.7);
beadG.to(tEnd+.7,{a:.9},.3);
const cal=S.callout('Middle\nmeatus',{x:452,y:752,tx:617,ty:814,r:38,t0:tEnd+.66,t1:tHit-.1,size:34});
// and the trail runs back to the root
S.cam.to(tTo-.1,{s:1.18,x:128,y:12},1,'io');
const trail=[[617,814],[648,772],[700,762],[770,800],[830,880],[858,960],[860,1008]],TP=G.smooth(trail,false)[0];
const thr=S.dyn((c,t)=>{const p=E.io(clamp((t-tTo-.12)/(tHit-tTo-.1))),n=Math.max(2,Math.round(TP.length*p));c.lineCap=c.lineJoin='round';for(const[w,s]of[[20,'rgba(20,24,40,.35)'],[11,P('night')],[7,P('yellow')]]){c.lineWidth=w;c.strokeStyle=s;c.setLineDash(w===7?[16,12]:[]);c.lineDashOffset=-t*50;c.beginPath();c.moveTo(...TP[0]);for(let i=1;i<n;i++)c.lineTo(...TP[i]);c.stroke()}});add(thr);thr.show(tTo).hide(B.b5.t0+.3);S.sfx(tTo,'slide',.5);
les.to(tHit,{s:1.24},.25,'back').to(tHit+.3,{s:1},.3,'sine');S.sfx(tHit,'pop',.6);ring(face,860,1010,tHit,{color:'#ff8a5c',r0:40,r1:140});

// ========== b5: the head turns to a side view. Cold test, CBCT, film ==========
const t5=B.b5.t0-.28,side=S.group({px:540,py:960}),sad=(...n)=>{side.add(...n);return n[0]},CEJ=1122,Q=.85,TX=[90,290,540,833,1125],MID=[-40,190,393,686,979,1290];
const edge=x=>{let i=0;while(i<MID.length-2&&x>MID[i+1])i++;return Math.abs(2*clamp((x-MID[i])/(MID[i+1]-MID[i]))-1)};
const sinS=G.smooth([[150,660],[190,738],[262,784],[345,800],[420,778],[500,768],[560,772],[640,786],[690,802],[760,784],[850,772],[930,786],[985,756],[1012,690],[1000,590],[940,500],[600,470],[250,490],[160,560]]);
sad(S.paper(off(sinS,8),{color:'#0a1128',to:'#13234a',...flat}));
const sfill=cloud(sinS,[728,672,600],820,{amp:14,seed:9});sad(...sfill.slice().reverse());sfill.forEach((f,i)=>f.sway({x:3,y:2,period:4+i*.6,phase:i*.3}));
sad(S.paper(G.add(off(sinS,8),off(sinS,-8)),{color:'#dd8f98',to:'#b7606c',lift:4,thick:2}));
const crest=[];for(let x=1240;x>=-160;x-=12)crest.push([x,1066+34*Math.pow(edge(x),2.4)]);
sad(S.paper(G.add([[[-160,380],[1240,380],...crest]],sinS),{color:'bone',to:mix('bone','marrow',.4),lift:14,thick:5,res:1,paint:bonePaint(11,900,-150,1230,560,1100)}));
const lidY=0,les5=lesion(424,816,56,5);
[T1,T1,T3,T3,T3].forEach((k,i)=>sad(socket(k,TX[i],CEJ,Q,-40)));
sad(les5);
const gm=[];for(let x=-160;x<=1240;x+=10)gm.push([x,1010+8*Math.sin(x/70)]);for(let x=1240;x>=-160;x-=10)gm.push([x,1104+62*Math.pow(edge(x),3)]);
const teeth=[T1,T1,T3,T3,T3].map((k,i)=>tooth(k,{x:TX[i],y:CEJ,s:Q,pulp:i===2?'pdl':'pulp'}));
sad(S.paper([gm],{color:'gum',to:mix('gum','pulp',.25),lift:9,thick:4,res:1}));sad(...teeth);
side.set(-2,{a:0});
face.to(t5,{x:-1190,rot:-3},.62,'io').set(t5+.63,{a:0,rot:0});side.set(t5-.01,{a:1,x:1190,rot:3}).to(t5,{x:0,rot:0},.62,'io');S.cam.to(t5,{s:1,x:0,y:0},.7,'io');S.sfx(t5+.1,'whoosh',.8);
// cold: neighbours answer, the suspect does not
const tc=[at('b5','Cold'),at('b5','upper'),at('b5','teeth')].map(t=>t+.02),sx=[290,833,540],sw=swab({x:290,y:1206,z:70,order:44});tc[0]=Math.max(tc[0]+.1,t5+.72);
sw.from(tc[0]-.42,{x:'+=420',y:'+=420'},.42,'out');
const tapAt=(t)=>{sw.to(t-.02,{s:.88},.08,'out').to(t+.08,{s:1},.2,'back');S.sfx(t,'tap',.8)};
tapAt(tc[0]);sw.to(tc[0]+.3,{x:560,y:1120},.22,'sine').to(tc[0]+.52,{x:833,y:1206},Math.max(.12,tc[1]-tc[0]-.55),'sine');tapAt(tc[1]);
sw.to(tc[1]+.3,{x:690,y:1130},.2,'sine').to(tc[1]+.5,{x:540,y:1206},Math.max(.12,tc[2]-tc[1]-.55),'sine');tapAt(tc[2]);
[[1,tc[0]],[3,tc[1]]].forEach(([i,t])=>{ring(side,TX[i],1140,t+.06,{r0:50,r1:190,w:16});const hot=S.paper(teeth[i].kind.pulp,{color:'#ff6a5a',to:'red',lift:2,thick:0,rim:-1,res:1.4});teeth[i].add(hot);hot.set(-2,{a:0}).to(t+.05,{a:1},.12).to(t+.7,{a:0},.7,'sine');const gl=S.glow({x:0,y:20,r:240,color:'#ff7a50',a:0});teeth[i].add(gl);gl.to(t+.05,{a:.85},.12).to(t+.5,{a:0},.7,'sine')});
const tCB=at('b5','CBCT')-.15,tFi=at('b5','films')-.3,tMi=Math.max(at('b5','miss')+.1,tFi+.75),tLe=at('b5','lesions')-.1;
sw.exit(tc[2]+.3,{x:'+=460',y:'+=460'},.4,'in');
const noR=S.tag('No response',{x:540,y:1242,size:38,color:'night',z:66});noR.from(tc[2]+.55,{s:.5,a:0},.3,'back').exit(tFi-.1,{a:0,s:.8},.2);
// CBCT: a slice of light crosses the jaw and leaves the lesion showing
const swp=t=>lerp(-120,1240,E.sine(clamp((t-tCB)/.95)));
const beam=S.dyn((c,t)=>{const x=swp(t);let g=c.createLinearGradient(x-330,0,x,0);g.addColorStop(0,'rgba(90,150,235,0)');g.addColorStop(1,'rgba(110,170,245,.5)');c.fillStyle=g;c.fillRect(x-330,560,330,900);c.fillStyle='rgba(225,240,255,.95)';c.fillRect(x-5,560,10,900);g=c.createLinearGradient(x,0,x+70,0);g.addColorStop(0,'rgba(200,226,255,.55)');g.addColorStop(1,'rgba(200,226,255,0)');c.fillStyle=g;c.fillRect(x,560,70,900)},{z:62,order:44});beam.show(tCB).hide(tCB+.96);S.sfx(tCB,'slide',.8);
les5.set(-2,{s:0}).to(tCB+.36,{s:1.1},.5,'spring').to(tCB+.95,{s:1},.3,'sine');ring(side,424,816,tCB+.4,{color:'#ff8a5c',r0:50,r1:170});S.sfx(tCB+.4,'pop',.8);
const ctT=S.tag('CBCT',{x:160,y:676,size:50,color:'blue2',z:64,ink:'white'});ctT.from(tCB+.05,{s:.5,a:0},.3,'back');
// film: same root, same place, nothing to see
const FW=404,FH=660,FX=560,FY=954,film=S.group({x:FX,y:FY,z:72});
film.add(S.paper(G.rrect(-FW/2-16,-FH/2-16,FW+32,FH+32,30),{color:'pale',to:'#a9bcd6',lift:30,thick:6}));
film.add(S.paper(G.rrect(-FW/2,-FH/2,FW,FH,18),{color:'#20262f',to:'#2b323d',lift:0,thick:0,rim:-1,rough:.4,tex:.35,paint:c=>{const o=s=>G.tf(s,{x:-FX,y:-FY});c.save();c.beginPath();c.roundRect(-FW/2,-FH/2,FW,FH,18);c.clip();
 fillP(c,o([[[-160,380],[1240,380],...crest]]),'#5d6671');const r=rng(6);for(let i=0;i<260;i++){c.fillStyle=i%2?'rgba(130,140,150,.25)':'rgba(30,36,44,.22)';c.beginPath();c.ellipse((r()-.5)*FW,-170+r()*300,3+r()*8,2+r()*5,r()*3,0,7);c.fill()}
 fillP(c,o(sinS),'#2a313b');c.strokeStyle='#dfe5ea';c.lineWidth=5;c.beginPath();o(sinS)[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
 for(const i of[1,2,3]){const k=[T1,T1,T3,T3][i],q=s=>o(G.tf(G.svg(s),{x:TX[i],y:CEJ,s:Q}));if(k.pal){c.globalAlpha=.55;fillP(c,q(k.pal),'#aab3bb');c.globalAlpha=1}fillP(c,q(k.outer),'#9da7b0');c.save();c.beginPath();c.rect(-600,CEJ-FY-4,1200,600);c.clip();fillP(c,q(k.outer),'#eef1f3');c.restore();fillP(c,q(k.dentin),'#b4bdc5');fillP(c,q(k.pulp),'#6b7580')}c.restore()}}));
const fNum=S.text('~40%',{x:0,y:-276,size:104,color:'enamel',lift:3}),fSub=S.text('of CBCT lesions seen',{x:0,y:-210,size:35,color:'enamel',lift:2,weight:600,ls:0});
film.add(fNum,fSub);film.from(tFi,{x:'+=760',rot:12},.6,'soft').to(tMi,{x:772,y:954,rot:3},.65,'io');fNum.from(tMi+.35,{s:.4,a:0},.35,'back');fSub.from(tMi+.55,{a:0,y:'+=20'},.3,'out');S.sfx(tFi,'slide',.8);S.sfx(tMi,'whoosh',.5);
les5.to(tMi+.3,{s:1.2},.25,'back').to(tMi+.6,{s:1},.3,'sine').to(tLe+.1,{s:1.18},.2,'back').to(tLe+.4,{s:1},.3,'sine');ring(side,424,816,tMi+.35,{color:'#ff8a5c',r0:50,r1:170});
pulse(les5,tLe+.8,B.b6.t0-.5,1.08);
const paT=S.tag('Film',{x:766,y:1240,size:44,color:'steel',z:76});paT.from(tMi+.5,{s:.5,a:0},.3,'back');

// ========== b6: 96 sinuses, 74 clear ==========
const t6=B.b6.t0-.28,tRes=at('b6','resolved')-.1,t77=at('b6','77%')-.1,tExt=at('b6','extraction')-.12,gx=i=>64+57*i,gy=j=>668+81*j;
film.exit(t6-.1,{x:'+=560',rot:14},.35,'in');paT.exit(t6-.1,{x:'+=560'},.35,'in');ctT.exit(t6-.1,{a:0,s:.6},.2);
const proto=(shape,o)=>{const n=S.paper(shape,o);S.nodes.pop();return n};
const inst=(p,o={})=>{const n=S.paper([[[0,0],[1,0],[1,1]]],{...p.o,...o});n.px=p.px;n.py=p.py;n.bake=()=>p.bake();return n};
const hole=G.tf(sinR,{x:-820*.133,y:-842*.17-2,sx:.133,sy:.17}),tileS=G.rrect(-26,-37,52,74,11);
const pBack=proto(G.rrect(-23,-33,46,66,8),{color:'#0c1736',to:'#1b3266',...flat,res:1.6}),pFill=proto(below(off(hole,3),x=>-25+3*Math.sin(x/5)),{color:'yellow',to:'gold2',lift:2,thick:1,res:1.6,py:26}),pBone=proto(G.add(tileS,hole),{color:'bone',to:mix('bone','marrow',.3),lift:7,thick:3,res:1.6,rough:.8}),pClean=proto(G.add(tileS,hole),{color:'white',to:'#d9e4f3',lift:7,thick:3,res:1.6,rough:.8});
const grid=S.group({px:540,py:960}),cells=[];
for(let j=0;j<8;j++)for(let i=0;i<12;i++){const k=j*12+i,g=S.group({x:gx(i),y:gy(j)}),b=inst(pBack),f=inst(pFill),fr=inst(pBone),cl=inst(pClean);g.add(b,f,fr,cl);cl.t0=1e9;grid.add(g);const d=Math.hypot(i-5,j-3)/9;g.from(t6+.14+d*.55,{s:0},.36,'back');g.f=f;g.fr=fr;g.cl=cl;cells.push(g)}
side.to(t6,{s:.055,x:gx(5)-540,y:gy(3)-960},.55,'in').set(t6+.56,{a:0});S.sfx(t6,'whoosh',.7);S.sfx(t6+.4,'tick',.5);
{const tSy=at('b6','symptoms')-.1;cells.forEach((g,k)=>{const u=tSy+(k%12+Math.floor(k/12))*.022;if(u+.3<tRes)g.to(u,{y:'-=12',s:1.1},.12,'sine').to(u+.12,{y:'+=12',s:1},.18,'sine')});const tSt=at('b6','study')-.1;cells.forEach((g,k)=>{const u=tSt+(11-k%12)*.022;if(u+.3<tSy)g.to(u,{s:1.1},.1,'sine').to(u+.1,{s:1},.16,'sine')})}
const N=74,tw=Math.max(.8,t77-tRes+.35);
for(let k=0;k<96;k++){const g=cells[k];if(k<N){const u=tRes+k/N*tw;g.f.to(u,{sy:0},.35,'io');g.cl.show(u+.22);g.fr.hide(u+.24);g.to(u+.1,{s:1.1},.12,'sine').to(u+.24,{s:1},.2,'sine')}else g.to(tRes+tw+.1+(k-N)*.012,{s:1.07,lift:20},.3,'back')}S.sfx(tRes,'slide',.7);S.sfx(tRes+tw,'pop',.6);
const n77=S.counter({x:886,y:708,size:150,suffix:'%',color:'white',z:50,ls:-.04});n77.from(tRes,{a:0,y:'+=40'},.3,'out').to(tRes,{v:77},tw,'lin');
const n77s=S.text('full relief',{x:884,y:798,size:50,color:'enamel',z:50});n77s.from(tRes+tw*.6,{a:0,y:'+=24'},.35,'out');
// the tooth comes out
const exX=884,exY=1096,exS=.62,blk=S.group({x:exX,y:exY,px:0,py:0,s:1.1});{const s=S.paper(G.add(G.rrect(-126,-240,252,204,22)),{color:'bone',to:mix('bone','marrow',.4),lift:16,thick:5,paint:bonePaint(8,60,-120,120,-260,-40)});blk.add(s,socket(T2,0,0,exS,-40),S.paper(G.smooth([[-126,-64],[-60,-54],[0,-60],[60,-54],[126,-64],[128,-14],[100,8],[0,-4],[-100,8],[-128,-14]]),{color:'gum',to:mix('gum','pulp',.3),lift:8,thick:4}))}
const exT=tooth(T2,{x:0,y:0,s:exS,pulp:'pdl'});blk.add(exT);blk.from(at('b6','prospective')-.1,{x:'+=360',rot:12},.6,'soft');S.sfx(at('b6','prospective')-.1,'slide',.5);
// cause before effect: the tooth comes out first, then the windows drain; the empty socket is named on 'extraction'
const tPull=Math.min(at('b6','symptoms')-.05,tRes-.7);exT.to(tPull-.3,{rot:-6},.13,'sine').to(tPull-.16,{rot:6},.13,'sine').to(tPull,{y:72,rot:12,x:4},.5,'bounce').sway({rot:.8,period:3});S.sfx(tPull,'snip',.8);S.sfx(tPull+.3,'thud',.6);
ring(blk,0,-150,tExt+.02,{r0:70,r1:190,w:14});exT.to(tExt,{y:'-=14',rot:7},.14,'out').to(tExt+.14,{y:'+=14',rot:12},.4,'bounce');S.sfx(tExt,'tap',.6);

// ========== b7: one that stayed packed. Tooth first, surgery waits ==========
const t7=B.b7.t0-.3,tFil=at('b7','treat')-.1,tGP=at('b7','first,')-.05,tSur=at('b7','surgery')-.3,tPer=at('b7','persist.')-.1,BX=430,BY=1088,BS=.74,pick=7*12+6;
for(const n of[n77,n77s,blk])n.exit(t7,{x:'+=400'},.4,'in');
grid.to(t7+.08,{y:1000},.5,'in').set(t7+.6,{a:0});cells[pick].hide(t7);
const big=S.group({px:430,py:900}),bad=(...n)=>{big.add(...n);return n[0]};
const sinB=G.smooth([[140,700],[180,662],[300,646],[440,642],[580,648],[684,668],[722,712],[706,762],[650,802],[560,818],[500,802],[430,794],[360,804],[300,820],[210,800],[156,756]]);
bad(S.paper(off(sinB,8),{color:'#0a1128',...flat}));const bf=cloud(sinB,[772,728,690,null],824,{seed:5});bad(...bf.slice().reverse());bf.forEach((f,i)=>f.sway({x:4,y:2,period:3.4+i*.5,phase:i*.25}));
bad(S.paper(G.add(off(sinB,8),off(sinB,-8)),{color:'#dd8f98',to:'#b7606c',lift:4,thick:2}));
bad(S.paper(G.add(G.rrect(70,618,720,436,40),sinB),{color:'bone',to:mix('bone','marrow',.4),lift:22,thick:7,paint:bonePaint(21,330,80,780,630,1050)}));
bad(socket(T2,BX,BY,BS,-40));const les7=lesion(BX+106*BS,BY-352*BS+6,50,7);bad(les7);
bad(S.paper(G.smooth([[62,1016],[200,1008],[430,1016],[660,1008],[798,1016],[802,1064],[740,1098],[620,1086],[560,1092],[430,1082],[300,1092],[230,1086],[120,1098],[58,1064]]),{color:'gum',to:mix('gum','pulp',.3),lift:10,thick:4}));
const tB=tooth(T2,{x:BX,y:BY,s:BS,pulp:'pdl'});bad(tB);
const acc=S.paper('M-34 46 L36 46 L44 196 L6 172 L-40 194Z',{color:'#3a221b',...flat,rough:.8});tB.add(acc);acc.show(tFil-.12);
haloIn(t7);big.from(t7+.02,{x:gx(6)-430,y:gy(7)-900,s:.08},.7,'soft');S.sfx(t7+.05,'whoosh',.7);
const fl=K.file(S,{x:104,y:-300,s:1,rot:193,len:600,color:'purple'});tB.add(fl);
fl.from(tFil-.1,{x:'-=150',y:'+=640'},.55,'out').to(tFil+.5,{x:'-=9',y:'+=40'},.14,'sine').to(tFil+.65,{x:'+=9',y:'-=40'},.14,'sine').exit(tGP-.32,{x:'-=160',y:'+=700'},.32,'in');S.sfx(tFil,'slide',.6);
S.cam.to(t7+.9,{s:1.07,x:18,y:-14},Math.max(1,tSur-t7-1),'sine').to(tSur-.1,{s:1,x:0,y:0},.9,'io');
const gp=tB.fill(tGP-.05,.85);S.sfx(tGP,'slide',.6);
const plug=S.paper('M-34 40 L36 40 L44 196 L6 172 L-40 194Z',{color:'steel',to:'#a8b6c8',lift:1,thick:0,dir:'down'});tB.add(plug);plug.from(tGP+.75,{wipe:0},.35,'out');
les7.to(tGP+.6,{s:.72},.9,'sine');
const bdg=(n,x,y,c)=>{const g=S.group({x,y,z:84});g.add(S.paper(G.ellipse(0,0,52),{color:c,to:mix(c,'night',.14),lift:16,thick:5}),S.text(n,{x:0,y:-1,size:68,color:'night',lift:0,thick:0,shadow:0}));return g};
const b1=bdg('1',182,1190,'yellow');b1.from(tFil+.05,{s:0},.45,'spring');S.sfx(tFil+.05,'pop',.5);
const sc7=scope({x:836,y:756,z:78,rot:-52,s:1.12,len:225});sc7.from(tSur,{x:'+=520',y:'+=420'},.8,'soft').to(tPer,{x:'-=26',y:'-=6'},.5,'sine').sway({x:5,rot:.8,period:2.6});sc7.parts.beam.set(-1,{a:.35});S.sfx(tSur,'slide',.7);
const b2=bdg('2',868,1010,'steel');b2.from(tSur+.35,{s:0},.45,'spring');b2.to(at('b7','cases'),{s:1.16},.16,'sine').to(at('b7','cases')+.18,{s:1},.3,'back');bf.forEach((f,i)=>f.to(at('b7','cases')-.05+i*.05,{sy:1.06},.18,'sine').to(at('b7','cases')+.16+i*.05,{sy:1},.25,'sine'));
ring(null,430,732,tPer+.05,{r0:120,r1:330,w:14});bf.forEach((f,i)=>f.to(tPer+i*.05,{sy:1.05},.2,'sine').to(tPer+.3+i*.05,{sy:1},.3,'sine'));

// ========== b8: two studies, two tilts. The sinus floor is the plank ==========
const t8=B.b8.t0-.28,tDe=at('b8','dental')-.12,tOt=at('b8','other')-.05,tSu=at('b8','surgery')-.12,PY=1104,saw=S.group({px:540,py:PY+18,z:10});
b1.exit(t8,{s:0},.25);b2.exit(t8,{s:0},.25);sc7.exit(t8+.02,{x:'+=560',y:'+=300'},.35,'in');big.exit(t8+.05,{y:'+=1000',rot:-4},.5,'in');
tB.hide(t8+.05);
const wedge=S.paper(`M540 ${PY+30} L700 1322 C620 1332 460 1332 380 1322Z`,{color:'gold2',to:'bronze',lift:22,thick:8,z:4});wedge.from(t8+.15,{y:'+=420'},.55,'soft');
const plk=[];for(let x=90;x<=990;x+=15)plk.push([x,PY-3+5*Math.sin(x/47)+3*Math.sin(x/19)]);for(let x=990;x>=90;x-=15)plk.push([x,PY+40+4*Math.sin(x/39)]);
const plank=S.paper([plk],{color:'bone',to:mix('bone','marrow',.45),lift:18,thick:6,px:540,py:PY+18,paint:bonePaint(31,90,95,985,PY-4,PY+42)});
plank.from(t8+.05,{y:'-=250',x:'-=110',sx:.55,rot:-7},.6,'soft');
const TS=.75,sTo=tooth(T2,{x:226,y:PY-6-219*TS,s:TS,pulp:'orange'});sTo.from(t8+.05,{x:BX,y:BY,s:BS},.62,'soft');sTo.add(S.paper('M-34 40 L36 40 L44 196 L6 172 L-40 194Z',{color:'steel',to:'#a8b6c8',lift:1,thick:0}));
const win=S.group({x:826,y:PY-4,s:1.08});{const h=G.tf(sinR,{x:-820*.92,y:-842*.92-162,s:.92}),fr=G.add(G.rrect(-164,-322,328,322,34),h);win.add(S.paper(off(h,8),{color:'#0a1128',to:'#13234a',...flat}),S.paper(below(off(h,8),wave(-92,8,4)),{color:'#eec465',to:'#d8a849',lift:6,thick:3}),S.paper(G.add(off(h,8),off(h,-7)),{color:'#dd8f98',to:'#b7606c',lift:4,thick:2}),S.paper(fr,{color:'bone',to:mix('bone','marrow',.4),lift:16,thick:6,paint:bonePaint(33,60,-160,160,-320,0)}));const sc=scope({x:-6,y:-172,rot:-128,s:.62});win.add(sc);win.sc=sc;sc.from(t8+.55,{x:'+=360',y:'-=280'},.55,'soft')}
win.from(t8+.05,{x:430,y:900,s:1.7},.62,'soft');
const ball=S.group({x:540,y:PY-52});ball.add(S.paper(G.ellipse(0,0,48),{color:'yellow',to:'gold2',lift:16,thick:5,paint:c=>{c.strokeStyle='rgba(143,92,34,.6)';c.lineWidth=7;c.beginPath();c.moveTo(-60,8);c.quadraticCurveTo(0,-24,60,8);c.stroke()}}));
const tBall=at('b8','split')-.15;ball.from(tBall-.1,{y:'-=520'},.6,'bounce');S.sfx(tBall+.12,'thud',.7);
const glT=S.glow({x:226,y:PY-210,r:430,color:'yellow',a:0}),glW=S.glow({x:826,y:PY-190,r:460,color:'yellow',a:0});saw.add(glT,glW,plank,sTo,win,ball);
// the favoured side grows and glows, the other drops into shade
const shadeAll=(g,t,v,d=.35)=>{for(const k of g.kids)k.kids?shadeAll(k,t,v,d):k.shape&&k.to(t,{shade:v},d)};S.sfx(t8+.1,'whoosh',.6);
const DEG=9;
glT.to(tDe,{a:1},.4).to(tOt,{a:0},.4);glW.to(tSu,{a:1},.4).to(at('b9','Neither')-.15,{a:0},.4);
shadeAll(win,tDe,.5);shadeAll(win,tOt,0);shadeAll(sTo,tSu,.5);shadeAll(sTo,at('b9','Neither')-.15,0);
sTo.to(tDe,{s:TS*1.09,y:'-='+219*TS*.09},.4,'back').to(tOt,{s:TS,y:'+='+219*TS*.09},.4,'io');win.to(tSu,{s:1.16},.4,'back').to(at('b9','Neither')-.15,{s:1.08},.4,'io');
saw.to(tDe-.1,{rot:-DEG},.75,'spring');ball.to(tDe,{x:386,rot:-190},.55,'in');S.sfx(tDe+.45,'thud',.7);
saw.to(tOt,{rot:0},.5,'io');ball.to(tOt+.05,{x:540,rot:0},.5,'io');
saw.to(tSu-.1,{rot:DEG},.75,'spring');ball.to(tSu,{x:634,rot:120},.5,'in');S.sfx(tSu+.42,'thud',.7);
const yr=(txt,x,t,t0,t1)=>{const a=S.tag(txt,{x,y:1264,size:58,color:'steel',z:40}),b=S.tag(txt,{x,y:1264,size:58,color:'yellow',z:41});a.from(t,{y:'+=160'},.45,'soft');b.show(t0).hide(t1);b.to(t0,{s:1.12},.16,'sine').to(t0+.18,{s:1},.25,'sine');return[a,b]};
const tLev=at('b9','Neither')-.15,ys=[...yr('2021',214,at('b8','one')-.1,tDe+.1,tOt+.1),...yr('2024',866,tOt+.02,tSu+.1,tLev+.1)];

// ========== b9: level again. No coin toss, and two treatments counted as one ==========
const tRan=at('b9','randomized')-.1,tBo=at('b9','both')-.12,tRC=at('b9','root')-.05,tEx=at('b9','with')-.05;
saw.to(tLev,{rot:0},.9,'spring');ball.to(tLev,{x:540,rot:0},.55,'io');
const coin=S.group({x:500,y:806,z:60,order:44});coin.add(S.paper(G.ellipse(0,0,116),{color:'yellow',to:'gold2',lift:26,thick:9}),S.paper(G.ellipse(0,0,95),{color:'gold2',to:'yellow',lift:1,thick:0,rim:-1}));
// tooth on one face, sinus on the other: which side shows depends on the spin
{const face1=tooth(T2,{x:0,y:20,s:.25,pulp:'orange'}),face2=S.group({sy:-1}),h=G.tf(sinR,{x:-820*.36,y:-842*.36,s:.36});face2.add(S.paper(off(h,2),{color:'#0a1128',to:'#13234a',...flat}),S.paper(G.add(off(h,12),h),{color:'bone',to:'marrow',lift:5,thick:3}));coin.add(face1,face2);const up=t=>Math.cos(coin.get('fold',t)*Math.PI/180)>=0;for(const[g,w]of[[face1,true],[face2,false]]){const get=g.get.bind(g);g.get=(p,t)=>p==='a'?(up(t)===w?1:0):get(p,t)}}
coin.from(tLev+.1,{y:'+=190',s:.3,fold:-360},.6,'out').to(tLev+.7,{fold:360},Math.max(.3,tRan-tLev-.62),'lin');
const xx=S.paper(G.poly([[-96,-78],[-78,-96],[96,78],[78,96]]),{color:'red',to:'pulp',lift:18,thick:6,dir:'right'});coin.add(xx);xx.from(tRan,{wipe:0},.2,'out');S.sfx(tRan+.18,'thud',.8);coin.to(tRan+.2,{rot:-9},.3,'spring');
const down=(n,t)=>n.exit(t,{y:'+=1000'},.5,'in');
const noC=S.tag('No coin toss',{x:500,y:660,size:42,color:'night',z:62});noC.from(tRan+.12,{s:.5,a:0},.3,'back').exit(tBo-.1,{a:0,s:.8},.2);
coin.exit(tBo-.08,{y:'+=1100',rot:60},.55,'in');down(saw,tBo);down(wedge,tBo+.03);ys.forEach(n=>{if(n.t1>tBo)down(n,tBo)});ball.hide(tBo+.5);
const US=.8,UY=1072,unit=(x)=>{const g=S.group({x,y:UY});g.add(S.paper(G.rrect(-205,-446,410,408,34),{color:'bone',to:mix('bone','marrow',.4),lift:20,thick:6,paint:bonePaint(x,190,-200,200,-440,-40)}),socket(T2,0,0,US,-40),S.paper(G.smooth([[-212,-78],[-110,-86],[0,-78],[110,-86],[212,-78],[216,-26],[180,6],[118,-6],[0,-14],[-118,-6],[-180,6],[-216,-26]]),{color:'gum',to:mix('gum','pulp',.3),lift:10,thick:4}));return g};
const uL=unit(286),uR=unit(794),uT=tooth(T2,{s:US,pulp:'pdl'}),uX=tooth(T2,{s:US,pulp:'pdl'});uL.add(uT);uR.add(uX);
uL.from(tBo+.1,{x:'-=620',rot:-8},.65,'soft');uR.from(tBo+.18,{x:'+=620',rot:8},.65,'soft');S.sfx(tBo+.1,'slide',.7);
uT.fill(tRC,.7);S.sfx(tRC,'slide',.5);
uX.to(tEx-.2,{rot:-5},.1,'sine').to(tEx-.1,{rot:6},.1,'sine').to(tEx,{y:62,rot:11,x:10},.45,'bounce');S.sfx(tEx,'snip',.7);
const tTape=at('b9','extraction')+.08,tape=S.paper([[[-520,-62],...[...Array(9)].map((_,i)=>[-520+(i%2?16:0),-62+i*15.5]),[-520,62],[520,62],...[...Array(9)].map((_,i)=>[520-(i%2?16:0),62-i*15.5]),[520,-62]]],{x:540,y:880,rot:-3,order:44,color:'#f3e6bd',to:'#dfc98c',lift:16,thick:4,z:60,px:0,py:0,dir:'right',paint:c=>{c.fillStyle=P('night');c.textAlign='center';c.font='700 78px Int700';c.fillText('Counted as one',0,27)}});
tape.from(tTape,{wipe:0},.32,'out');S.sfx(tTape,'tear',.8);uL.to(tTape+.15,{x:'+=16'},.35,'back');uR.to(tTape+.15,{x:'-=16'},.35,'back');

// ========== b10: back to the face. Test, bring in ENT, check that it clears ==========
const t10=B.b10.t0+.3,tClo=at('b10','cloudy')-.05,tTe=at('b10','teeth')-.05,tENT=at('b10','ENT')-.3,tCon=at('b10','confirm')-.15,tCl=at('b10','clears')-.1;
for(const n of[uL,uR,tape])n.exit(t10-.05,{y:'+=1050',rot:n===uL?-10:8},.45,'in');
haloOut(t10);face.set(t10-.02,{a:1,flip:0,x:0,y:1300,s:1}).to(t10,{y:0},.7,'soft');S.sfx(t10,'whoosh',.7);
S.cam.to(t10-.1,{s:.95,x:0,y:-22},.5,'io').to(tTe-.75,{s:1.14,x:92,y:26},1.1,'io').to(tCl-.05,{s:.94,x:0,y:-28},1.25,'io');
const airs=[[270,840],[810,840]].map(([x,y])=>{const g=S.glow({x,y,r:250,color:'#7fb0f0',a:0});add(g);g.to(tCl+.5,{a:.6},.5,'sine').to(tCl+1.1,{a:.32},.8,'sine');return g});
bead.set(B.b5.t0+.5,{s:0});ooze.set(B.b5.t0+.5,{wipe:0});
ring(face,820,840,Math.max(tClo,t10+.55),{r0:120,r1:230,w:14});
les.set(B.b5.t0+.6,{s:.62});
const sw2=swab({x:806,y:1244,z:78,order:44,rot:-28});sw2.from(tTe-.42,{x:'+=380',y:'+=360'},.42,'out').to(tTe,{s:.86},.08,'out').to(tTe+.1,{s:1},.2,'back').exit(tTe+.62,{x:'+=420',y:'+=420'},.4,'in');S.sfx(tTe,'tap',.8);
les.to(tTe+.1,{s:1.25},.4,'spring').to(tTe+.7,{s:1},.3,'sine');ring(face,860,1010,tTe+.15,{color:'#ff8a5c',r0:40,r1:160});
const sc10=scope({x:566,y:900,z:82,order:44,rot:27});sc10.from(tENT,{x:'-=330',y:'+=560'},.65,'soft').exit(tCon-.05,{x:'-=360',y:'+=640'},.42,'in');sc10.parts.beam.set(-1,{a:0}).to(tENT+.45,{a:1},.2).to(tCon-.08,{a:0},.1);S.sfx(tENT,'slide',.7);
// both are treated: canals filled, lesion fades, the sheets slip out
tR.fill(tENT+.35,.8);
const mag=K.magnifier(S,{x:826,y:842,r:182,z:84,rot:-32});mag.o.order=44;mag.from(tCon,{x:'+=520',y:'+=160',rot:20},.6,'soft').exit(tCl+.62,{x:'+=560',y:'+=220',rot:20},.45,'in');S.sfx(tCon,'slide',.7);
[5,4,3].forEach((k,i)=>fills[k].to(tCon+.35+i*.12,{sy:0},.55,'io'));[2,1,0].forEach((k,i)=>fills[k].to(tCl+i*.13,{sy:0},.55,'io'));S.sfx(tCl,'whoosh',.6);
les.to(tCl+.15,{s:0},.8,'io');ring(face,820,840,tCl+.55,{color:'#8fb3e6',r0:120,r1:230,w:12});
};
