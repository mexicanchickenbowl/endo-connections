// Who gets a flare-up? Hero: an upper incisor as a candle. Upper teeth hang crown-down, so the root tip is the wick.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=S.at.bind(S);
 S.world('house');S.dust({n:12});
 S.headline('b1',{sub:'What raises the risk, and what helps'});
 const C={bone:'#d8b277',bone2:'#a97a45',hole:'#38180f',hole2:'#20100d',cem:mix('dentin','marrow',.45),night2:'#0c1326'};

 // ---------- helpers ----------
 // a property that also follows a function of time, on top of its keyframes
 const live=(n,f)=>{const g=n.get.bind(n);n.get=(p,t)=>f[p]?f[p](g(p,t),t):g(p,t);return n};
 const osc=(t,a,b,p)=>.62*Math.sin((t/a+p)*6.283)+.38*Math.sin((t/b+p*2.3)*6.283);
 const stroke=(c,L,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';for(const p of L){c.beginPath();c.moveTo(p[0],p[1]);p.length>4?c.quadraticCurveTo(...p.slice(2)):c.lineTo(p[2],p[3]);c.stroke()}};

 // ---------- flame: four nested sheets that never stop moving. Base at 0,0, tip exactly 240 above ----------
 const FL=[['M0 26 C-54 26 -90 -8 -88 -58 C-86 -98 -60 -120 -52 -154 C-36 -142 -30 -124 -29 -106 C-12 -138 -8 -188 -24 -240 C30 -210 64 -156 62 -106 C72 -116 77 -132 75 -150 C95 -120 98 -86 90 -50 C79 -4 48 26 0 26Z','M0 26 C-50 26 -92 -4 -92 -54 C-93 -90 -78 -112 -76 -144 C-56 -132 -48 -114 -46 -98 C-36 -138 -10 -178 10 -240 C38 -196 58 -158 57 -112 C68 -124 74 -146 68 -170 C93 -140 101 -92 91 -50 C81 -6 48 26 0 26Z','#dd2f2a','#ee6a2e'],
  ['M0 20 C-38 20 -62 -6 -61 -42 C-60 -72 -42 -88 -34 -114 C-24 -104 -20 -92 -20 -80 C-8 -104 -4 -138 -12 -172 C24 -150 45 -112 43 -76 C51 -84 54 -96 53 -106 C67 -84 68 -58 62 -34 C54 -2 34 20 0 20Z','M0 20 C-36 20 -64 -4 -64 -40 C-64 -66 -54 -80 -52 -102 C-38 -94 -32 -82 -31 -70 C-24 -98 -6 -130 8 -174 C28 -142 41 -112 40 -80 C47 -88 52 -102 49 -120 C66 -98 70 -62 63 -34 C56 -4 34 20 0 20Z','#f5842b','#f8b638'],
  ['M0 14 C-24 14 -40 -4 -39 -28 C-38 -54 -14 -72 -8 -114 C18 -92 40 -60 40 -28 C40 -4 24 14 0 14Z','M0 14 C-24 14 -40 -4 -40 -28 C-40 -58 2 -78 10 -116 C24 -90 40 -56 40 -28 C40 -4 24 14 0 14Z','#fbc63d','#fde38a'],
  ['M0 8 C-12 8 -21 -2 -21 -15 C-21 -30 -8 -42 -3 -64 C10 -50 21 -30 21 -15 C21 -2 12 8 0 8Z','M0 8 C-12 8 -21 -2 -21 -15 C-21 -32 3 -44 6 -66 C14 -48 21 -30 21 -15 C21 -2 12 8 0 8Z','#fff3c9','cream']];
 const FM=[];let FN=0;
 const flame=(o={})=>{const ph=(FN++*.37)%1,g=S.group({x:0,y:0,...o}),q=S.group(),k=o.calm??1;
  const gl=S.glow({x:0,y:-90,r:300,color:'#f0883a',a:.5});g.add(gl);g.glow=gl;
  FL.forEach(([a,b,c,to],i)=>{const op={color:c,to,lift:i?3:9,thick:i?1:3,px:0,py:0,seed:70+i,rough:.8,rim:.6,tex:.4,steps:18};let n;if(FM[i]){n=S.paper(a,op);n.bakeAt=FM[i].bakeAt}else{n=S.morph(G.svg(a),G.svg(b),op);FM[i]=n}
   live(n,{m:(v,t)=>clamp(.5+.56*osc(t,.62-i*.07,.41-i*.03,ph+i*.13)),rot:(v,t)=>v+1.6*osc(t,.9,.5,ph+i*.2)});q.add(n)});
  live(q,{sy:(v,t)=>1+.035*k*osc(t,.55,.33,ph),sx:(v,t)=>1+.03*osc(t,.7,.38,ph+.4)});g.add(q);return g};

 // ---------- the candle: an upper incisor standing on its incisal edge. Origin at the edge, root tip at y -560 ----------
 const T={outer:'M-68 -238 C-78 -200 -108 -140 -110 -72 C-112 -24 -102 1 -70 2 C-30 6 34 5 78 0 C104 -3 112 -26 109 -74 C105 -140 80 -200 69 -238 C72 -300 66 -372 54 -438 C46 -486 32 -558 4 -560 C-26 -562 -42 -490 -50 -440 C-64 -372 -72 -300 -68 -238Z',
  dentin:'M-58 -240 C-68 -198 -88 -150 -86 -106 C-66 -68 -32 -52 2 -51 C34 -52 64 -66 85 -106 C84 -150 70 -198 59 -240 C61 -300 56 -372 44 -436 C36 -486 24 -546 4 -548 C-16 -548 -32 -486 -40 -436 C-53 -372 -61 -300 -58 -240Z',
  pulp:'M-20 -240 C-25 -204 -34 -172 -38 -134 C-29 -150 -14 -147 0 -142 C14 -147 29 -150 38 -134 C34 -172 25 -204 20 -240 C22 -330 19 -440 9 -542 L0 -542 C-11 -440 -22 -330 -20 -240Z',
  gp:'M-12 -238 C-14 -330 -9 -440 1 -532 L7 -532 C14 -440 14 -330 12 -238Z',
  fill:'M-23 -214 C-27 -186 -35 -160 -38 -134 C-29 -150 -14 -147 0 -142 C14 -147 29 -150 38 -134 C35 -160 27 -186 23 -214 L20 -240 L-20 -240Z'};
 const CEJ=c=>{c.fillStyle=C.cem;c.beginPath();c.moveTo(-180,-226);c.quadraticCurveTo(0,-286,180,-226);c.lineTo(180,-640);c.lineTo(-180,-640);c.fill();stroke(c,[[-74,-226,0,-256,74,-226]],'rgba(120,80,40,.35)',4);stroke(c,[[-96,-120,-104,-70,-100,-26],[95,-120,103,-70,98,-26]],'rgba(255,255,255,.55)',5);stroke(c,[[-34,-34,-32,-14],[0,-36,1,-12],[36,-34,36,-14]].map(p=>[p[0],p[1],p[2],p[3]]),'rgba(176,150,110,.30)',4)};
 const sprites={};const once=(k,f)=>{const n=f();if(sprites[k])n.bake=sprites[k];else{const b=n.bake;let r;sprites[k]=()=>r||(r=b())}n.bake=sprites[k];return n};
 const cand=({x=540,y=1300,s=.85,order=40,pulps=['pulp'],halo=false,fl=true,calm=1}={})=>{const g=S.group({x,y,s,order}),p={};g.parts=p;
  if(halo){p.halo=S.group({x:2,y:-536});const ping=S.dyn((c,t)=>{for(let k=0;k<2;k++){const u=((t/1.5+k*.5)%1);c.globalAlpha=(1-u)*Math.min(1,u*6);c.strokeStyle='#ff5148';c.lineWidth=14*(1-u*.6);c.beginPath();c.ellipse(0,0,66+u*72,66+u*72,0,0,7);c.stroke();c.globalAlpha=1}});
   p.h1=S.paper(G.blob(0,0,66,66,{seed:4,amp:.1}),{color:'red',to:'#b8303b',lift:5,thick:2,px:0,py:0});p.h2=S.paper(G.blob(0,2,43,45,{seed:9,amp:.12}),{color:'#7f1f27',to:'#54141c',lift:1,thick:0,rim:-1,px:0,py:0});p.halo.add(ping,p.h1,p.h2);live(p.halo,{sx:(v,t)=>v*(1+.05*Math.sin(t*4.4)),sy:(v,t)=>v*(1+.05*Math.sin(t*4.4))});g.add(p.halo)}
  p.back=S.group();g.add(p.back);
  if(fl){p.fl=flame({x:3,y:-552,calm});p.fl.set(-9,{sx:0,sy:0});g.add(p.fl)}
  g.add(once('outer',()=>S.paper(T.outer,{color:'#fbf5e8',to:mix('enamel','dentin',.3),lift:16,thick:5,seed:31,rough:1,px:0,py:0,paint:CEJ})),once('dentin',()=>S.paper(T.dentin,{color:'dentin',to:mix('dentin','marrow',.32),lift:2,thick:0,rim:-1,seed:32,rough:.8,px:0,py:0})));
  p.pulps={};pulps.forEach((k,i)=>{let q;if(k==='orange'){q=S.group();q.add(once('pfill',()=>S.paper(T.pulp,{color:'#cfa96c',to:'#b98e50',lift:1,thick:0,rim:-1,seed:33,rough:.4,px:0,py:0})),once('fill',()=>S.paper(T.fill,{color:'#f3e9d2',to:'#d9cbb0',lift:1,thick:0,rim:0,seed:33,rough:.4,px:0,py:0})),once('gp',()=>S.paper(T.gp,{color:'orange',to:'#d8702f',lift:1,thick:0,seed:34,rough:.4,px:0,py:0})))}
   else q=once('p'+k,()=>S.paper(T.pulp,{color:k,to:mix(k,'pdl',k==='pdl'?0:.3),lift:2,thick:0,rim:-1,seed:33,rough:.5,px:0,py:0}));if(i)q.set(-9,{a:0});p.pulps[k]=q;g.add(q)});
  g.pulp=(t,k,d=.3)=>{pulps.forEach(j=>p.pulps[j].to(t,{a:j===k?1:0},d,'sine'));return g};
  // flame size in real pixels while the candle stands at scale s
  g.burn=(t,h,w,d=.6,e='spring',sc=s)=>{p.fl.to(t,{sy:h/(240*sc),sx:w/(182*sc)},d,e);return g};
  return g};
 // a curl of paper smoke
 const smoke=(x,y,t,k=1,order=64)=>{for(const[dx,h,w,d]of[[0,190,18,0]]){const pts=[[0,0],[-22,-h*.25],[20,-h*.5],[-16,-h*.76],[12,-h]].map(([a,b])=>[(a+dx)*k,b*k]);const n=S.paper(G.strip(pts,[w*k,4]),{x,y,color:'steel',to:'#eef2f6',lift:8,thick:1,along:pts,alongW:70*k,order,a:.9,px:0,py:0});n.from(t+d,{reveal:0},.55,'out').to(t+d+.1,{y:y-70*k,x:x+10*k},1.15,'out').to(t+d+.55,{a:0},.6,'in');n.t1=t+d+1.25}};
 // half a capsule used as a candle snuffer: rounded end up, open end down at y 0
 const cap=(col,to)=>{const g=S.group();g.add(S.paper(G.ellipse(0,-2,79,17),{color:mix(col,'ink',.55),lift:3,thick:0,px:0,py:0}),S.paper('M-80 -2 L-80 -100 C-80 -208 80 -208 80 -100 L80 -2 C56 21 -56 21 -80 -2Z',{color:col,to,lift:18,thick:5,px:0,py:0,paint:c=>{stroke(c,[[-54,-30,-56,-140,-22,-160]],'rgba(255,255,255,.5)',12);stroke(c,[[-79,-26,0,2,79,-26]],'rgba(60,34,8,.22)',5)}}));return g};
 const lines=(L,o)=>L.map(([s,size,dy,color])=>S.text(s,{size,color:color||'enamel',weight:size>60?700:600,lift:6,order:o.order||80,x:o.x,y:o.y+dy}));

 // ---------- upper jaw, cut open: bone above, gum around the necks ----------
 const GAP=248,WW=1060,bot=1300,S0=.85,TOP=-770;
 const J=S.group({x:540,y:bot,s:S0,order:10}),u01=X=>Math.abs(((X/GAP+.5)%1+1)%1-.5)*2;
 {const r=rng(7),spots=[];for(let i=0;i<520;i++)spots.push([r()*2*WW-WW,-300-r()*(-TOP-300),4+r()*13,r()]);const crest=[];for(let X=WW;X>=-WW;X-=18)crest.push([X,-300+50*Math.pow(u01(X),2)]);
  {const w=G.hill(0,{amp:20,seed:6,waves:4,x0:-WW,x1:WW})[0].slice(0,-2).map(([a,b])=>[a,b+TOP]);J.add(S.paper([[...w,...crest]],{color:C.bone,to:C.bone2,lift:20,thick:5,res:1,gx:0,paint:c=>{for(const[X,Y,R,k]of spots){c.fillStyle=k>.5?'rgba(122,78,38,.62)':'rgba(232,196,138,.42)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.8),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(80,46,22,.34)';c.beginPath();c.ellipse(X-R*.14,Y-R*.2,R*(.55+k*.5),R*.45,k*3,0,7);c.fill()}}}))}
  for(const X of[-3,-2,-1,0,1,2,3])J.add(S.paper([G.offset(G.svg(T.outer),9)[0].map(([a,b])=>{const k=Math.abs(X)===2?.95:1;return[a*k+X*GAP,Math.min(b*k,-250)]})],{color:'#7a3b32',to:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}))}
 // the hollow behind the hero's root tip: opens up when the flame catches
 const niche=S.group({x:2,y:-540});niche.add(S.paper(G.blob(0,-62,122,172,{seed:12,amp:.09}),{color:'#8c4a2c',to:'#6b3421',lift:0,thick:0,rim:0,shadow:0,px:0,py:0}),S.paper(G.blob(0,-60,106,154,{seed:12,amp:.09}),{color:C.hole,to:C.hole2,lift:0,thick:0,rim:-1.5,px:0,py:0}));J.add(niche);
 {const p=[];for(let X=-WW;X<=WW;X+=12)p.push([X,-352+12*Math.sin(X/70)]);for(let X=WW;X>=-WW;X-=9)p.push([X,-252+138*Math.pow(u01(X),2.7)]);J.add(S.paper([p],{color:'#e39aa2',to:mix('gum','pulp',.3),lift:14,thick:5,res:1,gx:0}))}
 const side=[-3,-2,-1,2,3].map(i=>{const n=cand({x:i*GAP,y:0,s:Math.abs(i)===2?.95:1,fl:false,pulps:['pulp']});J.add(n);return n});

 // ---------- bench: a long box. Two front doors hide what each candle really stands on ----------
 const WELL=118,SH=WELL/11,bench=S.group({x:540,y:1720,order:24}),NX=[-270,270],NW=440;
 bench.add(S.paper(G.rect(-640,3,1280,300),{color:C.night2,to:'#070b18',lift:0,thick:0,rim:0,shadow:0}));
 const sheets=NX.map((X,k)=>[...Array(11)].map((_,i)=>{const n=S.paper(G.rrect(-NW/2-22,0,NW+44,SH-1.2,2),{x:X+(k?1:-1)*0,y:i*SH,color:['cream','#dfe7f2','#f3dfb4'][i%3],lift:3,thick:1.4,rough:.35,px:0,py:0});bench.add(n);return n}));
 bench.add(S.paper([[[-640,0],[-490,0],[-490,WELL+3],[-50,WELL+3],[-50,0],[50,0],[50,WELL+3],[490,WELL+3],[490,0],[640,0],[640,560],[-640,560]]],{color:'#27457a',to:'#1a2f59',lift:10,thick:4,rough:.6,res:1,paint:c=>{c.fillStyle='rgba(180,208,246,.35)';c.fillRect(-700,-2,1400,7)}}));
 const doors=NX.map(X=>{const n=S.paper(G.rect(-NW/2,0,NW,WELL+2),{x:X,y:0,color:'#33589a',to:'#274679',lift:7,thick:3,rough:.5,px:0,py:WELL+2,paint:c=>{c.fillStyle='rgba(180,208,246,.42)';c.fillRect(-NW/2,0,NW,7);c.strokeStyle='rgba(10,18,44,.35)';c.lineWidth=4;c.beginPath();c.roundRect(-NW/2+16,20,NW-32,WELL-36,12);c.stroke()}});bench.add(n);return n});
 const openDoor=(k,t)=>{doors[k].to(t,{fold:90},.42,'in');S.sfx(t+.3,'thud',.6)},closeDoor=(k,t)=>doors[k].to(t,{fold:0},.25,'out');

 // ================= b1: three candles in the jaw, the sore one catches =================
 const hero=cand({halo:true,pulps:['red','orange','pulp','pdl'],order:50}),mate=cand({x:540+GAP*S0,pulps:['pulp','orange','pdl'],order:46});
 const P=hero.parts,M=mate.parts,b1=B.b1,b2=B.b2,b3=B.b3,b4=B.b4,b5=B.b5,b6=B.b6,b7=B.b7,b8=B.b8,b9=B.b9,b10=B.b10;
 for(const n of[J,hero,mate]){const y=n.get('y',0);n.set(-9,{y:y+90}).to(-.35,{y},.95,'soft')}
 {const t=at('b1','flare-up')-.08,h=at('b1','already')-.05;
  niche.set(-9,{s:.42}).to(t-.05,{s:1.03},.5,'back');P.halo.set(-9,{s:1}).to(t+.05,{s:.78},.4,'io').to(h,{s:1.5},.35,'back').to(h+.5,{s:1.08},.6,'io');
  hero.burn(t,190,172,.8,'spring');S.sfx(t,'whoosh',.8).sfx(h,'thud',.5);
  hero.to(h,{rot:-1.4},.1,'out').to(h+.1,{rot:1.2},.14,'sine').to(h+.24,{rot:-.7},.14,'sine').to(h+.38,{rot:0},.2,'sine');
  S.cam.set(-9,{s:1,x:0,y:0}).to(.5,{s:1.045,y:-9},b1.t1-.8,'io')}

 // ================= b2: one hundred root canals, three of them back unplanned =================
 const cellX=i=>42+69.4*(i+.5),cellY=j=>694+69*j,ms=.098,LIT=[[3,5],[7,2],[6,8]],t2=b2.t0-.28;
 S.cam.to(t2,{s:1,x:0,y:0},.8,'io');
 {const[hi,hj]=LIT[0],hx=cellX(hi),hy=cellY(hj);
  J.to(t2,{x:hx,y:hy,s:ms},.85,'io').to(t2+.3,{a:0},.4,'in');mate.to(t2,{x:hx+GAP*ms,y:hy,s:ms},.85,'io').to(t2+.3,{a:0},.4,'in');
  hero.to(t2,{x:hx,y:hy,s:ms,sx:1.3},.85,'io');P.fl.to(t2+.2,{sx:44/(182*ms)/1.3,sy:52/(240*ms)},.7,'io');P.halo.to(t2+.2,{a:0},.3,'io');S.sfx(t2,'whoosh',.7);
  const mini=G.svg('M-10 -25 C-12 -19 -19 -14 -19 -6 C-19 -1 -15 0 -10 0 L10 0 C15 0 19 -1 19 -6 C19 -14 12 -19 10 -25 C11 -36 8 -47 4 -53 C2 -56 -2 -56 -4 -53 C-8 -47 -11 -36 -10 -25Z'),blue=at('b2','hundred')-.1;
  for(let j=0;j<10;j++)for(let i=0;i<10;i++){const k=LIT.findIndex(q=>q[0]===i&&q[1]===j),d=Math.hypot(i-hi,j-hj),e=t2+.42+d*.05,out=b3.t0-.22+(9-j)*.014+i*.005;
   const w=once('mw',()=>S.paper(mini,{color:'#e9e3d4',to:'#d3c6a8',lift:7,thick:2,rough:.4,seed:3,px:0,py:0})),b=once('mb',()=>S.paper(mini,{color:'#5c8fd8',to:'#3f73c4',lift:7,thick:2,rough:.4,seed:3,px:0,py:0}));
   for(const q of[w,b]){q.o.order=k<0?20:53;q.set(-9,{x:cellX(i),y:cellY(j)})}
   if(k>=0){b.hide(-8);if(k){const f=flame({x:cellX(i),y:cellY(j)-52,order:52}),u=at('b2','three')+.12+k*.34;f.set(-9,{sx:0,sy:0}).to(u,{sx:44/182,sy:54/240},.6,'spring').to(out-.1,{sx:.01,sy:.01},.25,'in').hide(out+.16);S.sfx(u,'pop',.6);w.from(e,{s:.05,rot:-50},.4,'back');w.to(out,{s:.05,y:'+=40'},.28,'in').hide(out+.29)}else{w.from(t2+.66,{a:0},.25,'io');w.hide(b3.t0-.13)}continue}
   w.from(e,{s:.05,rot:-50},.4,'back');const f=Math.max(blue+(i+j)*.032,e+.42);b.show(f).set(-9,{a:0}).to(f,{a:1},.25,'sine').to(f,{s:1.22},.12,'out').to(f+.12,{s:1},.25,'io');w.t1=f+.26;b.to(out,{s:.05,y:'+=40'},.28,'in').hide(out+.29)}
  S.sfx(blue,'slide',.4);
  // the count, then the patient who comes back
  const x3=890,o=b3.t0-.18;const[n3]=lines([['3',226,0,'yellow']],{x:x3,y:704,order:80}),[a1,a2]=lines([['in 100',80,0],['root canals',42,64]],{x:x3,y:838,order:80});
  n3.from(at('b2','three')-.1,{s:.3,a:0},.45,'back');a1.from(at('b2','hundred')-.12,{y:'+=40',a:0},.4,'soft');a2.from(at('b2','root')-.08,{y:'+=30',a:0},.4,'soft');for(const n of[n3,a1,a2])n.exit(o,{a:0,y:'-=40'},.3)}

 // a patient, head and shoulders. .cheek puffs out, .patch spreads down the neck. About 250 wide, 270 tall
 const bust=(o)=>{const g=S.group(o),sk='#d19a6e',sk2='#b27a50',hr='#2b2230';const add=(d,c,q={})=>{const n=S.paper(d,{color:c,lift:8,thick:3,px:0,py:0,...q});g.add(n);return n};
  add(G.blob(0,-58,84,92,{seed:5,amp:.04}),hr,{lift:10});add('M-124 134 C-122 78 -78 60 -34 52 L34 52 C78 60 122 78 124 134Z','#3f73c4',{to:'#2a54a0'});add('M-34 18 L34 18 L36 62 C18 86 -18 86 -36 62Z',sk2,{lift:3,thick:1});
  g.cheek=add(G.blob(-58,8,42,40,{seed:3,amp:.05}),sk,{to:'#d98068',px:-36,py:4,lift:4,thick:2});
  g.face=add('M0 -124 C52 -124 72 -88 70 -44 C68 8 44 50 0 52 C-44 50 -68 8 -70 -44 C-72 -88 -52 -124 0 -124Z',sk,{to:sk2,lift:5,paint:c=>{stroke(c,[[-46,-60,-32,-52,-18,-60],[18,-60,32,-52,46,-60]],hr,6);stroke(c,[[-50,-78,-34,-90,-16,-76],[50,-78,34,-90,16,-76]],hr,6);stroke(c,[[-4,-52,8,-26,-4,-22]],'rgba(110,60,34,.6)',5);stroke(c,[[-20,14,2,-4,24,12]],'#7a2f2a',6)}});
  g.patch=add(G.blob(0,0,36,34,{seed:6,amp:.12}),'red',{to:'#c23a42',lift:0,shadow:0,thick:0,x:-60,y:8,a:.72,rim:0});
  add('M-76 -56 C-86 -128 -36 -156 6 -152 C54 -150 84 -118 76 -56 C66 -84 48 -98 22 -104 C-8 -92 -44 -96 -76 -56Z',hr,{lift:5});return g};
 {const t=at('b2','patients')-.1,o=b3.t0-.16,g=S.group({x:890,y:1138,rot:4,order:70,s:.97});
  g.add(S.paper(G.rrect(-138,-176,276,352,18),{color:'cream',to:'#eadfc6',lift:22,thick:5,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-150,-190,300,66);c.fillStyle='rgba(12,20,44,.55)';for(const x of[-74,74]){c.beginPath();c.arc(x,-150,12,0,7);c.fill()}}}));
  for(const x of[-74,74])g.add(S.paper(G.rrect(x-6,-196,12,48,6),{color:'steel',lift:5,thick:2}));
  const f=bust({x:4,y:36,s:.92});g.add(f);f.cheek.set(-9,{s:.3});f.patch.set(-9,{s:0});
  const z=S.paper(D.bolt,{x:-92,y:-34,s:.36,color:'red',lift:9,thick:4,rot:-8});g.add(z);
  g.from(t,{flip:-88,x:'+=140'},.5,'soft').sfx(t,'flip',.6);g.to(at('b2','unplanned')-.05,{rot:-7},.18,'out').to(at('b2','unplanned')+.13,{rot:-4},.4,'spring');
  z.from(at('b2','pain')-.1,{s:0,rot:50},.4,'back').sfx(at('b2','pain')-.1,'pop',.6);z.to(at('b2','pain')+.32,{rot:6},.12,'sine').to(at('b2','pain')+.44,{rot:-8},.12,'sine');
  const w=at('b2','swelling')-.08;f.cheek.to(w,{s:1.22},.8,'spring');f.patch.to(w+.05,{s:.86},.6,'back');S.sfx(w,'drop',.6);
  g.exit(o,{x:'+=420',rot:14},.36)}

 // ================= b3 and b4: flame height is relative risk, the box is the evidence under it =================
 const BY=1190,CS=.47,U=52,APX=BY-560*CS,HX3=215,HX=168,MX=676;
 {const t=b3.t0-.13,s1=at('b3','strongest')-.12,th=at('b3','thin')-.1;
  const gv=s1-.6;bench.to(t,{y:1300},.7,'soft').to(gv,{y:BY},.6,'io');S.sfx(t,'whoosh',.5);
  P.fl.to(t,{sx:.1,sy:.02},.4,'in').to(t+.42,{sx:0},.01);hero.to(t,{x:540,y:1300,s:1,sx:1},.85,'back').to(gv,{x:HX3,y:BY,s:CS},.6,'io');
  P.halo.to(at('b3','pain')-.15,{a:1,s:1.35},.35,'back').to(at('b3','pain')+.25,{s:.98},.5,'io');S.sfx(at('b3','pain')-.1,'pop',.4);
  hero.burn(s1,5.83*U+4,112,1,'back',CS);S.sfx(s1,'whoosh',.9);
  // the review pools fifteen studies: they gather around the tooth, then all go into the box it stands on
  {const L=[[112,700],[282,690],[60,880],[212,872],[352,868],[122,1062],[292,1058],[798,694],[968,704],[726,870],[868,880],[1016,872],[790,1062],[950,1056]].concat([[644,700]]),m=at('b3','meta-analysis')-.05;L.forEach(([x,y],i)=>{const n=once('study',()=>S.paper(G.rrect(-62,-78,124,156,5),{color:'cream',to:'#e2d8c0',lift:12,thick:3,seed:61,rough:.8,px:0,py:0,paint:c=>{c.fillStyle='#2a54a0';c.fillRect(-46,-60,72,13);c.fillStyle='rgba(42,60,110,.34)';for(let k=0;k<7;k++)c.fillRect(-46,-34+k*14,[92,86,92,70,92,88,54][k],6)}}));
    const px=x,py=y,r0=((i*37)%17)-8;n.o.order=22;n.set(-9,{x:px,y:py,rot:r0,s:.92});n.sway({y:5,rot:1.2,period:2.4+i%4*.3,phase:i*.17});
    n.from(b3.t0-.12+((i*5)%15)*.022,{y:'-=260',a:0,rot:r0+(i%2?30:-30)},.45,'soft');const u=m+((i*4)%15)*.032;n.to(u,{y:1396,x:lerp(px,540,.42),rot:0},.42,'in').hide(u+.43)});S.sfx(b3.t0-.1,'flip',.5).sfx(m+.2,'slide',.7)}
  // evidence: only three sheets, and the candle rocks on them
  sheets[0].forEach((n,i)=>{if(i>2)n.t1=-8});openDoor(0,th);
  const w=(n,k,a)=>{let s=0;for(let u=th+.35;u<b5.t0-.5;u+=.42)n.to(u,{rot:(s++%2?-1:1)*a*(1-.3*((s*7)%3)/3)},.42,'sine');n.to(b5.t0-.5+.05,{rot:0},.1,'sine')};
  w(hero,1,2.3);sheets[0].slice(0,3).forEach((n,i)=>w(n,1,.5+i*.12));
  // scale: no added risk = 1 unit above the root tip
  const y1=APX-U,ln=S.dyn((c,tt)=>{const p=E.out(clamp((tt-s1+.35)/.7)),q=clamp((b5.t0-.02-tt)/.2);c.globalAlpha*=q*.95;c.strokeStyle=PAL.enamel;c.lineWidth=4;c.setLineDash([15,12]);c.beginPath();c.moveTo(62,y1);c.lineTo(lerp(62,1018,p),y1);c.stroke()},{order:30});ln.show(s1-.35).hide(b5.t0);
  const nl=S.text('no added risk',{size:36,weight:600,color:'enamel',x:680,y:y1+32,order:80,lift:5});nl.from(s1-.1,{a:0,x:'-=30'},.4,'soft').to(b4.t0-.35,{x:384},.6,'io').exit(b5.t0-.2,{a:0},.25);
  // numbers: large while alone, then they make room
  const N=(txt,x,y,t0,o={})=>{const n=S.text(txt,{size:112,color:'yellow',order:80,lift:12,x,y});return n};
  const a=S.text('RR 5.8',{size:178,color:'yellow',order:80,lift:12,x:680,y:694}),L=lines([['3 studies',66,0],['very low certainty',46,62]],{x:680,y:1040,order:80}),vn=S.text('vs no pain before',{size:46,weight:600,color:'enamel',x:680,y:800,order:80,lift:5});
  a.from(s1+.12,{s:.5,a:0},.5,'back');L.forEach((n,i)=>n.from(s1+.32+i*.1,{a:0,y:'+=26'},.4,'soft'));vn.from(s1+.24,{a:0,y:'+=26'},.4,'soft');
  const v=b4.t0-.35;a.to(v,{x:384,y:694,s:.58},.6,'io');vn.to(v,{x:384,y:778,s:.83},.6,'io');L[0].to(v,{x:392,y:1052,s:.79},.6,'io');L[1].to(v,{x:392,y:1104,s:.8},.6,'io');hero.to(v,{x:HX},.6,'io');
  // second candle: dark canal, no sore tip
  mate.set(b3.t0,{a:1,x:1260,y:BY,s:CS});mate.pulp(b3.t0,'pdl',.01);const nv=at('b4','non-vital')-.1,tw=at('b4','twice')-.1,fm=at('b4','firmer')-.1;
  mate.to(nv,{x:MX},.7,'soft').to(nv,{rot:-5},.25,'out').to(nv+.45,{rot:0},.6,'spring');S.sfx(nv,'slide',.6);
  mate.burn(tw,2.18*U+4,112,.8,'back',CS);S.sfx(tw,'whoosh',.6);
  const a4=S.text('RR 2.2',{size:178,color:'yellow',order:80,lift:12,x:884,y:694,s:.58}),L4=lines([['11 studies',52,0],['moderate certainty',35.5,52]],{x:888,y:1052,order:80});
  const vs=S.text('vs vital teeth',{size:38,weight:600,color:'enamel',x:884,y:778,order:80,lift:5});
  a4.from(tw+.12,{s:.2,a:0},.5,'back');vs.from(tw+.3,{a:0,y:'+=20'},.4,'soft');L4.forEach((n,i)=>n.from(tw+.4+i*.1,{a:0,y:'+=26'},.4,'soft'));
  openDoor(1,fm-.25);sheets[1].forEach((n,i)=>{if(i){n.from(fm+.02+i*.075,{x:'+=520'},.3,'out');if(i%2)S.sfx(fm+.2+i*.075,'tick',.5)}});S.sfx(fm+1.1,'thud',.7);
  mate.to(fm+1.02,{sy:.965},.07,'out').to(fm+1.09,{sy:1},.3,'spring');
  const o=b5.t0-.2;for(const n of[a,vn,...L,a4,...L4,vs])n.exit(o,{a:0,y:'-=50'},.28)}

 // ================= b5: the model flags eight, one of them flares =================
 const X8=i=>524+(i-3.5)*121,B5=1296,S5=.5;
 {const t=b5.t0-.14,m=at('b5','model')-.05,one=at('b5','one')-.1,fg=at('b5','flagged')-.12,out=b6.t0-.12;
  closeDoor(0,t);closeDoor(1,t);bench.to(t,{y:B5},.6,'io');hero.burn(t,0,40,.35,'in',CS);mate.burn(t,0,40,.35,'in',CS);P.halo.to(t,{a:0,s:.5},.3,'in');
  hero.to(t+.05,{x:X8(4),y:B5,s:S5},.65,'io');mate.to(t+.05,{x:X8(6),y:B5,s:S5},.65,'io');hero.pulp(t+.3,'orange',.4);mate.pulp(t+.3,'orange',.4);S.sfx(t,'slide',.5);
  const T8=[...Array(8)].map((_,i)=>{if(i===4)return hero;if(i===6)return mate;const n=cand({x:X8(i),y:B5,s:S5,pulps:['orange'],fl:false,order:44});n.from(t+.18+i*.07,{y:'+=520',rot:i%2?8:-8},.6,'soft');n.exit(out+i*.02,{y:'+=560'},.4);return n});
  // the model: a viewfinder that hesitates, then sweeps the row and clips a flag on every tooth it passes
  const fr=S.group({x:X8(3),y:1130,order:72}),cr=(sx,sy)=>S.paper(G.tf([[[0,0],[46,0],[46,13],[13,13],[13,46],[0,46]]],{sx,sy,x:-sx*74,y:-sy*188}),{color:'gold',to:'gold2',lift:14,thick:4});const beam=S.dyn((c,u)=>{const g=c.createLinearGradient(0,-370,0,190),a=.8+.2*Math.sin(u*9);g.addColorStop(0,`rgba(255,226,140,${.62*a})`);g.addColorStop(.55,`rgba(255,214,110,${.26*a})`);g.addColorStop(1,`rgba(255,214,110,${.05*a})`);c.fillStyle=g;c.beginPath();c.moveTo(-22,-372);c.lineTo(22,-372);c.lineTo(66,176);c.lineTo(-66,176);c.fill()});
  const head=S.group({y:-430});head.add(S.paper(G.rrect(-13,-52,26,40,6),{color:'steel',to:'#8e9bb0',lift:8,thick:3}),S.paper(G.rrect(-92,-40,184,84,24),{color:'gold',to:'#d28f1f',lift:22,thick:6,paint:c=>{for(let i=0;i<3;i++){c.fillStyle='rgba(50,28,6,.45)';c.fillRect(48,-18+i*15,26,6);c.fillRect(-74,-18+i*15,26,6)}}}),S.paper(G.ellipse(0,20,40),{color:'#1c2a4e',to:'#0c1326',lift:10,thick:4}),S.paper(G.ellipse(0,22,25),{color:'#8fc0f6',to:'#3f73c4',lift:2,thick:0,paint:c=>{c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(-8,14,7,0,7);c.fill()}}));
  const rail=S.paper(G.rect(-60,-9,1200,18),{x:0,y:652,color:'#5d7194',to:'#35486c',lift:16,thick:4,order:71});rail.from(b5.t0+.02,{y:'-=200',a:0},.5,'soft');
  fr.add(beam,cr(1,1),cr(-1,1),cr(1,-1),cr(-1,-1),head);
  const pk=at('b5','picking'),gap=(m-pk-.35)/3;fr.from(b5.t0+.08,{y:'-=240',a:0},.5,'soft');[5,1,6].forEach((q,i)=>fr.to(pk+.4+i*gap*.86,{x:X8(q)},Math.min(.5,gap*.62),'io'));
  const dur=Math.min(1.7,one-m-.35);fr.to(m-.32,{x:X8(0)-10},.3,'io').to(m,{x:X8(7)+10},dur,'lin').exit(m+dur+.05,{a:0,y:'-=260'},.35);rail.exit(m+dur+.05,{a:0,y:'-=260'},.35);S.sfx(m,'slide',.6);
  const flags=T8.map((n,i)=>{const u=m+dur*(i*121+10)/867,g=S.group({x:X8(i)+35,y:B5-250*S5,order:43}),H=262;g.add(S.paper(G.rrect(-4,-H,8,H,3),{color:'cream',lift:7,thick:2,px:0,py:0}));
   const pen=S.paper('M0 0 C22 -9 42 8 70 -2 L56 24 L70 50 C44 58 22 42 0 52Z',{x:3,y:-H+4,color:'gold',to:'#e5a42c',lift:9,thick:3,px:0,py:0}).sway({rot:3,period:1.7,phase:i*.13});g.add(pen);g.from(u,{sy:.02,rot:16},.4,'back');S.sfx(u,'tick',.45);g.pen=pen;g.exit(out,{y:'+=560'},.4);return g});
  hero.burn(one,150,92,.8,'spring',S5);S.sfx(one,'whoosh',.8);hero.to(one,{s:S5*1.07},.2,'out').to(one+.2,{s:S5},.4,'io');
  flags.forEach((g,i)=>{if(i===4)return;const u=fg+(i<4?i:i-1)*.045;g.pen.to(u,{rot:74,shade:.42},.6,'bounce');g.pen.sw=null});S.sfx(fg+.1,'drop',.5);
  const n8=S.text('1 in 8',{size:176,color:'yellow',order:80,lift:12,x:540,y:700}),l8=S.text('flagged patients had a flare-up',{size:42,weight:600,color:'enamel',order:80,x:540,y:812});
  n8.from(one,{s:.5,a:0},.5,'back').exit(out-.14,{a:0,y:'-=30'},.2);l8.from(one+.3,{a:0,y:'+=26'},.4,'soft').exit(out-.14,{a:0,y:'-=30'},.2)}

 // ================= b6: penicillin as a candle snuffer, 1985 =================
 const S6=.62,B6=1300,CP=.92,X6=[285,795],AP6=B6-560*S6;
 const gold=cap('gold','#dc9a26'),cream=cap('#f3ecdb','#d9ccb0');
 const capG=S.group({x:X6[0],y:0,order:66}),capC=S.group({x:X6[1],y:0,order:45});capG.add(gold);capC.add(cream);
 {const t=b6.t0-.08,sp=at('b6','case')+.12,tr=at('b6','trial')-.15,pl=at('b6','painless')-.1,nv=at('b6','non-vital')-.1,bt=at('b6','beat')-.12,pb=at('b6','placebo')-.12;
  // whole capsule first: gold half on top, cream half below, mouths together
  for(const[n,x]of[[capG,540],[capC,540]])n.set(-9,{x,y:300,s:1.25,rot:0,a:1});capG.show(t-.2);capC.show(t-.2);
  const cx=540,cy=885;
  hero.burn(t,0,30,.35,'in',S5);P.fl.hide(1e8);
  hero.to(t+.1,{x:X6[0],y:B6,s:S6},.75,'io');mate.to(t+.1,{x:X6[1],y:B6,s:S6},.75,'io');bench.to(t,{y:B6},.5,'io');
  // falling, tilting, then upright and apart
  capG.set(t-.01,{y:300,rot:62});capC.set(t-.01,{y:300,rot:242});
  capG.to(t,{y:cy,rot:20},.8,'soft');capC.to(t,{y:cy,rot:200},.8,'soft');capG.to(t+.8,{rot:0},Math.max(.25,sp-t-.82),'io');capC.to(t+.8,{rot:180},Math.max(.25,sp-t-.82),'io');S.sfx(t+.1,'whoosh',.6);
  const HV=AP6-176;capG.to(sp,{x:X6[0],y:HV,s:CP},.7,'back');capC.to(sp,{x:X6[1],y:HV,s:CP,rot:360},.7,'back');S.sfx(sp,'snip',.7);
  hero.pulp(t+.25,'pulp',.4);mate.pulp(t+.25,'pulp',.4);hero.pulp(nv,'pdl',.35);mate.pulp(nv+.12,'pdl',.35);S.sfx(nv,'tap',.5);
  hero.burn(tr,160,112,.8,'spring',S6);mate.burn(tr+.12,160,112,.8,'spring',S6);S.sfx(tr,'whoosh',.6);
  for(const[n,d]of[[capG,0],[capC,.4]]){let s=1;for(let u=sp+.75+d*.4;u<(n===capG?bt:pb)-.42;u+=.6)n.to(u,{y:HV-(s++%2?12:0)},.6,'sine')}
  capG.to(bt,{y:AP6+26},.62,'in');hero.burn(bt+.24,30,76,.42,'in',S6);S.sfx(bt+.5,'thud',.8);smoke(X6[0]-84,AP6+20,bt+.62,1,67);smoke(X6[0]+80,AP6+10,bt+.8,.8,67);
  capC.to(pb,{y:AP6+26},.62,'in').to(pb+.62,{y:AP6+4},.16,'out').to(pb+.78,{y:AP6+22},.3,'sine');mate.burn(pb+.5,190,132,.5,'back',S6);S.sfx(pb+.5,'tap',.6);
  const tg=(s,x,u,c)=>S.tag(s,{x,y:B6-52,size:40,color:c,order:74}).from(u,{s:.5,a:0},.35,'back');
  B._tags=[tg('penicillin',X6[0],bt+.1,'gold'),tg('placebo',X6[1],pb+.1,'cream')];
  // ember under the gold cap
  const em=S.glow({x:X6[0],y:AP6+44,r:84,color:'#ff6a2a',order:65,a:0});em.to(bt+.55,{a:.9},.3,'io').hide(b7.t0+.3);live(em,{a:(v,tt)=>v*(.75+.25*Math.sin(tt*7))})}

 // ================= b7: later trials lift the caps again, and nothing settles =================
 {const t=b7.t0-.1,cf=at('b7','confirm')-.15,mt=at('b7','neither')-.1,all=at('b7','all')-.25,sm=Math.min(all+.62,at('b7','small')-.2),out=b8.t0-.12;
  capG.to(t,{y:AP6-560,rot:-14},.75,'in').hide(t+.76);capC.to(t+.1,{y:AP6-560,rot:374},.75,'in').hide(t+.86);S.sfx(t+.1,'slide',.6);
  mate.burn(t+.3,160,112,.4,'io',S6);hero.burn(cf,160,112,.9,'spring',S6);S.sfx(cf,'whoosh',.8);
  // everything steps back so the box under the candles shows
  const k=.86,X=[290,790],S7=S6*k,AP7=BY-560*S7,H=150;
  sheets.forEach((q,j)=>q.forEach((n,i)=>{if(i>1)n.t1=Math.min(n.t1,b5.t0+.13);else n.set(b5.t0+.13,{x:NX[j]+(i?9:-6),y:i*SH})}));
  for(const[n,x]of[[hero,X[0]],[mate,X[1]]])n.to(all,{x,y:BY,s:S7},.6,'io');bench.to(all,{y:BY},.6,'io');B._tags.forEach((n,i)=>n.to(all,{x:X[i],y:BY-46,s:.88},.6,'io').exit(out,{a:0},.25));
  openDoor(0,sm);openDoor(1,sm+.1);
  // ruler on the two tips. Flame heights and ruler angle come from the same track, so it always touches both
  const RO=S.group({x:540,order:70}),ruler=S.group(),RW=760;RO.add(ruler);ruler.add(S.paper(G.rrect(-RW/2,-30,RW,30,5),{color:'gold',to:'#dc9a26',lift:14,thick:4,px:0,py:0,paint:c=>{for(let i=1;i<38;i++){c.fillStyle='rgba(50,28,6,.6)';c.fillRect(-RW/2+i*20-1.5,-30,3,i%5?10:18)}}}));
  const tipY=u=>lerp(AP6-160,AP7-H,E.io(clamp((u-all)/.6))),amp=u=>lerp(1.1,4.2,clamp((u-sm)/.6)),ang=u=>u<mt+.5?0:amp(u)*osc(u-mt-.5,1.35,2.2,0)*clamp((u-mt-.5)/.4),dx=u=>lerp(255,250,E.io(clamp((u-all)/.6)));
  live(RO,{y:(v,u)=>tipY(u)+v,rot:(v,u)=>v+ang(u)});ruler.from(mt,{x:-1050,y:-46},.42,'out').to(mt+.42,{y:0},.14,'in').exit(out,{x:1200,rot:16},.4);S.sfx(mt,'slide',.7);
  const lock=(n,d)=>{const f=n.parts.fl,g=f.get.bind(f);f.get=(p,u)=>{if(u<mt+.4||u>out-.01||(p!=='sy'&&p!=='sx'))return g(p,u);const s=n.get('s',u),h=n.get('y',u)-552*s-(tipY(u)+d*dx(u)*Math.sin(ang(u)*Math.PI/180));return p==='sy'?h/(240*s):112*lerp(1,.95,clamp((u-all)/.6))/(182*s)}};lock(hero,-1);lock(mate,1);
  const rock=(n,a)=>{let s=0;for(let u=sm+.45;u<out-.35;u+=.4)n.to(u,{rot:(s++%2?-1:1)*a},.4,'sine');n.to(out,{rot:0},.15,'sine')};rock(hero,1.3);rock(mate,-1.3);
  P.fl.to(out-.01,{sy:H/(240*S7),sx:106/(182*S7)},.005);M.fl.to(out-.01,{sy:H/(240*S7),sx:106/(182*S7)},.005)}

 // ================= b8: healed roots, London cohort =================
 const B8=1236,H100=560,CX=[352,856],TX=[158,662];
 const spots=(()=>{const r=rng(21),a=[];for(let i=0;i<150;i++)a.push([r()*250-125,-r()*500,4+r()*9,r()]);return a})();
 const column=(x,pc)=>{const h=H100*pc/100,g=S.group({x,y:B8,order:34});g.tube=S.paper(G.add(G.rrect(-122,-H100-7,244,H100+7,10),G.rrect(-115,-H100,230,H100+14,6)),{color:'pale',a:.75,lift:6,thick:1,rough:.4});
  g.fill=S.paper(G.rect(-115,-h,230,h),{color:'#ecd3a0',to:'#cda468',lift:9,thick:3,dir:'up',rough:.8,paint:c=>{for(const[X,Y,R,k]of spots){c.fillStyle=k>.5?'rgba(150,104,56,.5)':'rgba(255,240,206,.5)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.8),R*(1.1-k*.4),k*3,0,7);c.fill()}}});
  g.num=S.text(pc+'%',{size:104,color:'night',order:80,x:0,y:-h+74,lift:0,shadow:0,thick:0,rim:0});g.add(g.fill,g.tube,g.num);return g};
 const cP=column(CX[0],75),cN=column(CX[1],84);
 {const t=b8.t0-.1,us=at('b8','usually')-.1,ls=at('b8','less')-.1,pn=at('b8','pain')-.12,out=b9.t0-.14;
  closeDoor(0,t);closeDoor(1,t);bench.to(t,{y:B8},.6,'io');
  const S7=S6*.86,SM=.5;for(const[n,q,x]of[[hero,P,TX[0]],[mate,M,TX[1]]]){const ax=n.get('x',t),ay=n.get('y',t)-560*S7;q.fl.to(t,{sx:.05,sy:.02},.3,'in').to(t+.31,{sx:0},.01);smoke(ax,ay+6,t+.1,.8);n.to(t+.12,{x,y:B8,s:SM},.7,'io')}
  S.sfx(t+.1,'drop',.5);
  [cP,cN].forEach((g,i)=>{g.tube.from(at('b8','heal')-.2+i*.1,{y:'+=520'},.55,'soft');g.t0=t+.3});
  // both fill together to 75, then one goes on to 84
  const hn=H100*.84,hp=H100*.75,w=(px,h)=>clamp((px+13)/(h+26));cP.fill.set(-9,{wipe:0}).to(us,{wipe:w(hp*.66,hp)},.8,'out').to(us+.8,{wipe:w(hp-2,hp)},Math.max(.5,ls-us-.85),'sine').to(ls,{wipe:1},.1);
  cN.fill.set(-9,{wipe:0}).to(us,{wipe:w(hp*.66,hn)},.8,'out').to(us+.8,{wipe:w(hp-2,hn)},Math.max(.5,ls-us-.85),'sine').to(ls,{wipe:1},.6,'back');S.sfx(us,'slide',.7).sfx(ls,'slide',.6);
  cN.num.from(ls+.3,{s:.4,a:0},.4,'back');cP.num.from(pn-.1,{s:.4,a:0},.4,'back');S.sfx(pn-.1,'pop',.5);
  // the group with pain between visits: its root tip sores up again
  P.halo.to(at('b8','cohort')-.1,{a:1,s:.95},.4,'back');P.halo.to(pn,{s:1.35},.2,'out').to(pn+.2,{s:.95},.5,'io');hero.burn(pn,70,62,.7,'spring',SM);
  const tg=(s,x,u)=>S.text(s,{x,y:B8+48,size:38,weight:600,color:'enamel',order:74,lift:5}).from(u,{y:'+=26',a:0},.4,'soft').exit(out,{a:0},.25);
  tg('pain between visits',285,at('b8','heal')+.15);tg('no pain between visits',789,at('b8','heal')+.25);
S.text('roots healed, first treatments',{x:540,y:628,size:42,weight:600,color:'enamel',order:80,lift:6}).from(at('b8','heal')+.24,{a:0,y:'+=26'},.4,'soft').exit(out,{a:0},.25)}

 // ================= b9: one cause for both? =================
 const S9=1,X9=250,B9=1304;
 {const t=b9.t0-.14,inf=at('b9','infection')-.12,lf=at('b9','left')-.05,cd=at('b9','could')-.12,cs=at('b9','cause')-.05,bo=at('b9','both')-.1,out=b10.t0-.14,CX9=880;
  bench.to(t,{y:B9},.6,'io');cN.exit(t,{x:'+=420'},.4);mate.exit(t,{x:'+=560'},.45);M.fl.hide(t);
  P.fl.to(t,{sx:.05,sy:.02},.3,'in').to(t+.32,{sx:0},.01);P.halo.to(t,{s:.8,a:.0},.3,'io');
  hero.to(t+.05,{x:X9,y:B9,s:S9},.8,'back');cP.to(t+.05,{x:CX9,y:B9},.75,'io');S.sfx(t,'whoosh',.6);
  // the shortfall between 75 and 84
  const y84=B9-H100*.84,y75=B9-H100*.75,gapN=S.group({x:CX9,y:(y84+y75)/2,order:60});gapN.add(S.paper(G.rect(-114,-(y75-y84)/2,228,y75-y84),{color:'red',a:.42,lift:0,thick:0,rim:0,shadow:0}),S.dyn((c,u)=>{c.strokeStyle=PAL.red;c.lineWidth=7;c.setLineDash([17,10]);c.lineDashOffset=-u*22;c.strokeRect(-114,-(y75-y84)/2,228,y75-y84)}));
  gapN.from(at('b9','suggest')-.1,{sx:0},.45,'out').exit(out,{a:0},.25);S.sfx(at('b9','suggest')-.1,'tick',.5);
  // loupe on the end of the canal
  const px=X9+2,py=B9-400,bx=548,by=1006,R=146,lp=S.group({x:bx,y:by,order:62});
  const lead=S.dyn((c,u)=>{const p=E.out(clamp((u-inf+.35)/.35)),q=clamp((out+.25-u)/.25);c.globalAlpha*=q;c.strokeStyle=PAL.gold;c.lineWidth=5;c.beginPath();c.ellipse(px,py,34*p,34*p,0,0,7);c.stroke();const a=Math.atan2(by-py,bx-px);c.beginPath();c.moveTo(px+34*Math.cos(a),py+34*Math.sin(a));c.lineTo(lerp(px+34*Math.cos(a),bx-(R)*Math.cos(a),p),lerp(py+34*Math.sin(a),by-(R)*Math.sin(a),p));c.stroke()},{order:61});lead.show(inf-.35).hide(out+.25);
  const clip=(d)=>d;
  lp.add(S.paper(G.ellipse(0,0,R+17),{color:'gold',to:'#d28f1f',lift:26,thick:6,px:0,py:0}),S.paper(G.ellipse(0,0,R),{color:'dentin',to:'#c79a5a',lift:0,thick:0,rim:-1.6,px:0,py:0,paint:c=>{const L=[];for(let i=-9;i<=9;i++){L.push([-54,i*24,-170,i*24-26]);L.push([54,i*24,170,i*24-26])}stroke(c,L,'rgba(150,104,56,.35)',3);
    c.fillStyle='#2b1410';c.beginPath();c.moveTo(-66,170);c.bezierCurveTo(-58,60,-56,-60,-42,-170);c.lineTo(42,-170);c.bezierCurveTo(54,-60,60,60,68,170);c.fill();stroke(c,[[-66,170,-58,10,-42,-170],[68,170,60,10,42,-170]],'rgba(110,62,30,.7)',6)}}));
  lp.from(inf-.12,{s:0},.5,'back').exit(out,{s:0},.3,'in');S.sfx(inf-.1,'pop',.7);
  const mic=[[-18,-104,15],[16,-82,17],[-26,-62,17],[8,-42,19],[-32,-22,16],[34,-14,15],[-4,2,20],[-40,32,16],[30,30,19],[-8,50,18],[44,68,14],[-42,82,17],[4,92,20],[34,112,15],[-22,124,15]];
  mic.forEach(([x,y,r],i)=>{const n=i%4===1?S.paper(G.rrect(-r*1.45,-r*.62,r*2.9,r*1.24,r*.62),{x,y,rot:i*47%180,color:'#e8794a',to:'#c44c33',lift:6,thick:3,px:0,py:0}):S.paper(G.blob(0,0,r,r,{seed:i+2,amp:.1}),{x,y,color:'#e25a55',to:'#b0313c',lift:6,thick:3,px:0,py:0});n.sway({x:4,y:5,rot:14,period:1.5+(i%5)*.35,phase:i*.21});lp.add(n);n.from(inf+.1+i*.035,{s:0},.35,'back')});
  // the same cluster, tiny, in the real canal
  [[0,-440,5],[4,-420,6],[-5,-404,6],[5,-388,6],[-3,-372,7],[7,-358,5]].forEach(([x,y,r],i)=>{const n=S.paper(G.ellipse(x,y,r),{color:'#e25a55',lift:2,thick:1});hero.add(n);n.from(inf-.2+i*.03,{s:0},.3,'back').exit(out,{a:0},.2)});
  // two dashed threads: a suggestion, not a proof
  const thread=(pts,u,col)=>{const q=G.smooth(pts,false)[0],n=S.dyn((c,tt)=>{const p=E.io(clamp((tt-u)/.55)),z=clamp((out+.2-tt)/.2),m=Math.max(1,Math.floor((q.length-1)*p));c.globalAlpha*=z;c.lineCap='butt';for(const[cl,w,o]of[['rgba(8,12,28,.45)',11,4],[col,8,0]]){c.strokeStyle=cl;c.lineWidth=w;c.setLineDash([18,11]);c.beginPath();c.moveTo(q[0][0]+o*.5,q[0][1]+o);for(let i=1;i<=m;i++)c.lineTo(q[i][0]+o*.5,q[i][1]+o);c.stroke()}c.setLineDash([]);const e=q[m],b=q[Math.max(0,m-3)],a=Math.atan2(e[1]-b[1],e[0]-b[0]);c.fillStyle=col;c.beginPath();c.moveTo(e[0]+20*Math.cos(a),e[1]+20*Math.sin(a));c.lineTo(e[0]+18*Math.cos(a+2.3),e[1]+18*Math.sin(a+2.3));c.lineTo(e[0]+18*Math.cos(a-2.3),e[1]+18*Math.sin(a-2.3));c.fill()},{order:64});n.show(u).hide(out+.2);S.sfx(u,'slide',.5)};
  thread([[492,848],[470,772],[416,722],[338,712]],cd,PAL.gold);thread([[640,870],[670,830],[704,838],[740,872]],cs,PAL.gold);
  P.halo.to(cd+.38,{a:1,s:.9},.35,'back').to(bo,{s:1.15},.16,'out').to(bo+.16,{s:.9},.4,'io');hero.burn(cd+.42,96,104,.8,'spring',S9);S.sfx(cd+.42,'whoosh',.7);gapN.to(bo,{s:1.12},.16,'out').to(bo+.16,{s:1},.4,'io');
  S.tag('flare-up?',{x:530,y:672,size:42,color:'#bf2f38',ink:'enamel',order:74}).from(cd+.5,{s:.5,a:0},.35,'back').exit(out,{a:0},.25);
  S.tag('less healing?',{x:CX9,y:y84-62,size:42,color:'#bf2f38',ink:'enamel',order:74}).from(cs+.45,{s:.5,a:0},.35,'back').exit(out,{a:0},.25);
  cP.exit(out,{x:'+=440'},.4)}

 // ================= b10: back to the row. Flag the two riskier teeth, put the capsule on the shelf =================
 {const t=b10.t0-.14,pf=at('b10','painful')-.1,nf=at('b10','non-vital')-.1,sv=at('b10','save')-.15,ab=at('b10','antibiotics')-.12,fv=at('b10','fever')-.12,sr=at('b10','spreading')-.12;
  P.fl.to(t,{sx:.05,sy:.02},.3,'in').to(t+.32,{sx:0},.01);P.halo.to(t,{a:1},.2);
  bench.to(t,{y:1750},.55,'in');niche.set(t-.2,{s:.44});
  J.set(t-.1,{x:540,y:bot-1000,s:S0,a:1}).to(t+.1,{y:bot},.8,'soft');hero.to(t+.05,{x:540,y:bot,s:S0},.8,'io');hero.pulp(t+.2,'red',.4);
  // the non-vital one comes back in its socket (a second node: the first left the stage in b9)
  const nvT=cand({x:GAP,y:0,s:1,fl:false,pulps:['pdl']});J.add(nvT);nvT.show(t-.1);S.sfx(t+.3,'slide',.6);
  P.halo.to(t+.6,{s:1.05},.4,'back').to(pf,{s:1.5},.2,'out').to(pf+.2,{s:1.02},.5,'io');
  // flags
  const flag=(u,par)=>{const g=S.group({x:3,y:-540}),H=178;g.add(S.paper(G.rrect(-6,-H,12,H,5),{color:'#fff8e6',to:'cream',lift:9,thick:3,px:0,py:0}),S.paper('M0 0 C40 -16 74 16 128 -2 L104 44 L128 92 C78 108 40 78 0 94Z',{x:5,y:-H+4,color:'#ffcf4d',to:'#f0ad2b',lift:18,thick:5,px:0,py:0,paint:c=>{c.fillStyle=PAL.night;c.beginPath();c.roundRect(43,16,15,38,7);c.fill();c.beginPath();c.arc(50.5,70,8.5,0,7);c.fill()}}).sway({rot:3,period:2.1,phase:u}));par.add(g);g.from(u,{sy:.02,rot:24},.5,'back');S.sfx(u,'flip',.6);return g};
  flag(pf,P.back);flag(nf,nvT.parts.back);nvT.to(nf,{rot:-1.5},.1,'out').to(nf+.1,{rot:1.2},.14,'sine').to(nf+.24,{rot:0},.2,'sine');
  // the row lifts, the shelf slides in under it
  const k=.74,yT=1074;J.to(sv,{y:yT,s:S0*k},.75,'io');hero.to(sv,{y:yT,s:S0*k},.75,'io');bench.to(sv+.05,{y:1300},.7,'soft');S.sfx(sv,'slide',.6);
  const a=S.group({x:205,y:1243,rot:-7,order:66,s:.76}),h1=cap('gold','#dc9a26'),h2=cap('#f3ecdb','#d9ccb0');h1.set(-9,{rot:-90,x:0});h2.set(-9,{rot:90,x:0});a.add(h2,h1);
  h1.from(sv+.25,{x:-420},.01);h2.from(sv+.25,{x:420},.01);h1.to(sv+.26,{x:-70},.5,'out').to(ab,{x:0},.22,'in');h2.to(sv+.26,{x:90},.5,'out').to(ab,{x:0},.22,'in');S.sfx(ab+.2,'snip',.8);a.set(-9,{y:1200}).to(ab+.26,{y:1243},.35,'bounce');a.show(sv+.25);
  // thermometer
  const th=S.group({x:520,y:1281,order:23,rot:4,s:.84}),hot=S.paper(G.rrect(-9,-196,18,190,9),{color:'red',lift:1,thick:0,rim:0,dir:'up',px:0,py:0});
  th.add(S.paper(G.add(G.svg('M-27 -46 L-27 -206 C-27 -242 27 -242 27 -206 L27 -46 C48 -30 50 6 24 20 C10 28 -10 28 -24 20 C-50 6 -48 -30 -27 -46Z')),{color:'#f7f9fc',to:'#c9d6ea',lift:16,thick:5,px:0,py:0,paint:c=>{for(let i=0;i<7;i++){c.fillStyle='rgba(20,33,63,.55)';c.fillRect(12,-206+i*24,i%2?9:14,4)}}}),S.paper(G.rrect(-9,-208,18,200,9),{color:'#8496b4',lift:0,thick:0,rim:-1,px:0,py:0}),hot,S.paper(G.ellipse(0,-10,25),{color:'red',to:'#b8303b',lift:2,thick:0,px:0,py:0}));
  th.from(fv,{y:'+=330',rot:24},.55,'back');hot.set(-9,{wipe:.12}).to(fv+.35,{wipe:1},.8,'back');S.sfx(fv,'slide',.6).sfx(fv+.4,'whoosh',.4);
  // redness that spreads from the jaw down the neck
  const f=bust({x:842,y:1206,s:.78,order:23});f.from(sr-.1,{y:'+=330'},.55,'back');f.cheek.set(-9,{s:1.12});f.patch.hide(-8);
  const nk=S.morph(G.blob(-60,8,34,32,{seed:6,amp:.12}),G.svg('M-94 -14 C-78 -36 -44 -30 -32 -8 C-26 10 -36 26 -30 42 C-22 60 -4 70 -10 92 C-22 112 -62 108 -70 86 C-74 66 -80 50 -90 34 C-100 18 -102 0 -94 -14Z'),{color:'red',to:'#c23a42',lift:0,thick:0,rim:0,shadow:0,a:.8,px:0,py:0});f.add(nk);nk.to(sr+.35,{m:1},.9,'io');S.sfx(sr,'slide',.5)}

 S.coverAt=b1.t1-.12;S.coverCam={s:1.06,y:96};
};
