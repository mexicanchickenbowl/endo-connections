// One visit or two? Hero: the VISIT 2 page hanging on a rod between twin single-rooted teeth.
// Views: twin teeth, down at the root tips, the culture bench, VISIT 1 page of 55 teeth, inside the canal, signpost and flames, pop-up guideline book, bridge of trials, twin teeth again.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const at=S.at.bind(S),B=S.B,TAU=Math.PI*2;
 S.world('house');S.dust({n:8});
 // a node whose properties follow a function of time; the function gets the normal track as g
 const drive=(n,o)=>{const g=n.get.bind(n);n.get=(p,t)=>o[p]?o[p](t,g):g(p,t);return n};

 S.headline('b1',{sub:'Necrotic teeth: what the trials show'});
 S.headline('b2',{sub:'924 necrotic teeth, 1+ year'});
 S.headline('b3',{sub:'Teeth fully healed at five years'});
 S.headline('b4',{gold:['two']});
 S.headline('b5',{sub:'8 studies, 257 cases'});
 S.headline('b7',{sub:'Asymptomatic lesions only'});

 // ---------- the tooth: a single-rooted premolar in section. Origin at the gum line; cusps at -268, root tip at 325 ----------
 const OUT='M-72 0 C-84 -40 -112 -96 -112 -160 C-112 -214 -92 -262 -58 -268 C-34 -272 -18 -240 2 -228 C20 -240 36 -252 62 -248 C94 -242 110 -206 110 -158 C110 -96 84 -40 72 0 C76 60 72 140 54 218 C42 270 26 312 8 324 C2 328 -6 327 -12 322 C-30 306 -46 268 -56 214 C-74 140 -76 60 -72 0Z',
  DEN='M-64 0 C-72 -36 -88 -86 -88 -140 C-88 -186 -76 -222 -56 -230 C-36 -234 -20 -206 2 -198 C22 -206 36 -218 56 -214 C78 -208 86 -178 86 -138 C86 -84 72 -36 64 0 C68 60 64 138 47 214 C36 264 22 304 7 315 C2 318 -5 317 -9 313 C-26 298 -40 262 -49 210 C-66 138 -68 60 -64 0Z',
  CAN='M-25 -231 L28 -231 C27 -214 26 -196 27 -182 C42 -164 44 -134 39 -104 C34 -62 27 -24 25 14 C22 96 16 190 8 268 C6 292 3 308 0 311 C-4 308 -7 292 -9 268 C-17 190 -23 96 -26 14 C-28 -24 -34 -62 -38 -104 C-43 -134 -40 -164 -25 -182 C-24 -196 -24 -214 -25 -231Z',
  GP='M-26 -20 C-10 -30 12 -30 25 -20 C25 -8 25 4 25 14 C22 96 16 190 8 268 C6 286 3 297 0 299 C-4 297 -7 286 -9 268 C-17 190 -23 96 -26 14 C-26 4 -26 -8 -26 -20Z',
  CORE='M-25 -232 L28 -232 C27 -214 26 -196 27 -182 C42 -164 44 -134 39 -104 C35 -72 29 -42 26 -20 C12 -29 -10 -29 -27 -20 C-30 -42 -35 -72 -38 -104 C-43 -134 -40 -164 -25 -182 C-24 -196 -24 -214 -25 -232Z',
  PLUG='M-29 -235 L32 -235 C31 -214 29 -198 29 -182 C36 -172 40 -160 41 -146 C20 -138 -16 -138 -40 -146 C-39 -160 -36 -172 -27 -182 C-26 -198 -27 -214 -29 -235Z',
  CAP='M-79 -24 C-92 -58 -121 -104 -121 -161 C-121 -224 -98 -274 -60 -279 C-34 -282 -17 -250 2 -239 C21 -250 37 -262 64 -258 C101 -251 119 -210 119 -159 C119 -102 92 -58 79 -24 C52 -8 28 -18 0 -20 C-28 -18 -52 -8 -79 -24Z';
 const tooth=(x,y,s=1)=>{const g=S.group({x,y,s}),p={};
  p.outer=S.paper(OUT,{color:'enamel',to:mix('enamel','dentin',.3),lift:18,thick:4,paint:c=>{
   c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-92,-168,8,54,.12,0,7);c.fill();
   c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-160,8);c.quadraticCurveTo(0,-54,160,8);c.lineTo(160,400);c.lineTo(-160,400);c.fill();
   c.strokeStyle='rgba(120,80,36,.28)';c.lineWidth=3;c.beginPath();c.moveTo(-160,8);c.quadraticCurveTo(0,-54,160,8);c.stroke()}});
  p.den=S.paper(DEN,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1,paint:c=>{c.strokeStyle='rgba(150,104,52,.17)';c.lineWidth=2;for(let v=-200;v<300;v+=15)for(const d of[-1,1]){c.beginPath();c.moveTo(d*16,v+18);c.quadraticCurveTo(d*50,v+6,d*92,v-16);c.stroke()}}});
  p.canal=S.paper(CAN,{color:'pdl',to:'#2a1510',lift:2,thick:0,rim:-1});
  p.clean=S.paper(CAN,{color:'#9a6a3c',to:'#6f4526',lift:0,thick:0,rim:-1,dir:'down'}).set(-9,{wipe:0});
  p.wet=S.paper(GP,{color:'#5f9be0',to:'#2f69b8',lift:0,thick:0,rim:-1,dir:'up',paint:c=>{c.fillStyle='rgba(255,255,255,.35)';for(const[a,b,r]of[[-4,150,5],[5,190,4],[-2,226,4],[8,110,5],[-10,86,6]]){c.beginPath();c.arc(a,b,r,0,7);c.fill()}}}).set(-9,{wipe:0});
  p.dress=S.paper(GP,{color:'#fffdf6',to:'#dfe6ee',lift:0,thick:0,rim:0,dir:'down'}).set(-9,{wipe:0});
  p.gp=S.paper(GP,{color:'orange',to:mix('orange','rust',.35),lift:0,thick:0,rim:.6,dir:'up'}).set(-9,{wipe:0});
  p.core=S.paper(CORE,{color:'#e9eef4',to:'#c5d2e2',lift:1,thick:0,rim:.6,dir:'down'}).set(-9,{wipe:0});
  p.plug=S.paper(PLUG,{color:'#dfe5ec',to:'#b9c6d6',lift:3,thick:1}).set(-9,{a:0});
  g.add(p.outer,p.den,p.canal,p.clean,p.wet,p.dress,p.gp,p.core,p.plug);g.parts=p;return g};
 // periapical lesion: nested paper steps, scaled about the root tip
 const lesion=(x,y,sd)=>{const g=S.group({x,y});g.add(S.paper(G.blob(0,8,92,84,{seed:sd,amp:.09}),{color:'#8a3a2c',to:'pdl',lift:0,thick:0,rim:-2,shadow:0}),S.paper(G.blob(0,8,77,70,{seed:sd,amp:.09}),{color:'red',to:'pulp',lift:2,thick:0,rim:-1.4}),S.paper(G.blob(2,16,46,41,{seed:sd+3,amp:.12}),{color:'pulp',to:'#8d2a2c',lift:1,thick:0,rim:-1}).sway({rot:5,period:3.4}));return drive(g,{s:(t,q)=>q('s',t)*(1+.03*Math.sin(t*3.6))})};
 const spots=(c,x0,x1,y0,y1,n,sd)=>{const r=rng(sd);for(let i=0;i<n;i++){const X=lerp(x0,x1,r()),Y=lerp(y0,y1,r()),R=5+r()*13,k=r();c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}};

 // ---------- twin jaw, drawn in screen coordinates ----------
 const XL=215,XR=865,GUM=905,ROD=668,HOLE=700,J=S.group({order:0,px:540,py:660}),under=n=>{const k=J.kids;k.splice(k.indexOf(n),1);k.splice(k.indexOf(P),0,n);return n};
 {const crest=[],top=[],bot=[],near=x=>Math.min(Math.abs(x-XL),Math.abs(x-XR));
  for(let x=-340;x<=1420;x+=16){const d=clamp(near(x)/170);crest.push([x,962-22*E.sine(d)+5*Math.sin(x/70)]);top.push([x,GUM+8-34*Math.sin(clamp((near(x)-40)/190)*Math.PI)*(1-.4*d)+3*Math.sin(x/90)]);bot.unshift([x,988+8*Math.sin(x/64)])}
  J.add(S.paper([[...crest,[1420,1740],[-340,1740]]],{color:'bone',to:mix('bone','marrow',.45),lift:16,thick:4,res:1,paint:c=>spots(c,-340,1420,985,1720,740,4)}));
  // new bone that is uncovered as a lesion shrinks; the dashed line keeps its first outline
  const patch=x=>S.paper(G.blob(x-1,GUM+326,92,84,{seed:3,amp:.09}),{color:'#f6e6bf',to:'#ecd5a2',lift:1,thick:0,rim:-1.6,a:0,paint:c=>{const p=G.blob(x-1,GUM+326,85,77,{seed:3,amp:.09})[0];c.strokeStyle='rgba(158,74,52,.75)';c.lineWidth=4.5;c.lineCap='round';c.setLineDash([13,12]);c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.stroke();c.setLineDash([]);c.strokeStyle='rgba(176,132,74,.45)';c.lineWidth=3;for(let i=0;i<9;i++){const a=i*.7;c.beginPath();c.moveTo(x+44*Math.cos(a),GUM+326+40*Math.sin(a));c.lineTo(x+66*Math.cos(a+.12),GUM+326+60*Math.sin(a+.12));c.stroke()}}});
  J.pL=patch(XL);J.pR=patch(XR);J.add(J.pL,J.pR);
  for(const X of[XL,XR])J.add(S.paper(G.offset(G.svg(OUT),9).map(p=>p.map(([a,b])=>[a+X,Math.max(b,52)+GUM])),{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}));
  // lesions show in front of the socket line but behind the roots
  J.lesL=lesion(XL-1,GUM+318,3);J.lesR=lesion(XR-1,GUM+318,3);J.add(J.lesL,J.lesR);
  J.add(S.paper([[...top,...bot]],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:4,res:1}));
  J.rod=S.paper(G.rrect(270,ROD-8,540,16,8),{color:'gold',to:'gold2',lift:12,thick:4});J.add(J.rod)}
 const TL=tooth(XL,GUM),TR=tooth(XR,GUM),L=TL.parts,R=TR.parts;J.add(TL,TR);
 const lockstep=(t,s,d,e='io')=>{for(const l of[J.lesL,J.lesR])l.to(t,{s},d,e)};

 // ---------- the VISIT 2 page. k 1: 270 x 290, origin at its right ring hole ----------
 const pagePaint=(k,x0,y0,num)=>c=>{c.save();c.translate(x0,y0);c.scale(k,k);c.fillStyle=PAL.gold;c.fillRect(-20,-20,320,340);c.fillStyle='#f8f1df';c.beginPath();c.roundRect(9,9,252,272,12);c.fill();
  c.fillStyle=PAL.blue;c.beginPath();c.roundRect(9,9,252,88,[12,12,0,0]);c.fill();c.fillStyle='rgba(10,19,48,.22)';c.fillRect(9,97,252,5);
  c.fillStyle='#0c1630';for(const x of[60,210]){c.beginPath();c.arc(x,20,9,0,7);c.fill()}
  c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(48,700);c.fillText('VISIT',135,80);
  c.fillStyle=PAL.navy;c.font=font(196,700);c.fillText(num,135,257);c.restore()};
 const KP=1.16,HX=627,HL=HX-150*KP; // page scale, right and left ring positions on the rod
 const P=S.group({x:HX,y:HOLE});P.add(S.paper(G.rrect(-210*KP,-20*KP,270*KP,290*KP,18*KP),{lift:28,thick:6,color:'gold',paint:pagePaint(KP,-210*KP,-20*KP,'2')}));
 const HANG=-31; // rest angle of the page when one ring holds it
 const ring=(x,open)=>S.paper(open?G.arc(0,0,18,29,-28,250):G.add(G.ellipse(0,0,29),G.ellipse(0,0,18)),{x,y:ROD+15,color:'gold',to:'gold2',lift:7,thick:3,px:0,py:0});
 const rL=ring(HL),rR=ring(HX),oL=ring(HL,true),oR=ring(540,true),cL=ring(HL),cR=ring(HX);
 J.add(oL,P,rL,rR,oR,cL,cR);
 const tS=at('b1','not')-.05,tSec=at('b1','second')-.05,tFall=at('b9','today')+.35,tBack=at('b9','rebook')-.35,tClick=tBack+.62;
 // extra swing, 0 = hanging still. Positive swings the page to the left
 const vane=S.group({});
 const t6a=at('b6','Two')-.1,t6b=at('b6','opposite')-.1;
 vane.to(t6a,{rot:46},.9,'spring').to(t6b-.02,{rot:0},.02,'lin');
 const swing=t=>{if(t<tS)return 1.2*Math.sin(t*2.3)+1.6*Math.sin(t*31)*clamp((t-tS+.45)/.4);const u=t-tS;let q=HANG*(1-Math.exp(-1.35*u)*Math.cos(TAU*u/1.05))+2.6*Math.sin(u*2.1);
  if(t>=tSec&&t<B.b2.t0+1.5)q+=17*Math.sin((t-tSec)*6.4)*Math.exp(-(t-tSec)*1.5);
  if(t>=B.b6.t0+.5&&t<t6a+.4)q+=15*Math.sin((t-B.b6.t0-.5)*4.4)*clamp((t6a+.4-t)/.5)*clamp((t-B.b6.t0-.5)/.2);
  if(t>=t6a&&t<t6b)q+=vane.get('rot',t)+3*Math.sin((t-t6a)*7);
  else if(t>=t6b&&t<B.b8.t0){const v=t-t6b;q+=(46*Math.exp(-v*3)-47*(1-Math.exp(-v*6))*Math.cos(TAU*Math.max(0,v-.32)/1.55))*Math.exp(-v*.07)*Math.exp(-1.5*Math.max(0,t-B.b7.t0+.3))}
  return q};
 const PR=S.group({});drive(P,{rot:t=>t>=tBack?PR.get('rot',t):swing(t)+PR.get('rot',t),fold:t=>t<tS?40*Math.exp(-1.35*Math.max(0,t))*Math.cos(t*5.4+.35):0});
 // first line: the left ring snaps and the page drops, sliding its last ring to the middle of the rod
 rL.hide(tS);oL.show(tS).set(-9,{rot:0}).to(tS,{rot:-64},.7,'spring').sway({rot:4,period:2.4});oL.hide(B.b8.t0);
 P.to(tS,{x:540},.8,'soft');rR.to(tS,{x:540},.8,'soft');S.sfx(tS,'snip',.9).sfx(tS+.12,'whoosh',.5);
 for(const c of[cL,cR,oR])c.t0=1e9;

 // ---------- b1: one canal is already being filled, and the page is still flapping from a knock ----------
 L.gp.set(-9,{wipe:.2}).to(-.1,{wipe:1},1.7,'sine');L.core.to(1.55,{wipe:1},.45,'out');S.sfx(.1,'slide',.5).sfx(tSec,'whoosh',.4);
 S.cam.set(-9,{s:1.05,y:-4}).to(-.3,{s:1,y:0},2,'io').to(tSec-.1,{s:1.05,y:-14},.8,'io').to(B.b2.t0-.15,{s:1,y:0},.9,'io');

 // ---------- b2: down to the roots. Ten trials pool into one review; both lesions shrink in lockstep ----------
 const crownTag=(txt,x,o={})=>S.tag(txt,{x,y:GUM-128,size:42,color:'blue',lift:14,...o}),b2=B.b2.t0;
 J.to(b2-.1,{s:1.22,y:-346},1.15,'io');P.to(b2-.1,{y:HOLE-330},1,'in');
 const tg1=crownTag('1 visit',XL+14,{y:1380}),tg2=crownTag('2+ visits',XR-26,{y:1380});J.add(tg1,tg2);
 tg1.from(b2+.55,{y:'+=120',a:0,rot:-14},.5,'back');tg2.from(b2+.7,{y:'+=120',a:0,rot:14},.5,'back');S.sfx(b2+.55,'tap',.6).sfx(b2+.7,'tap',.5);
 const sheetPaint=(w,h)=>c=>{c.fillStyle=PAL.blue2;c.fillRect(-w/2+9,-h/2+11,w-32,9);c.fillStyle='rgba(42,84,160,.34)';for(let y=-h/2+30,k=0;y<h/2-10;y+=13,k++)c.fillRect(-w/2+9,y,(w-18)*[1,.86,.96,.6,.9][k%5],5)};
 const t10=at('b2','ten')-.1,tPool=at('b2','Cochrane')-.12,BY=1238;
 for(let i=0;i<10;i++){const q=S.paper(G.rect(-36,-46,72,92),{x:540+(i%5-2)*83,y:BY-58+(i/5|0)*116,color:'cream',lift:11,thick:3,px:0,py:0,rough:.8,paint:sheetPaint(72,92),rot:[-2,1.5,-1,2,-1.5][i%5]});J.add(q);
  q.from(t10+i*.075,{s:.2,y:'+=190',rot:(i%2?1:-1)*50},.5,'back').sway({rot:1.3,y:2,period:3.4,phase:i*.13});
  q.to(tPool+i*.028,{x:540+(i%3-1)*7,y:BY+(i%4-1.5)*5,s:2.1,rot:(i-4.5)*2.4},.42,'io').exit(B.b3.t0+.05,{y:'+=500'},.4);if(i%3===0)S.sfx(t10+i*.075,'flip',.45)}
 {const bk=S.group({x:540,y:BY});bk.add(S.paper(G.rrect(-104,-130,208,260,12),{color:'blue2',to:'blue',lift:20,thick:12,paint:c=>{c.fillStyle=PAL.gold;c.fillRect(-104,-130,19,264);c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(146,700);c.fillText('10',9,30);c.font=font(54,700);c.fillStyle=PAL.yellow;c.fillText('trials',9,94)}}));J.add(bk);
  bk.from(tPool+.34,{s:1.7,a:0,rot:-9},.36,'soft').sway({rot:1,period:4}).exit(B.b3.t0+.05,{y:'+=500'},.4);S.sfx(tPool,'whoosh',.5).sfx(tPool+.52,'thud',.7)}
 R.dress.to(at('b2','necrotic'),{wipe:1},.75,'io');S.sfx(at('b2','necrotic'),'slide',.45);
 R.gp.to(at('b2','2022'),{wipe:1},1,'io');R.dress.set(at('b2','2022')+1.02,{wipe:0});R.core.to(at('b2','2022')+.9,{wipe:1},.4,'out');S.sfx(at('b2','2022'),'slide',.45);
 const tHeal=at('b2','clear')-.1;lockstep(tHeal,.36,1.5);S.sfx(tHeal,'whoosh',.5);
 for(const p of[J.pL,J.pR])p.to(tHeal,{a:1},.12,'lin').set(B.b3.t0+.6,{a:0});

 // ---------- b3: the lab bench. Each culture dish rides up on its own healing column, 4 px per percent ----------
 const lab=S.group({order:10,px:540,py:968}),b3=B.b3.t0,base=1300,DR=124,CX=[288,792],t94=at('b3','94%')-.12,t68=at('b3','68%')-.12,tNone=at('b3','none')-.1,tb=at('b3','bacteria')-.12,tSome=at('b3','some')-.1;
 lab.add(S.paper(G.rrect(40,622,1000,840,40),{color:'#1a2032',to:'#1b2947',lift:30,thick:4,rough:.4,paint:c=>{for(const[r,a]of[[430,.05],[320,.06],[210,.07]]){c.fillStyle=`rgba(143,179,230,${a})`;c.beginPath();c.arc(540,870,r,0,7);c.fill()}}}));
 lab.from(b3-.3,{y:'+=900'},.7,'soft');S.sfx(b3-.3,'whoosh',.7);
 J.to(b3+.1,{y:'+=760'},.4,'in').set(b3+.52,{a:0});
 const dish=()=>{const g=S.group({});g.add(S.paper(G.ellipse(0,0,DR,DR,96),{color:'#dbe7f6',to:'#9db8da',lift:22,thick:7}),S.paper(G.ellipse(0,0,106,106,90),{color:'#f0dba6',to:'#d9b66c',lift:0,thick:0,rim:-3,paint:c=>{c.strokeStyle='rgba(150,104,40,.28)';c.lineWidth=5;c.lineCap='round';c.beginPath();for(let i=0;i<=7;i++){const y=-62+i*18,w=Math.sqrt(Math.max(0,84*84-y*y))*.72;c.lineTo(i%2?w:-w,y)}c.stroke()}}));return g};
 // a column runs on below the bench top, so it can overshoot without showing its foot
 const column=(x,h,color,label,value)=>{const g=S.group({x,y:base}),d=dish(),w=316,b=S.paper(G.rrect(-w/2,-h,w,h+110,14),{color,to:mix(color,'night',.1),lift:18,thick:6,rough:.5,px:0,py:0,paint:c=>{c.fillStyle='rgba(255,255,255,.2)';c.fillRect(-w/2,-h,14,h+110);c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(40,600);c.fillText(label,0,-h+66);c.textAlign='left';const n=value.slice(0,-1),a=measure(n,136,700),e=measure('%',78,700);c.font=font(136,700);c.fillText(n,-(a+e+4)/2,-h+194);c.font=font(78,700);c.fillText('%',-(a+e+4)/2+a+4,-h+194)}});d.o.y=0;d.set(-9,{y:-h-DR+3});g.add(b,d);g.dish=d;g.h=h;lab.add(g);return g};
 const cA=column(CX[0],94*4,'yellow','No growth','94%'),cB=column(CX[1],68*4,'steel','Bacteria grew','68%'),dA=cA.dish,dB=cB.dish;
 for(const[g,t]of[[cA,t94],[cB,t68]]){g.set(-9,{y:base+g.h}).to(t,{y:base},.85,'back');g.dish.to(t+.1,{rot:g===cA?-9:9},.25,'out').to(t+.35,{rot:0},.9,'spring');S.sfx(t,'whoosh',.6).sfx(t+.4,'thud',.6)}
 // the dishes roll in along the bench
 dA.from(b3-.1,{x:'-=640',rot:-296},.95,'out');dB.from(b3+.02,{x:'+=640',rot:296},.95,'out');S.sfx(b3+.05,'slide',.6);
 // bacteria: rods and clusters cut from purple paper
 const bug=(x,y,r,sd,rod=true)=>{const c=['#8a68ea','#7857d6','#9c80f2'][sd%3],n=S.paper(rod?G.rrect(-r*1.55,-r*.62,r*3.1,r*1.24,r*.62):G.add(G.ellipse(0,0,r*.95)),{x,y,rot:(sd*67)%180,color:c,to:mix(c,'#2b1670',.5),lift:9,thick:3,px:0,py:0,rough:.8,paint:q=>{q.fillStyle='rgba(255,255,255,.38)';q.beginPath();if(rod)q.roundRect(-r*1.15,-r*.38,r*1.5,r*.24,r*.12);else q.ellipse(-r*.3,-r*.35,r*.3,r*.2,-.6,0,7);q.fill()}});return n.sway({rot:15,x:5,y:6,period:1.5+sd%5*.27,phase:sd*.21})};
 const col=[];{const r=rng(12);for(let k=0;k<400&&col.length<17;k++){const a=r()*TAU,d=Math.sqrt(r())*80,R=11+r()*15,x=Math.cos(a)*d,y=Math.sin(a)*d;if(d+R<98&&col.every(c=>Math.hypot(c[0]-x,c[1]-y)>c[2]+R+4))col.push([x,y,R])}}
 col.forEach(([x,y,r],i)=>{const q=S.paper(G.blob(x,y,r,r,{seed:i+2,amp:.1}),{color:'#8a68ea',to:'#4b2fa6',lift:4,thick:2,paint:c=>{c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.arc(x-r*.25,y-r*.25,r*.36,0,7);c.fill()}});dB.add(q);q.from(tSome+.12+i*.022,{s:0},.5,'back')});
 // the swarm fills the space above the dishes, is shoved aside by the clean dish, then drops into the other one
 const swarm=[[0,-10,44,1],[-112,-78,38,2],[116,-84,42,3],[-20,96,42,4],[-10,-128,34,5,0],[214,-8,34,6,0],[-128,60,36,7,0],[118,72,33,8,0],[-212,-6,32,9,0],[42,168,30,11,0]],SX=540,SY=846,by=[];
 swarm.forEach(([x,y,r,sd,rod],i)=>{const q=bug(SX+x,SY+y,r,sd,rod!==0);lab.add(q);by.push(q);q.sw.x=9;q.sw.y=10;q.from(tb+i*.05,{s:0,y:'+=120'},.55,'back');
  q.to(t94-.12+i*.012,{x:796+x*.72,y:812+y*.7,s:.8},.62,'back');});
 for(const[i,dx,dy]of[[8,-190,20],[6,-165,36],[1,-175,-10]]){const q=by[i],o=q.get('x',tNone-1),p=q.get('y',tNone-1);q.to(tNone-.42,{x:o+dx,y:p+dy},.44,'in').to(tNone+.02,{x:o,y:p},.75,'spring')}
 by.forEach((q,i)=>{q.to(tSome-.3+i*.014,{x:CX[1]+col[i][0],y:base-68*4-DR+col[i][1],s:.45},.4,'in');q.exit(tSome+.12+i*.01,{a:0,s:.2},.16)});
 lab.to(tb,{s:1.035},t94-tb-.1,'sine').to(t94-.1,{s:1},.6,'io');
 S.sfx(tb,'pop',.7).sfx(tSome+.05,'pop',.7).sfx(tNone,'thud',.5);
 // a paper point carries each sample to its dish
 const pointShape=(l,w0,w1)=>[[[-w0/2,-l],[w0/2,-l],[w1/2,-6],[0,0],[-w1/2,-6]]];
 [dA,dB].forEach((d,i)=>{const q=S.paper(pointShape(230,20,7),{x:-48,y:62,rot:i?28:36,color:'white',to:'#e5dcc4',lift:14,thick:3,px:0,py:0});d.add(q);const t=at('b3','1997')-.12+i*.16;q.from(t,{y:'-=520',rot:i?-8:4},.5,'soft').to(t+.5,{x:'+=40',y:'-=22'},.2,'sine').to(t+.7,{x:'-=52',y:'-=16'},.22,'sine').to(t+.92,{x:'+=54',y:'-=18'},.22,'sine').exit(t94-.2+i*.05,{y:'-=520',a:0},.35);S.sfx(t+.3,'tap',.5)});
 dB.to(tSome+.05,{s:1.12},.16,'out').to(tSome+.21,{s:1},.6,'spring');S.sfx(tNone,'tick',.8);
 dA.add(S.paper(G.arc(0,0,109,117,200,262),{color:'white',lift:0,thick:0,rim:0,shadow:0}));dB.add(S.paper(G.arc(0,0,109,117,200,262),{color:'white',lift:0,thick:0,rim:0,shadow:0}));
 {const halo=S.paper(G.add(G.ellipse(0,0,143,143,100),G.ellipse(0,0,127,127,100)),{color:'yellow',lift:6,thick:3});dA.add(halo);halo.from(tNone,{s:.7,a:0},.5,'spring')}
 // the bench itself hides the feet of the columns
 lab.add(S.paper(G.rect(-80,base,1240,170),{color:'#3a5586',to:'#223358',lift:26,thick:0,rough:.9,paint:c=>{c.fillStyle='rgba(207,223,245,.55)';c.fillRect(-80,base,1240,7);c.fillStyle='rgba(6,10,28,.22)';c.fillRect(-80,base+7,1240,10)}}));

 // ---------- b4: turn the study over. All 55 teeth sit on one VISIT 1 page; the second page was never there ----------
 const b4=B.b4.t0,V=S.group({order:12,px:350,py:966});
 lab.to(b4-.16,{flip:89,s:.9},.36,'in').set(b4+.21,{a:0});S.sfx(b4-.1,'flip',.8).sfx(b4+.2,'whoosh',.5);
 // the same gold rod runs through the study: the first page hangs on it, the next two hooks stay empty
 const RG=S.group({order:11});{RG.add(S.paper(G.rrect(-60,624,1200,18,9),{color:'gold',to:'gold2',lift:14,thick:5,px:540,py:633}));for(const[x,k]of[[772,0],[918,.35]]){const h=S.paper(G.arc(0,25,20,32,-28,250),{x,y:633,rot:-52,color:'gold',to:'gold2',lift:9,thick:4,px:0,py:0});RG.add(h);h.from(at('b4','never')-.1+k*.3,{y:'-=70',a:0},.4,'back').to(at('b4','second')-.05,{rot:-20},.2,'out').to(at('b4','second')+.15,{rot:-52},.9,'spring').sway({rot:7,period:2.1,phase:k})}}
 RG.from(b4+.12,{x:'-=1200'},.6,'soft');
 for(const[q,o]of[[2.6,20],[-1.7,11]])V.add(S.paper(G.rrect(62,640,576,684,24),{color:'#e2d4b6',to:'#b7a47f',rot:q,y:o*.3,lift:16,thick:5}));
 V.add(S.paper(G.rrect(55,626,590,696,28),{color:'gold',lift:28,thick:7,rough:.8,paint:c=>{c.fillStyle='#f8f1df';c.beginPath();c.roundRect(67,638,566,672,20);c.fill();c.fillStyle=PAL.blue;c.beginPath();c.roundRect(67,638,566,146,[20,20,0,0]);c.fill();c.fillStyle='rgba(10,19,48,.2)';c.fillRect(67,784,566,7);c.fillStyle='#0c1630';for(const x of[186,514]){c.beginPath();c.arc(x,660,13,0,7);c.fill()}
  c.fillStyle=PAL.enamel;c.textAlign='left';c.textBaseline='alphabetic';c.font=font(78,700);c.fillText('VISIT 1',96,750);c.textAlign='right';c.fillStyle=PAL.yellow;c.font=font(50,700);c.fillText('55 teeth',606,747)}}));
 for(const x of[186,514])V.add(S.paper(G.add(G.ellipse(x,643,31),G.ellipse(x,643,20)),{color:'gold',to:'gold2',lift:8,thick:3}));
 V.set(-9,{flip:-89,x:190}).show(b4+.2).to(b4+.2,{flip:0},.5,'soft').sway({rot:.7,period:4.6}).to(at('b4','one')-.05,{s:1.035},.16,'out').to(at('b4','one')+.11,{s:1},.6,'spring');S.sfx(at('b4','one')-.05,'thud',.5);
 const tF=at('b4','study')-.05,tV=at('b4','visit')-.1,MO=G.tf(G.svg(OUT),{s:.142}),mini=c=>{c.fillStyle='rgba(20,33,63,.55)';c.beginPath();c.moveTo(-4,-34);c.lineTo(4,-34);c.lineTo(4,-3);c.lineTo(-4,-3);c.fill();c.fillStyle='#ffab63';c.beginPath();c.moveTo(-4.6,-4);c.lineTo(4.6,-4);c.lineTo(1.4,41);c.lineTo(-1.4,41);c.fill()};
 for(let i=0;i<55;i++){const cx=350+(i%11-5)*49,cy=846+(i/11|0)*98,q=S.paper(MO,{x:cx,y:cy,color:'blue2',to:'blue',lift:5,thick:2,rough:.35,px:0,py:0,res:1.4,paint:mini});V.add(q);const t=lerp(tF,tV,i/54);q.from(t,{y:'-=120',s:1.5,a:0},.34,'soft');if(i%6===0)S.sfx(t+.1,'tick',.45)}
 // the page that was never tested: only an outline
 const DO=S.group({order:11,px:845,py:896,s:1.1,y:18}),t2=at('b4','never')-.1,tz0=at('b4','second')-.08;DO.add(S.dyn((c,t)=>{const p=E.io(clamp((t-t2-.12)/.7)),w=300,h=322,r=22,x=695,y=735;if(p<=0)return;const per=2*(w+h);c.lineCap='round';c.setLineDash([26,20]);c.beginPath();c.roundRect(x,y,w,h,r);c.save();c.beginPath();const a=p*360*Math.PI/180;c.moveTo(845,896);c.arc(845,896,420,-Math.PI/2,-Math.PI/2+a);c.closePath();c.clip();c.strokeStyle='rgba(6,8,20,.45)';c.lineWidth=8;c.beginPath();c.roundRect(x+3,y+5,w,h,r);c.stroke();c.strokeStyle=PAL.yellow;c.lineWidth=7;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke();c.beginPath();c.moveTo(x+18,y+92);c.lineTo(x+w-18,y+92);c.lineWidth=4;c.stroke();c.restore();
  c.setLineDash([]);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(6,8,20,.45)';const T=(s,z,Y,col)=>{c.font=font(z,700);c.fillStyle='rgba(6,8,20,.45)';c.fillText(s,847,Y+3);c.fillStyle=col;c.fillText(s,845,Y)};const ga=c.globalAlpha;c.globalAlpha=ga*clamp((p-.6)/.3);T('VISIT 2',50,798,PAL.enamel)}));{const z0=S.text('0',{x:845,y:914,size:168,color:'yellow',lift:12}),z1=S.text('teeth',{x:845,y:1006,size:46,color:'enamel',lift:5});DO.add(z0,z1);z0.from(tz0,{s:2,a:0},.35,'soft');z1.from(tz0+.1,{a:0,y:'+=20'},.3,'out')}
 V.to(t2-.15,{x:0},.6,'back');S.sfx(t2-.1,'slide',.6);DO.to(tz0+.12,{rot:4,s:1.16},.16,'out').to(tz0+.28,{rot:0,s:1.1},.8,'spring').sway({rot:.9,period:3.2});S.sfx(tz0+.1,'thud',.6);

 // ---------- b5: the VISIT 2 page flies in, grows, and opens like a door into the canal ----------
 const b5=B.b5.t0,KK=1118/270,PW=558,big=S.paper(G.rrect(-PW,-600,PW*2,1200,60),{order:24,lift:30,thick:7,color:'gold',res:.9,px:-PW,py:0,paint:pagePaint(KK,-PW-1,-600,'2')});
 const put=(cx,cy,s,rot=0)=>{const a=rot*Math.PI/180;return{x:cx-PW*s*Math.cos(a)+PW,y:cy-PW*s*Math.sin(a),s,rot}},s1=KP/KK,sD=330/1118,tG=Math.max(b5+.42,at('b5','2007')-.1),tO=at('b5','metaanalysis')-.12;
 big.set(-9,put(1300,560,sD*1.1,40)).show(b5-.1).to(b5-.1,put(845,914,sD,0),.48,'soft').to(tG,put(540,1216,1.02),Math.max(.25,tO-tG-.08),'io');
 S.sfx(b5-.1,'whoosh',.6).sfx(b5+.3,'tap',.6).sfx(tG,'whoosh',.8);
 V.hide(tO-.03);DO.hide(tO-.03);RG.hide(tO-.03);
 big.to(tO,{flip:86},.7,'in').set(tO+.7,{a:0});S.sfx(tO,'flip',.8);
 // the canal, giant: three nested sheets with side branches cut out of them
 const C=S.group({order:20,px:540,py:966}).show(tO-.04);
 const canalPts=[[418,300],[414,520],[398,640],[388,720],[372,772],[318,770],[258,742],[196,716],[150,724],[136,762],[168,786],[232,806],[300,846],[362,880],[392,930],[398,1000],[396,1056],[352,1092],[292,1122],[254,1166],[284,1196],[340,1176],[394,1168],[416,1210],[426,1320],[440,1500],[452,1700],[634,1700],[650,1500],[662,1340],[672,1216],[684,1150],[724,1112],[790,1104],[856,1122],[912,1150],[952,1136],[950,1094],[902,1066],[836,1048],[764,1030],[706,996],[690,930],[694,850],[704,760],[694,620],[676,500],[672,300]];
 // each wall sheet is a left and a right piece, so the canal opens at the torn top edge under the header
 const CS=G.smooth(canalPts,true),edge=(x,d)=>650-(d+30)*.45+7*Math.sin(x/38+d)+4*Math.sin(x/15),wall=(d,o,paint)=>{const q=G.offset(CS,d)[0],b=q.findIndex(v=>v[1]>1690),le=q.slice(0,b).filter(v=>v[1]>edge(v[0],d)),ri=q.slice(b).filter(v=>v[1]>edge(v[0],d)&&v[0]>500),top=(x0,x1)=>{const a=[];for(let x=x0;x<x1;x+=14)a.push([x,edge(x,d)]);a.push([x1,edge(x1,d)]);return a},xl=le[0][0],xr=ri[ri.length-1][0];
  return S.paper(G.add([[...top(-160,xl),...le,[430,1720],[-160,1720]]],[[...top(xr,1240),[1240,1720],[650,1720],...ri]]),{res:.9,rough:1.6,...o,paint})};
 C.add(S.paper(G.rect(300,664,480,1060),{color:'#3a1f16',to:'#1c0d0a',lift:0,thick:0,rim:0,shadow:0,res:.5}),S.paper(G.rect(-100,700,1280,1020),{color:'#3a1f16',to:'#1c0d0a',lift:0,thick:0,rim:0,shadow:0,res:.5}));
 C.add(wall(-30,{color:'#7c4f2b',to:'#5a3519',lift:18,thick:8}).sway({x:2,period:9}),wall(-13,{color:'#b98448',to:'#96622f',lift:16,thick:8}));
 C.add(wall(8,{color:'#ecd09a',to:'#d4a562',lift:20,thick:9},c=>{c.strokeStyle='rgba(158,108,50,.3)';c.lineWidth=3.2;for(let y=300;y<1700;y+=19)for(const d of[-1,1]){c.beginPath();c.moveTo(540+d*110,y+34);c.bezierCurveTo(540+d*250,y+26,540+d*380,y-20,540+d*720,y-62);c.stroke()}}));
 // microbes: [x,y,r,rod,stays]
 const bugs=[[430,664,25,1,0],[660,650,24,1,0],[442,740,20,0,0],[664,740,26,1,0],[452,900,26,1,0],[640,838,20,0,0],[646,900,25,1,0],[446,980,20,0,1],[648,980,22,1,0],[466,1060,24,1,0],[620,1072,21,0,0],[472,1160,24,1,0],[624,1172,25,1,0],[470,1262,24,1,1],[616,1262,21,0,0],
  [196,752,23,1,1],[256,778,20,0,1],[318,806,24,1,1],[372,826,20,0,1],[168,752,15,0,1],[742,1068,24,1,1],[800,1076,20,0,1],[862,1092,24,1,1],[916,1112,19,0,1],[694,1050,19,0,1],[304,1150,21,1,1],[356,1132,19,0,1],[410,1112,20,1,1]];
 const tCa=at('b5','calcium')-.12,tHy=at('b5','hydroxide')-.1,tRel=at('b5','reliably')-.1,tCl=at('b5','clear')-.1;
 bugs.forEach(([x,y,r,rod,stay],i)=>{const q=bug(x,y,r,i+1,!!rod);C.add(q);q.sway({rot:stay?24:16,x:stay?8:5,y:7,period:1.1+(i%5)*.22,phase:i*.21});if(!stay)q.to(tRel-.35+(i%7)*.09,{x:lerp(x,548,.62),s:.2,rot:'+=110'},.5,'in').to(tRel+.1+(i%7)*.09,{a:0},.08,'lin');else q.to(tCl+(i%5)*.05,{s:1.28},.25,'out').to(tCl+.3+(i%5)*.05,{s:1.1},.6,'spring')});
 S.sfx(tRel,'pop',.5).sfx(tCl+.05,'pop',.6);
 // calcium hydroxide: a chalk ribbon laid down in loose loops
 {const pts=[];for(let i=0;i<=26;i++){const u=i/26;pts.push([548+44*Math.sin(u*TAU*2.8+.3)*(1-.2*u),632+u*640])}const rib=S.paper(G.strip(pts,u=>lerp(74,58,u)*Math.min(1,Math.sqrt(u/.03),Math.sqrt((1-u)/.05))),{color:'#fffef9',to:'#dbe4ee',lift:14,thick:7,rough:2.4,along:pts,alongW:190,cap:'round',paint:c=>{c.strokeStyle='rgba(120,140,170,.28)';c.lineWidth=4;for(const o of[-16,10]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x+o,y):c.moveTo(x+o,y));c.stroke()}}});C.add(rib);rib.set(-9,{reveal:0}).to(tCa,{reveal:1},Math.max(.8,at('b5','visits')-tCa),'sine');S.sfx(tCa,'slide',.8);
  const lab2=S.tag('Ca(OH)\u2082',{x:850,y:886,size:54,color:'white',ink:'navy',lift:14});C.add(lab2);lab2.from(tHy,{s:.5,a:0},.45,'back');C.add(S.dyn((c,t)=>{const p=E.out(clamp((t-tHy-.4)/.35));if(p<=0)return;c.strokeStyle='#fffdf6';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(724,892);c.lineTo(lerp(724,606,p),lerp(892,900,p));c.stroke()}));S.sfx(tHy,'tap',.5)}
 // the survivors, ringed
 for(const[x,y,r,d]of[[268,788,23,0],[806,1080,14,.14]]){const q=S.paper(G.add(G.ellipse(0,0,176,78,90),G.ellipse(0,0,162,64,90)),{x,y,rot:r,color:'yellow',to:'gold2',lift:20,thick:4,px:0,py:0});C.add(q);q.from(tCl+.02+d,{s:1.9,a:0,rot:r-26},.45,'back').sway({rot:1.6,period:2.2,phase:d});S.sfx(tCl+.1+d,'tap',.6)}
 C.to(tO,{s:1.05,y:6},tCl-tO-.1,'sine').to(tCl-.05,{s:1.13,y:14},1.1,'io');

 // ---------- b6: the door shuts, shrinks back onto its one ring, and swings between two reviews ----------
 const b6=B.b6.t0,sh=b6-.42;
 big.set(sh,{a:1}).to(sh,{flip:0},.36,'out');S.sfx(sh,'flip',.7);C.hide(sh+.37);
 J.set(sh+.3,{a:1,y:0,s:1});P.set(b3+.6,{y:HOLE});tg1.set(b3+.6,{x:XL,y:GUM-128});tg2.set(b3+.6,{x:XR,y:GUM-128});
 const tR=b6+.02,rest=put(540,HOLE+146*KP,s1,HANG);big.to(tR,rest,.62,'io');big.hide(tR+.62);S.sfx(tR,'whoosh',.6);
 P.set(sh,{a:0}).set(tR+.6,{a:1});S.sfx(tR+.6,'tap',.6);
 const flame=(x,y,sd)=>{const g=S.group({x,y,s:.98}),lay=[['red','#b8322f',1,1,0],['orange','#e0702c',.7,.74,2],['yellow','#f0a63a',.4,.46,3]];lay.forEach(([a,b,sx,sy,o],i)=>{const q=S.paper(G.tf(G.svg(D.flame),{y:-180*sy-o*3,sx:sx*(sd%2?1:-1),sy}),{color:a,to:b,lift:i?4:16,thick:i?2:4,px:0,py:0});drive(q,{sx:t=>1+.05*Math.sin(t*(7+i*2)+sd+i),sy:t=>1+.06*Math.sin(t*(9+i*1.7)+sd*2+i*1.3),rot:t=>(2.5+i*1.6)*Math.sin(t*(5+i*1.3)+sd+i)});g.add(q)});return g};
 const fL=flame(XL-4,1312,1),fR=flame(XR+4,1312,2);J.add(fL,fR);
 // a signpost in the bone: two reviews, two directions
 const post=S.group({x:540,y:1330}),board=(txt,s)=>{const w=164,h=48,g=S.group({x:0});g.add(S.paper([[[-s*w,-h],[s*(w-52),-h],[s*(w+10),0],[s*(w-52),h],[-s*w,h],[-s*(w-20),0]]],{color:'cream',to:'tan',lift:18,thick:6,rough:.9,px:0,py:0,paint:c=>{c.fillStyle=PAL.navy;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(72,700);c.fillText(txt,-s*4,26)}}),S.paper(G.ellipse(0,-h+13,7),{color:'gold2',lift:2,thick:1}));return g};
 const pole=S.paper(G.rrect(-11,-290,22,420,8),{color:'#a8753a',to:'#6d451d',lift:12,thick:5}),y1=board('2017',-1),y2=board('2026',1);post.add(pole,y1,y2);J.add(post);under(post);
 y1.set(-9,{x:-8,y:-216});y2.set(-9,{x:8,y:-98});
 post.from(b6+.42,{y:'+=330'},.55,'back');S.sfx(b6+.42,'thud',.5);
 [[fL,y1,t6a,-1],[fR,y2,t6b,1]].forEach(([f,y,t,s])=>{f.from(t,{s:0},.6,'back');y.from(t,{flip:-s*89,s:.7},.6,'back');post.to(t+.05,{rot:s*4},.14,'out').to(t+.19,{rot:0},.8,'spring');S.sfx(t,'whoosh',.7).sfx(t+.1,'flip',.7)});
 S.sfx(t6b+.1,'whoosh',.7);
 // weak evidence: the flames gutter and both boards slip on their nail
 const tW=at('b6','weak')-.1;for(const f of[fL,fR])f.to(tW,{a:.5,sx:.6,s:.7},.7,'io');y1.to(tW,{rot:-17},.8,'bounce');y2.to(tW+.12,{rot:15,y:'+=8'},.8,'bounce');S.sfx(tW,'drop',.5).sfx(tW+.3,'tap',.6);
 // lesions flush as the word flare-up lands
 for(const l of[J.lesL,J.lesR])l.to(b6+.5,{s:.5},.25,'out').to(b6+.75,{s:.36},.5,'sine');

 // ---------- b7: quiet lesion first, then the guideline opens as a pop-up book ----------
 const b7=B.b7.t0,t23=at('b7','2023')-.2,tEu=at('b7','European')+.12,tRec=at('b7','guideline')+.12,tOne=at('b7','one')-.12,tPr=at('b7','properly')-.1,tTr=at('b7','treatment')-.05;
 for(const f of[fL,fR])f.exit(b7-.1,{fold:86,a:.1},.4);post.exit(b7-.12,{y:'+=380'},.42);
 {const tA=at('b7','asymptomatic')-.1,c=S.callout('No symptoms',{x:530,y:1150,tx:XL,ty:GUM+330,r:50,t0:tA,t1:t23-.05,size:48});c.o.order=30;S.cam.to(b7-.1,{s:1.08,x:-6,y:-8},.9,'io').to(t23-.1,{s:1,x:0,y:0},.7,'io')}
 J.to(t23-.02,{y:820},.6,'in').set(t23+.6,{a:0});
 const card=S.group({order:26,px:540,py:980}),BT=634,BB=1322; // book top and bottom at the outer edges; the fold is at x 540
 // half of the open book, d -1 left, 1 right: board, page block, top page
 const half=(d,o,c0,c1,paint)=>{const e=o*.6;return S.paper([[[540,BT+20-e],[540+d*(150),BT+6-e],[540+d*(476+o),BT-o],[540+d*(476+o),BB+o],[540+d*150,BB-6+e],[540,BB-20+e]]],{color:c0,to:c1,lift:o>0?30:3,thick:o>0?9:3,rim:.8,rough:.6,px:540,py:980,paint:c=>{if(paint)paint(c);const g=c.createLinearGradient(540,0,540+d*150,0);g.addColorStop(0,'rgba(30,24,30,.42)');g.addColorStop(.35,'rgba(30,24,30,.14)');g.addColorStop(1,'rgba(30,24,30,0)');c.fillStyle=g;c.fillRect(0,BT-60,1080,BB-BT+120)}})};
 const bars=(c,x,y,w,n,sp=30)=>{c.fillStyle='rgba(42,84,160,.2)';for(let i=0;i<n;i++)c.fillRect(x,y+i*sp,w*[1,.9,.96,.7][i%4],10)};
 const seal=(x,y,r)=>{const g=S.group({x,y});g.add(S.paper(G.ellipse(0,0,r,r,100),{color:'blue2',to:'blue',lift:9,thick:4}));g.stars=[...Array(12)].map((_,i)=>{const a=i*30*Math.PI/180,q=S.paper(G.star(0,0,r*.052,r*.125,5),{x:Math.sin(a)*r*.82,y:-Math.cos(a)*r*.82,color:'yellow',lift:4,thick:1,rim:.5,px:0,py:0});g.add(q);return q});
  g.add(S.text('ESE',{x:0,y:-r*.13,size:r*.52,color:'enamel',lift:4}),S.text('2023',{x:0,y:r*.31,size:r*.36,color:'yellow',lift:3}));return g};
 const rightH=S.group({}),leftH=S.group({px:540,py:980}),cover=S.group({px:540,py:980}),sl=seal(214,800,138);
 rightH.add(half(1,16,'blue','navy2'),half(1,4,'#d9ccb0','#b9a886'),half(1,-4,'#f8f1df','#e9dcc0',c=>bars(c,772,690,220,0)));
 leftH.add(half(-1,16,'blue','navy2'),half(-1,4,'#d9ccb0','#b9a886'),half(-1,-4,'#f8f1df','#e9dcc0',c=>bars(c,96,980,232,9,36)),sl);
 cover.add(S.paper(G.rrect(540,BT-16,492,BB-BT+32,14),{color:'blue2',to:'navy2',lift:30,thick:12,paint:c=>{c.strokeStyle=PAL.gold;c.lineWidth=7;c.strokeRect(574,BT+14,428,BB-BT-28);c.fillStyle='rgba(8,14,40,.35)';c.fillRect(540,BT-20,20,BB-BT+40);c.fillStyle=PAL.enamel;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(70,700);c.fillText('Guideline',788,1206)}}));
 {const s2=seal(788,884,186);cover.add(s2)}
 // closed and centred first, then the cover swings over the fold
 card.from(t23-.05,{y:'+=820',rot:-7},.62,'soft').set(-9,{x:-246}).to(tEu,{x:0},.52,'io');S.sfx(t23,'slide',.7);
 cover.to(tEu,{flip:89},.26,'in').set(tEu+.26,{a:0});leftH.set(-9,{flip:-89}).show(tEu+.25).to(tEu+.25,{flip:0},.42,'back');rightH.show(tEu-.02);S.sfx(tEu,'flip',.9).sfx(tEu+.5,'thud',.5);
 sl.stars.forEach((q,i)=>q.from(tEu+.42+i*.045,{s:0,rot:-120},.4,'back'));
 // the pop-up: the tooth on its own slice of jaw
 const PB=1300,pop=S.group({px:540,py:PB}),GS=.93,GY=908,HW=196,T3=tooth(540,GY,GS),Q=T3.parts;
 {const a=540-HW,b=540+HW;pop.add(S.paper([[[a,GY+48],[a+60,GY+40],[a+120,GY+46],[540,GY+52],[b-120,GY+46],[b-60,GY+40],[b,GY+48],[b+6,PB],[a-6,PB]]],{color:'bone',to:mix('bone','marrow',.35),lift:34,thick:9,paint:c=>spots(c,a,b,GY+66,PB,140,9)}));
  const so=S.paper(G.offset(G.svg(OUT),10).map(p=>p.map(([u,v])=>[u*GS+540,Math.max(v,60)*GS+GY])),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.6}),le=lesion(539,GY+318*GS,3);le.set(-9,{s:.88});pop.add(so,le,S.paper([[[a-8,GY+4],[a+44,GY-22],[a+92,GY-26],[474,GY+4],[540,GY+14],[606,GY+4],[b-92,GY-26],[b-44,GY-22],[b+8,GY+4],[b+8,GY+76],[b-80,GY+68],[540,GY+78],[a+80,GY+68],[a-8,GY+76]]],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:5}));T3.lesion=le}
 pop.add(T3);pop.set(-9,{fold:89}).show(tRec-.1).to(tRec-.1,{fold:0},.65,'back');S.sfx(tRec-.05,'whoosh',.6);
 Q.clean.to(at('b7','recommends'),{wipe:1},.8,'io');
 // the recommendation: a label that turns from grey to gold
 const sign=S.group({x:876,y:752});{const g0=S.tag('1 visit',{size:62,color:'steel',ink:'navy',lift:10,thick:4,r:18}),g1=S.tag('1 visit',{size:62,color:'gold',lift:20,thick:6,r:18});sign.add(g0,g1);g0.to(tOne-.1,{flip:89},.16,'in');g0.t1=tOne+.06;g1.set(-9,{flip:-89}).show(tOne+.06).to(tOne+.06,{flip:0},.5,'back');S.sfx(tOne,'flip',.8);sign.from(tEu+.45,{s:.4,a:0},.4,'back');sign.to(tOne,{s:1.1},.2,'out').to(tOne+.2,{s:1},.6,'spring')}
 // done properly: three wordless steps ticked off as the canal is cleaned, filled and sealed
 const rows=S.group({});[[tTr,0],[at('b7','done')-.05,1],[tPr,2]].forEach(([t,i])=>{const y=892+i*128,bx=S.paper(G.add(G.rrect(764,y-38,76,76,12),G.rrect(773,y-29,58,58,6)),{color:'blue2',to:'blue',lift:4,thick:2}),ln=S.paper(G.add(G.rrect(860,y-26,142,15,7),G.rrect(860,y+8,[104,124,88][i],15,7)),{color:'#b9c9e2',lift:2,thick:1}),ck=S.paper(D.check,{x:806,y:y-6,s:.4,color:'gold',to:'gold2',lift:14,thick:4,px:0,py:0});rows.add(bx,ln,ck);bx.from(tEu+.5+i*.09,{s:0},.4,'back');ln.from(tEu+.56+i*.09,{sx:0},.35,'soft');ck.from(t,{s:1.2,a:0,rot:-24},.3,'soft');S.sfx(t+.08,'tick',.8)});
 card.add(rightH,rows,sign,leftH,pop,cover);
 Q.gp.to(tTr,{wipe:1},Math.max(.6,tPr-tTr),'io');Q.core.to(tPr-.05,{wipe:1},.22,'out');S.sfx(tTr,'slide',.7);
 {const ck=S.paper(D.check,{x:546,y:GY-150*GS,s:.86,color:'gold',to:'gold2',lift:24,thick:7});pop.add(ck);const t=tPr+.16;ck.from(t,{s:2.4,a:0,rot:-24},.38,'soft');S.sfx(t+.12,'thud',.8)}

 // ---------- b8: ten trials as the planks of a bridge between the two crowns ----------
 const b8=B.b8.t0,Zs=1.5,Zy=66;
 const tc=b8-.24;pop.to(tc,{fold:89},.24,'in').hide(tc+.24);sign.to(tc,{s:0},.2,'in');rows.to(tc,{a:0},.18,'in');leftH.to(tc+.12,{flip:-89},.2,'in').hide(tc+.32);cover.set(tc+.3,{a:1}).to(tc+.3,{flip:0},.22,'out');card.to(tc+.12,{x:-246},.4,'io');card.exit(tc+.36,{y:'+=860',rot:6},.42);S.sfx(tc,'flip',.7);
 // reset the twins while they are out of sight: open canals, equal lesions
 const tz=t23+1;for(const p of[L,R]){p.gp.set(tz,{wipe:0});p.core.set(tz,{wipe:0});p.dress.set(tz,{wipe:0})}for(const l of[J.lesL,J.lesR])l.set(tz,{s:1});
 P.set(tz,{a:0});J.rod.set(tz,{a:0});rR.hide(tz);
 J.set(tc+.24,{a:1,y:860,s:Zs}).to(tc+.24,{y:Zy},.6,'soft');
 for(const g of[tg1,tg2])g.to(tz,{s:.8},0);tg1.to(tz,{x:XL+58,y:GUM-40},0);tg2.to(tz,{x:XR-64,y:GUM-40},0);
 const BR=S.group({order:6}),X0=214,X1=866,Yb=914,tP=at('b8','proven')-.1,tq=b8+.3;
 const track=S.group({});track.set(-9,{x:40}).to(tP,{x:116},.9,'spring').set(-9,{y:0}).to(tP,{y:1},.25,'out');
 const sag=(u,t)=>{const A=1.6+12*track.get('y',t)*(.45+.55*Math.exp(-Math.max(0,t-tP)*.9));return Yb+track.get('x',t)*4*u*(1-u)+A*Math.sin(TAU*u*1.5+t*3.1)*Math.sin(Math.PI*u)},rail=(u,t)=>sag(u,t)-94-12*Math.sin(Math.PI*u),tEnd=B.b9.t0-.22;
 const cut=t=>clamp((t-tEnd)/.5);
 const rope=(f,w)=>S.dyn((c,t)=>{const n=E.out(clamp((t-tq-.12)/.45));if(n<=0)return;c.globalAlpha*=1-cut(t);c.lineCap='round';for(const[o,col,lw]of[[7,'rgba(6,8,20,.4)',w+2],[0,'#8f5c22',w],[-2,'#d8a24a',w*.5]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let i=0;i<=40*n;i++){const u=i/40,x=lerp(X0-26,X1+26,u);i?c.lineTo(x,f(u,t)+o+cut(t)*500):c.moveTo(x,f(u,t)+o+cut(t)*500)}c.stroke()}});
 BR.add(rope(rail,10),rope((u,t)=>sag(u,t)-42,9),rope((u,t)=>sag(u,t)+30,9),S.dyn((c,t)=>{c.globalAlpha*=clamp((t-tq-.45)/.3)*(1-cut(t));c.strokeStyle='#b07a34';c.lineWidth=5;for(let i=0;i<=10;i++){const u=i/10,x=lerp(X0,X1,u);c.beginPath();c.moveTo(x,rail(u,t)+cut(t)*500);c.lineTo(x,sag(u,t)-42+cut(t)*500);c.stroke()}}));
 for(const u of[0,1])for(const f of[rail,(a,t)=>sag(a,t)-42,(a,t)=>sag(a,t)+30]){const pin=S.paper(G.ellipse(0,0,13,13,28),{color:'gold',to:'gold2',lift:6,thick:3,px:0,py:0});drive(pin,{x:()=>u?X1+26:X0-26,y:t=>f(u,t)});BR.add(pin);pin.from(tq+.1,{s:0},.35,'back').exit(tEnd,{s:0},.2)}
 const tH=Math.max(at('b8','trials')+.05,tq+1.05),tBi=Math.max(at('b8','bias')-.05,tH+.9),bad=[0,1,3,4,6,7,8];
 const ragged='M-30 -56 L30 -56 L30 34 L24 48 L17 38 L11 57 L3 42 L-4 60 L-12 40 L-19 54 L-25 37 L-30 46Z';
 for(let i=0;i<10;i++){const u=(i+.5)/10,ux=lerp(X0,X1,u),off=S.group({}),mk=n=>drive(n,{x:t=>ux+off.get('x',t),y:t=>sag(u,t)+off.get('y',t),rot:t=>Math.atan2(sag(u+.03,t)-sag(u-.03,t),.06*(X1-X0))*57.3+off.get('rot',t)});
  const tin=tq+.12+i*.045,a=mk(S.paper(G.rect(-30,-54,60,108),{color:'cream',lift:13,thick:4,px:0,py:0,rough:.8,paint:sheetPaint(60,108)}));BR.add(a);a.show(tin);
  off.from(tin,{y:560,x:(540-ux)*.5,rot:(i%2?1:-1)*70},.6,'soft').to(tEnd+i*.03,{y:900,rot:(i%2?1:-1)*(80+i*9),x:(i-4.5)*26},.6,'in');if(i%2===0)S.sfx(tin+.2,'tap',.45);
  const k=bad.indexOf(i);if(k<0){a.hide(tEnd+i*.03+.6);continue}
  const t=lerp(tH,tBi,k/6),m=mk(S.paper(ragged,{color:'#f0913f',to:'#b9561f',lift:13,thick:4,px:0,py:0,rough:1,paint:c=>{c.strokeStyle='rgba(80,28,8,.6)';c.lineWidth=4;c.beginPath();c.moveTo(6,-56);c.lineTo(-4,-26);c.lineTo(8,-4);c.lineTo(-3,26);c.stroke();c.fillStyle='rgba(255,236,200,.35)';c.fillRect(-22,-44,20,6);c.fillRect(-22,-32,14,6)}}));BR.add(m);
  a.to(t-.1,{flip:89},.12,'in').hide(t+.02);m.set(-9,{flip:-89}).show(t+.02).to(t+.02,{flip:0},.45,'back').sfx(t,'flip',.5);m.hide(tEnd+i*.03+.6)}
 S.sfx(tP,'drop',.8);
 // "1 visit = 2+ visits": the equals sign rolls out along the rope, then has nothing firm to stand on
 {const CR=80,tr=at('b8','so')-.22,tq2=at('b8','equal')-.02,dur=Math.max(.6,Math.min(1.1,(tP-tr)*.64)),u0=.09,u1=.5,roll=(u1-u0)*(X1-X0)/CR*57.3,tk=S.group({});tk.set(-9,{x:u0,y:-roll}).to(tr+.1,{x:u1,y:0},dur,'io').set(tEnd,{m:0}).to(tEnd,{m:760},.55,'in');
  const wob=t=>t<tP?0:20*Math.sin((t-tP)*6.2)*Math.exp(-(t-tP)*.75)+3*Math.sin((t-tP)*2.6),coin=S.group({}),face=(sym,c0,c1)=>S.paper(G.ellipse(0,0,CR,CR,72),{color:c0,to:c1,lift:20,thick:8,px:0,py:0,paint:c=>{c.strokeStyle='rgba(90,54,10,.45)';c.lineWidth=4;c.beginPath();c.arc(0,0,CR-11,0,7);c.stroke();c.fillStyle=PAL.navy;if(sym==='='){for(const y of[-28,10]){c.beginPath();c.roundRect(-36,y,72,19,5);c.fill()}}else{c.textAlign='center';c.textBaseline='alphabetic';c.font=font(118,700);c.fillText(sym,0,42)}}});
  const f0=face('=','gold','gold2'),f1=face('?','#f0913f','#c9641f');coin.add(f0,f1);drive(coin,{x:t=>lerp(X0,X1,tk.get('x',t))+wob(t)*.5,y:t=>rail(tk.get('x',t),t)-CR-5+tk.get('m',t),rot:t=>tk.get('y',t)+wob(t)});BR.add(coin);
  coin.from(tr,{s:0},.4,'back');coin.t1=tEnd+.6;f0.to(tq2,{flip:89},.14,'in').hide(tq2+.14);f1.set(-9,{flip:-89}).show(tq2+.14).to(tq2+.14,{flip:0},.55,'back');S.sfx(tr,'pop',.6).sfx(tr+.15,'slide',.6).sfx(tq2+.05,'flip',.9)}
 // the count, kept in step with the flips
 const N=S.group({order:8,x:540,y:1216});N.add(S.paper(G.rrect(-330,-92,660,184,34),{color:'#1a2032',to:'#17233c',lift:24,thick:5,rough:.5}));
 {const v=S.counter({x:-138,y:2,size:104,suffix:' of 10',color:'orange',from:0});bad.forEach((_,k)=>v.to(lerp(tH,tBi,k/6)-.02,{v:k+1},.02,'lin'));N.add(v,S.text('high risk\nof bias',{x:192,y:0,size:50,lh:1.08,color:'enamel',align:'center'}))}
 N.from(tH-.25,{y:'+=260',rot:5},.6,'soft').exit(tEnd-.05,{y:'+=300',a:0},.4);S.sfx(tH-.25,'slide',.5);

 // ---------- b9: dry finishes today, wet gets dressed and rebooked ----------
 const b9=B.b9.t0;J.to(b9-.25,{s:1,y:0},.75,'io');for(const g of[tg1,tg2])g.exit(b9-.3,{a:0},.25);
 J.rod.to(b9+.05,{a:1},.3);const r9=ring(540);J.add(r9);r9.from(b9+.1,{y:'-=200',a:0},.5,'soft');r9.hide(tFall);
 P.set(b9,{y:HOLE-420}).set(b9,{a:1}).to(b9+.26,{y:HOLE},.55,'soft');PR.to(b9+.2,{rot:16},.3,'out').to(b9+.5,{rot:0},1.2,'spring');
 const tCln=at('b9','clean')-.1,tDry=at('b9','dry')-.12,tNo=at('b9','no')-.05,tAc=at('b9','symptoms')-.05,tTo=at('b9','today')-.1,tW9=at('b9',"won't")-.12,tDr=at('b9','dress')-.1;
 L.clean.to(tCln,{wipe:1},.55,'io');R.clean.to(tCln+.06,{wipe:1},.55,'io');S.sfx(tCln,'slide',.6);
 R.wet.to(at('b9','reasonable')+.1,{wipe:.8},.7,'io');
 // paper points: out of the canal, onto a card you can read
 const tile=(x,t,txt,col)=>{const g=S.group({x,y:1170});g.add(S.paper(G.rrect(-101,-137,202,274,26),{color:'#1a2032',to:'#17233c',lift:18,thick:4,rough:.5}),S.text(txt,{x:0,y:94,size:62,color:col,lift:5}));J.add(g);g.from(t,{y:'+=330',rot:x<540?-14:14},.6,'soft');return g};
 const gA=tile(430,tDry+.05,'Dry','yellow'),gB=tile(650,tW9+.02,'Wet','sky');
 const pt=(X,t,wet,tx)=>{const n=S.paper(pointShape(236,36,10),{x:X,y:GUM+270,color:'white',to:'#eadfc6',lift:12,thick:3,px:0,py:0,rough:.7,paint:c=>{if(wet){const g=c.createLinearGradient(0,-120,0,-60);g.addColorStop(0,'rgba(63,130,214,0)');g.addColorStop(1,'rgba(63,130,214,1)');c.fillStyle=g;c.fillRect(-30,-130,60,140)}c.strokeStyle='rgba(120,100,60,.35)';c.lineWidth=2;for(let y=-220;y<-150;y+=16){c.beginPath();c.moveTo(-18,y);c.lineTo(18,y);c.stroke()}}});J.add(n);n.show(t-.5).set(-9,{a:0}).to(t-.5,{a:1},.15).to(t-.12,{y:GUM-150},.42,'in').to(t+.3,{x:lerp(X,tx,.5),y:GUM+20,rot:X<540?-14:14},.26,'lin').to(t+.56,{x:tx,y:1170+51,s:.72,rot:X<540?9:-9},.42,'soft');return n};
 const p1=pt(XL,tDry+.1,false,430-13),p2=pt(XR,tW9+.12,true,650+13);S.sfx(tDry,'slide',.6).sfx(tDry+.5,'tap',.6).sfx(tW9,'slide',.6).sfx(tW9+.5,'tap',.6);
 // the drop that falls off the wet point
 {const d=S.paper(G.tf(G.svg(D.drop),{s:.085}),{x:663,y:1220,color:'#5f9be0',to:'#2f69b8',lift:5,thick:1});J.add(d);under(gA);under(gB);under(p1);under(p2);under(d);d.from(tW9+1.05,{s:0},.3,'back').to(tW9+1.45,{y:1228},.3,'in').to(tW9+1.75,{a:0,s:.3},.2)}
 // no acute symptoms: a flame starts and is pinched out
 {const f=flame(XL-4,1312,3);J.add(f);f.from(tNo,{s:0},.5,'back').exit(tAc,{sy:.04,sx:1.25,a:.2},.3);f.k.s=[{t:-1e9,d:0,a:.8,b:.8,e:E.lin},{t:tNo,d:.5,a:0,b:.8,e:E.back}];S.sfx(tNo,'whoosh',.4).sfx(tAc,'snip',.6)}
 // finish today: fill, cap, and the second visit falls away
 L.gp.to(at('b9','finishing')-.05,{wipe:1},.8,'io');L.core.to(tTo-.1,{wipe:1},.25,'out');S.sfx(at('b9','finishing'),'slide',.7);
 {const cap=S.paper(CAP,{color:'gold',to:'gold2',lift:20,thick:6,paint:c=>{c.fillStyle='rgba(255,250,226,.55)';c.beginPath();c.ellipse(-88,-168,9,52,.14,0,7);c.fill()}});TL.add(cap);cap.from(tTo+.05,{y:'-=330',rot:-16},.45,'bounce');S.sfx(tTo+.25,'thud',.8)}
 oR.show(tFall).to(tFall,{rot:-60},.6,'spring');oR.t1=tBack+.5;S.sfx(tFall,'snip',.8).sfx(tFall+.25,'whoosh',.5);
 P.to(tFall,{y:HOLE+1000},.75,'in').set(tFall+.8,{a:0});PR.to(tFall,{rot:-64},.75,'in');
 // wet: dress it, close it, rebook
 R.wet.to(tDr-.1,{wipe:0},.4,'io');R.dress.to(tDr,{wipe:1},.7,'io');R.plug.to(tDr+.6,{a:1},.15);S.sfx(tDr,'slide',.8).sfx(tDr+.65,'tap',.6);
 P.set(tBack,{x:HX,y:HOLE+560,a:1}).to(tBack,{y:HOLE},.6,'back');PR.set(tBack,{rot:46}).to(tBack,{rot:0},.6,'back').to(tClick+.02,{rot:-3},.12,'out').to(tClick+.14,{rot:0},.7,'spring');S.sfx(tBack,'whoosh',.7);
 for(const[c,d]of[[cL,0],[cR,.12]]){c.from(tClick+d-.05,{s:2,a:0},.22,'soft');S.sfx(tClick+d,'tick',1)}
 S.cam.to(tClick+.3,{s:1.02,y:4},1.6,'sine');

 S.coverAt=tS+.62;S.coverCam={s:1.1,x:0,y:60};
};
