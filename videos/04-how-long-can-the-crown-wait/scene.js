// Hero: a stack of calendar pads wedged between a root-filled molar and its gold crown. Stack height = length of the wait.
// Everything on the column (crown, pads, jaw) is drawn in tooth coordinates inside one group, so the whole thing can glide, sink and zoom together.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,rng,createCanvas,font,measure}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n);
S.world('house',{gx:820,gy:520});{const n=S.nodes.length;S.dust({n:12});S.nodes.slice(n).forEach(q=>{q.o.order=-5;q.set(-1,{a:.4})})} // specks stay behind the subject
S.headline('b1',{sub:"The studies don't agree."});

// ---------- outlines, tooth coordinates (crown top -306, gum line -50, root tips 326) ----------
const fillP=(c,d,col)=>{ // col may be a palette name, a hex or a gradient
 const s=typeof d==='string'?G.svg(d):d;c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.fillStyle=PAL[col]||col;c.fill()};
const ROOT='C140 -6 158 64 160 146 C160 220 150 286 132 324 C124 342 108 342 102 324 C92 268 82 196 58 128 C44 88 24 54 0 48 C-24 54 -42 88 -54 128 C-74 196 -78 270 -90 326 C-96 344 -112 344 -120 326 C-142 282 -160 222 -160 146 C-158 64 -140 -6 -122 -62Z';
const DROOT='C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
const WALLS='L-76 -200 L-88 -120 C-91 -92 -88 -64 -80 -44 C-60 -36 -42 -44 -20 -50 C-6 -53 8 -53 22 -50 C42 -44 62 -36 82 -44 C90 -64 93 -92 90 -120 L80 -200 ';
const CUSPL='M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-104 -309 -86 -294 -68 -281 ',CUSPR='L72 -266 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 ';
const DCL='C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-98 -245 -86 -238 -73 -229 ',DCR='L77 -211 C94 -224 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 ';
const OPEN=CUSPL+WALLS+CUSPR+ROOT,DOPEN='M-116 -58 '+DCL+WALLS+DCR+DROOT;
const TOPCORE='C-50 -268 -30 -258 -8 -266 C2 -271 8 -271 16 -267 C36 -258 54 -256 72 -266 ',COREIN='L80 -200 L90 -120 C93 -92 90 -64 82 -44 C62 -36 42 -44 22 -50 C8 -53 -6 -53 -20 -50 C-42 -44 -60 -36 -80 -44 C-88 -64 -91 -92 -88 -120 L-76 -200Z';
const CORE='M-68 -281 '+TOPCORE+COREIN,COREP='M-72 -240 L75 -240 '+COREIN;
const STUMP='M-122 -62 L-127 -78 L-108 -84 C-106 -130 -102 -190 -97 -226 C-95 -238 -86 -240 -76 -240 L78 -240 C88 -240 97 -238 99 -226 C104 -190 108 -130 110 -84 L129 -78 L124 -62 ';
const GPL='M-81 -46 C-92 -26 -96 -10 -100 6 C-110 58 -118 110 -119 164 C-118 220 -112 268 -106 300 C-104 268 -104 220 -99 166 C-95 112 -83 62 -68 14 C-62 -10 -56 -28 -50 -44 C-60 -40 -72 -40 -81 -46Z',GPR='M83 -46 C92 -26 97 -14 102 6 C114 58 124 110 125 164 C126 220 122 268 119 298 C115 268 113 220 106 166 C100 112 86 62 70 14 C64 -12 58 -28 52 -44 C62 -40 74 -40 83 -46Z';
const SHELL='M-127 -76 C-156 -116 -198 -150 -194 -217 C-191 -276 -164 -312 -122 -312 C-90 -313 -72 -288 -50 -279 C-30 -300 -12 -313 14 -311 C40 -309 52 -286 72 -275 C92 -296 112 -306 142 -300 C184 -292 198 -248 194 -207 C190 -150 152 -114 129 -76 L112 -87 C110 -130 106 -190 101 -228 C99 -243 90 -247 78 -247 L-76 -247 C-88 -247 -97 -243 -99 -228 C-104 -190 -108 -130 -110 -87Z';
const CEM=mix(mix('dentin','marrow',.42),'dentin',.15);
const STEEL='#dfe5ec';

// ---------- the column ----------
const SC=.86,H=58,Y=(n,s=SC,top=632)=>top+s*(566+H*n),CY=n=>-254-H*n; // column y that puts the crown top at `top` with n pads; crown y on n pads
const col=S.group({x:540,y:Y(0)+26,s:SC,order:0});
const mkCrown=()=>S.group({px:0,py:-70,y:-312}).sway({rot:1.1,period:3.4});
const cBack=mkCrown(),cFront=mkCrown(),crown={to(t,p,d,e){cBack.to(t,p,d,e);cFront.to(t,p,d,e);return crown},set(t,p){cBack.set(t,p);cFront.set(t,p);return crown}};
cBack.add(S.paper('M-124 -66 C-60 -52 60 -52 126 -66 L108 -236 C90 -256 -88 -256 -106 -236Z',{color:'#8a5a16',to:'#5f3a10',lift:6,thick:0,res:1.4,paint:c=>{const g=c.createLinearGradient(-110,0,110,0);g.addColorStop(0,'rgba(20,8,0,.45)');g.addColorStop(.35,'rgba(20,8,0,0)');g.addColorStop(.75,'rgba(255,214,120,.18)');g.addColorStop(1,'rgba(20,8,0,.3)');c.fillStyle=g;c.fillRect(-140,-270,280,230)}}));
const shell=S.paper(SHELL,{color:'#f7ca55',to:'#cf8a22',lift:16,thick:6,res:1.4,paint:c=>{ // polished gold: broad shine on the left wall, fissures, a warm edge round the inside
  c.save();c.lineCap='round';c.strokeStyle='rgba(120,70,10,.55)';c.lineWidth=5;c.beginPath();c.moveTo(-50,-279);c.quadraticCurveTo(-46,-268,-42,-262);c.moveTo(72,-275);c.quadraticCurveTo(70,-265,66,-259);c.stroke();
  c.filter='blur(5px)';c.strokeStyle='rgba(255,250,220,.85)';c.lineWidth=17;c.beginPath();c.moveTo(-168,-206);c.bezierCurveTo(-168,-246,-156,-276,-130,-288);c.stroke();c.strokeStyle='rgba(255,246,205,.5)';c.lineWidth=11;c.beginPath();c.moveTo(-6,-294);c.quadraticCurveTo(14,-300,32,-290);c.moveTo(118,-284);c.quadraticCurveTo(146,-288,164,-266);c.stroke();
  c.strokeStyle='rgba(112,58,4,.35)';c.lineWidth=16;c.beginPath();c.moveTo(180,-200);c.bezierCurveTo(172,-150,148,-120,128,-86);c.stroke();c.filter='none';c.restore()}});
cFront.add(shell);

const jaw=K.jaw(S,{x:0,y:0,s:1,pulp:'orange',seed:9}),tooth=jaw.parts.tooth;tooth.kids=[];
// the kit jaw stops after one neighbour each side; add the next molars so the arch still fills the frame when the column sits off centre
{const add=[];for(const X of[-796,796]){add.push(S.paper([G.offset(G.svg(D.lowerMolar),9)[0].map(([a,b])=>[a+X,Math.max(b,26)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}));const t=K.tooth(S,{x:X,y:0,s:1});jaw.add(t)}jaw.add(...add);jaw.kids=[jaw.parts.bone,...add,...jaw.kids.filter(k=>k!==jaw.parts.bone&&!add.includes(k))]}
jaw.kids=[...jaw.kids.filter(k=>k!==tooth),tooth]; // hero draws last, so the dam and falling pieces cover the neighbours
const P={};const tp=(n,d,o)=>{P[n]=S.paper(d,{res:1.4,...o});tooth.add(P[n]);return P[n]};
const cemPaint=c=>{c.fillStyle=CEM;c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()};
const wallPaint=c=>{fillP(c,'M-80 -270 L82 -266 L82 -232 C40 -244 -40 -244 -80 -234Z','#d9c9a4');const g=c.createLinearGradient(0,-240,0,-40);g.addColorStop(0,'rgba(30,12,6,.05)');g.addColorStop(1,'rgba(30,12,6,.6)');c.fillStyle=g;c.fillRect(-110,-234,220,210)};
tp('back','M-73 -258 C-40 -250 40 -248 77 -250 L96 -110 C96 -60 90 -28 84 -28 L-84 -28 C-92 -50 -96 -90 -92 -120Z',{color:'#a97b45',to:'#6b4526',lift:3,thick:0,paint:wallPaint});
tp('outer',OPEN,{color:'enamel',to:mix('enamel','dentin',.28),lift:16,thick:4,paint:cemPaint});
tp('dentin',DOPEN,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
tp('stump',STUMP+ROOT,{color:'#efd29a',to:'#d9b276',lift:14,thick:4,paint:c=>{c.fillStyle=CEM;c.fillRect(-260,-70,520,500)}});
tp('stumpD','M-116 -58 L118 -58 '+DROOT,{color:'dentin',to:mix('dentin','marrow',.3),lift:1,thick:0,rim:0,shadow:0});
tp('gpL',GPL,{color:'orange',to:'#d06f28',lift:2,thick:0,rim:1});tp('gpR',GPR,{color:'orange',to:'#d06f28',lift:2,thick:0,rim:1});
// rubber dam for the build-up: covers the neighbours and roots; a clone of the crown sits on top so the tooth stands out of the sheet
const DY=[-1200,1200],damPts=[];for(let x=DY[0];x<=DY[1];x+=40)damPts.push([x,-402+10*Math.sin(x/130)]);
tp('dam',[[...damPts,[1200,440],[-1200,440]]],{res:1,color:'#4a86c9',to:'#2c5c9c',lift:22,thick:3,rough:1,paint:c=>{c.save();c.lineCap='round';for(let i=0;i<26;i++){const a=i/26*6.283+.1,r0=205+14*Math.sin(i*2.3),r1=330+110*Math.abs(Math.sin(i*1.7)),cx=0,cy=-160;c.strokeStyle=i%2?'rgba(255,255,255,.10)':'rgba(6,18,50,.16)';c.lineWidth=i%2?7:9;c.beginPath();c.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*.8);c.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*.8);c.stroke()}const g=c.createRadialGradient(0,-150,150,0,-150,330);g.addColorStop(0,'rgba(5,14,40,.5)');g.addColorStop(1,'rgba(5,14,40,0)');c.fillStyle=g;c.fillRect(-640,-420,1280,860);c.beginPath();c.rect(-300,-20,600,460);c.clip();c.globalAlpha=.2;fillP(c,D.lowerMolar,'#ffe9c0');c.globalAlpha=.55;fillP(c,GPL,'orange');fillP(c,GPR,'orange');c.restore()}});
const NECK='L132 -26 C90 2 40 10 0 10 C-40 10 -90 2 -130 -26Z';
tp('cOuter',CUSPL+WALLS+CUSPR+NECK,{color:'enamel',to:mix('enamel','dentin',.3),lift:20,thick:4,paint:cemPaint});
tp('cDentin','M-116 -58 '+DCL+WALLS+DCR+'L122 -30 C84 -4 40 2 0 2 C-40 2 -84 -4 -120 -30Z',{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1});
tp('cBackW','M-73 -258 C-40 -250 40 -248 77 -250 L80 -200 L90 -120 C93 -92 90 -64 82 -44 C62 -36 42 -44 22 -50 C8 -53 -6 -53 -20 -50 C-42 -44 -60 -36 -80 -44 C-88 -64 -91 -92 -88 -120 L-76 -200Z',{color:'#a97b45',to:'#6b4526',lift:0,thick:0,rim:-1,shadow:0,paint:wallPaint});
tp('gp1','M-83 -58 C-74 -50 -60 -49 -51 -56 L-54 -30 C-60 -12 -82 -10 -96 -14Z',{color:'orange',to:'#d06f28',lift:1,thick:0});tp('gp2','M85 -58 C76 -50 62 -49 53 -56 L56 -30 C62 -12 84 -10 98 -14Z',{color:'orange',to:'#d06f28',lift:1,thick:0});
const wing=d=>`M${92*d} -44 L${142*d} -52 C${176*d} -58 ${204*d} -44 ${206*d} -24 C${206*d} -2 ${180*d} 8 ${148*d} 2 L${96*d} -8Z`;
tp('wingL',G.add(G.svg(wing(-1)),G.ellipse(-168,-24,13)),{color:'#f1f4f8',to:'#a5b3c4',lift:9,thick:4});tp('wingR',G.add(G.svg(wing(1)),G.ellipse(168,-24,13)),{color:'#f1f4f8',to:'#a5b3c4',lift:9,thick:4});
tp('core',CORE,{color:'#fffef8',to:'#e6ebf2',lift:3,thick:0,rim:-1,dir:'up',paint:c=>{c.strokeStyle='rgba(120,140,170,.35)';c.lineWidth=4;c.beginPath();c.moveTo(-8,-266);c.quadraticCurveTo(-2,-244,-10,-226);c.moveTo(16,-267);c.quadraticCurveTo(10,-246,-2,-240);c.stroke()}});
tp('core3',CORE,{color:'#fffef8',to:'#e6ebf2',lift:3,thick:0,rim:-1,dir:'up'});
tp('coreP',COREP,{color:'#fffef8',to:'#e6ebf2',lift:2,thick:0,rim:-1});
tp('temp','M-70 -272 C-40 -260 -20 -266 2 -262 C30 -264 50 -254 73 -260 L80 -196 C50 -188 -40 -186 -76 -196Z',{color:'#cfd8e2',to:'#aab8c8',lift:5,thick:2});
tp('snL',CUSPL+'L-72 -240 L-76 -240 C-86 -240 -95 -238 -97 -226 C-102 -190 -106 -130 -108 -84 L-127 -78Z',{color:'enamel',lift:10,thick:4,paint:c=>fillP(c,DOPEN,'dentin')});
tp('snR','M124 -62 C148 -108 182 -150 188 -206 C192 -246 178 -284 142 -292 C116 -298 94 -286 72 -266 L75 -240 L78 -240 C88 -240 97 -238 99 -226 C104 -190 108 -130 110 -84 L129 -78Z',{color:'enamel',lift:10,thick:4,paint:c=>fillP(c,DOPEN,'dentin')});
tp('snT','M-68 -281 '+TOPCORE+'L75 -240 L-72 -240Z',{color:'#fffef8',lift:8,thick:3});
const later=['core3','stump','stumpD','dam','cOuter','cDentin','cBackW','gp1','gp2','wingL','wingR','core','coreP','snL','snR','snT'];for(const k of later)P[k].t0=1e9;

// calendar pads: front edge with paper leaves, a printed strip, and a calendar page on top. Origin: bottom centre of the front edge
const PW=404;
const strip=(txt,color,ink,o={})=>S.paper(G.rrect(-PW/2+12,-H+13,PW-24,H-18,6),{color,to:mix(color,'night',.14),lift:3,thick:1,rough:.5,res:1.5,px:0,py:-H/2,...o,paint:c=>{if(!txt)return;c.fillStyle=PAL[ink]||ink;c.font=font(39,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(txt,0,-H+13+(H-18)/2+14)}});
const topFace=()=>S.paper(`M${-PW/2} 0 L${-PW/2+34} -40 L${PW/2-34} -40 L${PW/2} 0Z`,{y:-H,color:'#fbf6e8',to:'#e3dac2',lift:6,thick:0,res:1.5,px:0,py:0,paint:c=>{const X=(u,v)=>u*(PW/2-34*v);c.fillStyle=PAL.blue;c.beginPath();c.moveTo(X(-1,.74),-29.6);c.lineTo(X(-1,1),-40);c.lineTo(X(1,1),-40);c.lineTo(X(1,.74),-29.6);c.fill();c.fillStyle='rgba(42,84,160,.55)';for(let r=0;r<4;r++)for(let k=0;k<7;k++){const v=.08+r*.165,u=-.8+k*.266;c.beginPath();c.ellipse(X(u,v),-40*v-2,9,2.2,0,0,7);c.fill()}}});
const block=()=>S.paper(G.rrect(-PW/2,-H,PW,H,5),{color:'#f8f2e2',to:'#ddd0b0',lift:14,thick:4,rough:.8,res:1.5,px:0,py:0,paint:c=>{c.strokeStyle='rgba(120,98,58,.32)';c.lineWidth=1.6;for(let y=-H+6;y<-3;y+=5.5){c.beginPath();c.moveTo(-PW/2,y+Math.sin(y)*1);c.lineTo(PW/2,y+Math.cos(y)*1.2);c.stroke()}}});
const LEAN=[[-5,-.5],[10,.9],[-6,-1],[14,1.3]];
const pads=LEAN.map(([dx,r],i)=>{const g=S.group({x:dx,y:-298-i*H,rot:r,px:0,py:-H/2});g.home=dx;g.rotH=r;g.add(topFace(),block());g.lab=strip('Month '+(i+1),'blue','enamel');g.lit=strip('Month '+(i+1),'yellow','night');g.add(g.lab,g.lit);g.lit.t0=1e9;return g});
const OFF=1250;
// why crowns are late, as pads of their own
const reasons=[['Cost',-6,-.6],['Doubtful tooth',8,.9]].map(([l,dx,r],i)=>{const g=S.group({x:dx,y:-298-i*H,rot:r,px:0,py:-H/2});g.home=dx;g.rotH=r;g.add(topFace(),block(),strip(l,'#b04a2a','enamel'));return g});
// the cutoff each study drew, as a red cord across the stack
const cut=S.group({y:-298-4*H-2,px:0,py:0});cut.add(S.paper(G.rrect(-248,-6,496,12,6),{color:'red',to:'#c23a40',lift:8,thick:2,rough:.4,res:1.5}),S.paper('M-276 -22 L-238 0 L-276 22Z',{color:'red',lift:8,thick:3}),S.paper('M276 -22 L238 0 L276 22Z',{color:'red',lift:8,thick:3}));cut.t0=1e9;
col.add(cBack,jaw,...reasons,...pads,cFront,cut);

// ---------- b1: the crown comes down, and months get in the way ----------
crown.to(0,{y:-264},.55,'out');col.set(-1,{y:Y(0)+44}).to(0,{y:Y(0)},.6,'out');
const hit=['long','crown','wait','root'].map(w=>at('b1',w));
pads.forEach((p,i)=>{const d=i%2?1:-1,t=hit[i]-.1;p.from(t,{x:d*OFF,rot:d*7},.3,'out');S.sfx(t+.16,'thud',.5+.08*i);
  crown.to(t+.1,{y:CY(i+1),rot:[-2,2.5,-3.5,5.5][i],x:[-4,6,-2,14][i]},.42,'back');col.to(t+.12,{y:Y(i+1)},.5,'back');col.to(t+.14,{rot:d*-.5},.09,'out').to(t+.23,{rot:0},.3,'spring')});
S.cam.to(0,{s:1.02,y:-4},.01).to(B.b1.t0+.6,{s:1.05,y:-14},B.b1.t1-B.b1.t0-.8,'sine').to(B.b2.t0-.3,{s:1,y:0},.8,'io');
S.coverAt=B.b1.t1+.05;S.coverCam={s:1.1,x:0,y:86};

// ---------- small root-filled molar, used on the bars and on the road ----------
const mini=(s,o={})=>{const g=S.group({px:0,py:0,...o});g.add(S.paper(G.tf(G.svg(D.lowerMolar),{s}),{color:'enamel',to:'#e2d3b0',lift:9,thick:3,res:2,rough:.8,px:0,py:0,paint:c=>{c.scale(s,s);cemPaint(c);fillP(c,D.lowerMolarDentin,'dentin');fillP(c,CORE,'#fffdf4');fillP(c,GPL,'#e98a3f');fillP(c,GPR,'#e98a3f')}}));
  g.cap=S.paper(G.tf(G.svg(D.lowerMolarCrown),{s:s*1.02}),{color:'#f7ca55',to:'#cf8a22',lift:4,thick:3,res:2,px:0,py:0});g.cap.t0=1e9;g.add(g.cap);return g};

// ---------- data cards. Reference block is 140 px on both, the other is 140 x the hazard ratio ----------
const REF=140,CX=786,CYc=966,CW=512,CH=700,BASE=CH/2-24;
const bar=(x,h,color,l1,l2)=>S.paper(G.rrect(-92,-h,184,h,12),{x,y:BASE,color,to:mix(color,'night',.1),lift:14,thick:4,rough:.5,dir:'up',px:0,py:0,res:1.4,paint:c=>{c.fillStyle=PAL.night;c.textAlign='center';c.textBaseline='alphabetic';c.font=font(36,700);c.fillText(l1,0,-62);c.fillText(l2,0,-22)}});
const card=()=>{const g=S.group({x:CX,y:CYc,px:0,py:0,order:12});g.add(S.paper(G.rrect(-CW/2,-CH/2,CW,CH,34),{color:'#1a2032',to:'#17233c',lift:24,thick:3,rough:.4,px:0,py:0}),S.paper(G.rect(-CW/2+24,BASE,CW-48,5),{color:'steel',lift:0,thick:0,rough:.3,shadow:0}));return g};
const LX=-CW/2+34;
// clinic
const c1=card(),b1a=bar(-150,REF,'steel','Within','4 months'),b1b=bar(150,REF*3.38,'yellow','After','4 months');
const t1T=S.text('Extraction\nrate',{size:46,weight:600,align:'left',x:LX,y:-270,color:'enamel',lift:4,lh:1.12}),n1=S.text('3.38×',{size:102,align:'left',x:LX-2,y:-140,color:'yellow',lift:8});
const m1=mini(.2,{x:-150,y:BASE-REF-64,rot:-8}),m2=mini(.2,{x:150,y:BASE-REF*3.38-64,rot:9});
c1.add(b1a,b1b,m1,m2,t1T,n1);
const T2=B.b2.t0;
col.to(T2-.2,{x:268},.75,'io');crown.to(T2-.2,{rot:2.5,x:6},.6,'io');
c1.from(at('b2','one')-.1,{flip:88,x:'+=200'},.6,'soft');S.sfx(at('b2','one')-.05,'whoosh',.5);
t1T.from(at('b2','graduate'),{a:0,x:'-=30'},.35,'out');
b1a.from(at('b2','clinic')-.05,{wipe:0},.5,'out').sfx(at('b2','clinic'),'slide',.5);m1.from(at('b2','posterior')-.05,{y:'-=70',a:0},.45,'bounce');
const fo=at('b2','four'),mo=at('b2','months');pads.forEach((p,i)=>{p.lit.from(fo-.12+i*.13,{wipe:0},.2,'out');p.lit.o.dir='right';p.to(fo-.12+i*.13,{x:p.home+(i%2?-8:8)},.12,'out').to(fo+i*.13,{x:p.home},.35,'spring')});S.sfx(fo-.1,'tick',.5);S.sfx(fo+.15,'tick',.5);
{const a=at('b2','extracted')-.1,b=at('b2','three')-.35,w1=.36,k=REF*3.38;b1b.from(a,{wipe:0},.01).set(a,{wipe:0}).to(a,{wipe:w1},.6,'io').to(b,{wipe:1},.6,'out');
 m2.from(a,{a:0},.2).set(a,{y:BASE-64}).to(a,{y:BASE-64-k*w1},.6,'io').to(b,{y:BASE-64-k},.6,'out').to(b+.6,{rot:15},.12,'out').to(b+.72,{rot:9},.5,'spring');S.sfx(a,'slide',.5);S.sfx(b,'slide',.8);
 n1.from(at('b2','three')-.05,{s:.4,a:0},.45,'back');S.sfx(at('b2','three'),'pop',.7);
 // the yellow block shoves: the column flinches
 col.to(b+.35,{rot:-.8},.12,'out').to(b+.47,{rot:0},.6,'spring')}

// insurance claims
const c2=card(),b2a=bar(-150,REF,'steel','Within','60 days'),b2b=bar(150,REF*1.14,'yellow','After','60 days');
const field=[];for(let r=0;r<8;r++)for(let k=0;k<20;k++)field.push(...G.tf(G.svg(D.mini),{x:LX+13+k*22.2,y:-196+r*25,s:.185}));
const big=S.text('160,040 teeth',{size:62,align:'left',x:LX,y:-288,color:'enamel',lift:6}),fld=S.paper(field,{color:'#8fb3e6',to:'#5e8ed2',lift:3,thick:1,rough:0,res:2,dir:'down'}),
 t2T=S.text('Any failure',{size:46,weight:600,align:'left',x:LX,y:48,color:'enamel',lift:4}),n2=S.text('1.14×',{size:102,align:'left',x:LX-2,y:128,color:'yellow',lift:8});
c2.add(fld,big,b2a,b2b,t2T,n2);
{const t=B.b3.t0-.22;c1.to(t,{flip:-90},.24,'in');c2.from(t+.24,{flip:90},.34,'out');S.sfx(t+.1,'flip',.8);
 big.from(at('b3','larger')-.1,{a:0,y:'+=26'},.4,'back');fld.from(at('b3','larger'),{wipe:0},.9,'lin');S.sfx(at('b3','larger'),'slide',.4);
 const e=at('b3','earlier')-.08;[3,2].forEach((i,k)=>{pads[i].to(e+k*.07,{x:-OFF,rot:-10},.32,'in')});S.sfx(e,'whoosh',.8);
 crown.to(e+.22,{y:CY(2),rot:-3,x:-4},.5,'bounce');S.sfx(e+.42,'thud',.8);col.to(e+.24,{y:Y(2)},.7,'io');
 // this study's clock starts at the core, not at the root canal
 const co=at('b3','insurance')-.1;P.temp.set(co,{a:0});P.core3.show(co).set(co,{wipe:.12}).to(co,{wipe:1},.5,'io');S.sfx(co,'slide',.45);P.core3.t1=B.b4.t0+.3;P.temp.set(B.b4.t0+.3,{a:1});
 const d0=S.tag('Core: day 0',{x:0,y:-66,size:41,color:'cream',ink:'night'});col.add(d0);d0.from(at('b3','study')-.08,{s:.5,a:0},.35,'back');d0.t1=B.b4.t0+.3;
 const dr=at('b3','drew')-.1;cut.from(dr,{sx:0,a:0},.45,'out');S.sfx(dr,'slide',.5);cut.to(e+.16,{y:-298-2*H-2},.5,'bounce').to(B.b4.t0+.3,{a:0},.01);cut.t1=B.b4.t0+.3;
 const p=at('b3','past');b2a.from(p-.05,{wipe:0},.45,'out').sfx(p,'slide',.5);t2T.from(at('b3','failure')-.1,{a:0,x:'-=30'},.35,'out');
 const f=at('b3','14')-.1;b2b.from(at('b3','only')-.1,{wipe:0},.7,'out').sfx(at('b3','only'),'slide',.5);n2.from(f,{s:.4,a:0},.45,'back');S.sfx(f+.05,'pop',.7);
 crown.to(f,{rot:1.5},.8,'sine')}

// ---------- b4: the wait as a road. Teeth fall through the gaps before they ever reach the crown ----------
const road=S.group({order:14}),RY=868,t4=B.b4.t0;
{const pit=S.paper(G.rect(-120,918,1320,560),{color:'#0d1322',to:'#131d33',lift:0,thick:0,rough:0,shadow:0,rim:0}),
 lostS=[[98,1262,94],[410,1268,-86]].map(([x,y,r])=>{const m=mini(.215,{x,y,rot:r,shade:.4});m.kids[0].k.shade=[{t:-1e9,d:0,a:.3,b:.3,e:E.lin}];return m}),
 floor=S.paper(G.hill(1306,{amp:9,seed:3,waves:3}),{color:'#22335a',to:'#1a2946',lift:10}),
 apron=S.paper(G.hill(948,{amp:0,seed:5}),{color:'#2b4473',to:'#1d3058',lift:14,thick:2,paint:c=>{c.fillStyle='rgba(8,14,34,.16)';for(let x=-80;x<1200;x+=90)c.fillRect(x,900,40,1100)}});
 const slab=(x0,x1,txt)=>{const g=S.group({}),w=x1-x0,cx=(x0+x1)/2;g.add(S.paper(`M${x0} ${RY+26} L${x0+20} ${RY-26} L${x1-20} ${RY-26} L${x1} ${RY+26}Z`,{color:'#fbf6e8',to:'#e6dcc2',lift:8,thick:0,paint:c=>{c.fillStyle='rgba(42,84,160,.42)';for(let r=0;r<3;r++)for(let x=x0+40;x<x1-26;x+=38){c.beginPath();c.ellipse(x,RY-14+r*14,8,2.6,0,0,7);c.fill()}}}),
   S.paper(G.rect(x0,RY+26,w,58),{color:'#f8f2e2',to:'#ddd0b0',lift:18,thick:4,rough:.8,paint:c=>{c.strokeStyle='rgba(120,98,58,.32)';c.lineWidth=1.6;for(let y=RY+31;y<RY+84;y+=5.5){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y+.8);c.stroke()}}}));
   if(txt)g.add(S.paper(G.rrect(cx-w/2+14,RY+38,w-28,40,6),{color:'blue',to:mix('blue','night',.14),lift:2,thick:1,rough:.5,paint:c=>{c.fillStyle=PAL.enamel;c.font=font(34,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(txt,cx,RY+70)}}));return g};
 const sl=[slab(18,200,'Month 1'),slab(284,466,'Month 2'),slab(550,1180,'')];
 // the gate: the same crown, standing on the road
 const GX=704,GS=.8,GYy=RY+4+76*GS,gB=S.group({x:GX,y:GYy,s:GS}),gF=S.group({x:GX,y:GYy,s:GS});
 gB.add(S.paper('M-124 -66 C-60 -58 60 -58 126 -66 L108 -236 C90 -256 -88 -256 -106 -236Z',{color:'#7c5014',to:'#4c2e0e',lift:2,thick:0,res:1.4}));gF.add(S.paper(SHELL,{color:'#f7ca55',to:'#cf8a22',lift:18,thick:6,res:1.5,paint:shell.o.paint}));
 const MS=.215,FY=RY+4-332*MS,walkers=[930,590,344,84,-190,-420].map((x,i)=>mini(MS,{x,y:FY}).sway({rot:3.5,period:.95,phase:i*.21}));
 const[wa,wb,wc,wd,we,wf]=walkers;wa.cap.t0=-1e9;
 const hop=(n,t,x,d=.34)=>{n.to(t,{x},d,'sine');n.to(t,{y:FY-26},d/2,'out').to(t+d/2,{y:FY},d/2,'in');return n};
 const fall=(n,t,x,rx,ry,rot)=>{n.to(t,{x},.3,'sine').to(t,{y:FY-20},.14,'out').to(t+.14,{rot:rot*.35},.3,'in');n.to(t+.2,{y:ry},.55,'in');n.to(t+.35,{x:rx,rot},.42,'lin');n.to(t+.75,{y:ry-22},.1,'out').to(t+.85,{y:ry},.16,'in');n.kids[0].to(t+.4,{shade:.3},.4);n.sw.rot=0;S.sfx(t+.75,'drop',.6)};
 road.add(pit,...lostS,gB,sl[0],sl[1],sl[2],...walkers,gF,floor);
 // walkers that fall must pass in front of the road edge, so they draw after the slabs; the apron hides the pit until the voice says so
 road.add(apron);const over=S.group({order:15});over.add(sl[0],sl[1],sl[2],wa,wb,gF);road.kids=road.kids.filter(k=>![wc,wd,we,wf].includes(k));
 const frontG=S.group({order:14.5});for(const n of[wc,wd,we,wf]){n.parent=frontG;frontG.kids.push(n)}
 // order: road(pit, back wall of gate, lost teeth, apron) < slabs+gate < falling teeth
 frontG.o.order=16;
 const all=[road,over,frontG];for(const g of all){g.show(t4-.35);g.set(-1,{x:1300}).to(t4-.3,{x:0},.75,'soft')}
 col.to(t4-.35,{y:'+=1000'},.55,'in').to(t4+.25,{a:0},.01);c2.to(t4-.35,{x:'+=700',rot:8},.5,'in');S.sfx(t4-.25,'whoosh',.7);
 // one tooth is already through and capped; a second goes through while the voice sets the scene
 hop(wb,t4+.3,640);hop(wb,t4+.67,704);wb.cap.t0=t4+1.2;hop(wb,t4+1.05,790);S.sfx(t4+1.12,'tap',.5);hop(wb,t4+1.4,908,.3);hop(wa,t4+1.2,1010,.3);
 const tagC=S.tag('Counted',{x:946,y:654,size:36,color:'gold',order:18});tagC.from(at('b4','study')-.05,{s:.5,a:0},.35,'back');
 hop(wd,t4+.5,130);hop(wc,t4+.8,410);
 const nv=at('b4','never')-.08;apron.to(nv,{y:'+=560'},.55,'in');S.sfx(nv,'slide',.7);
 const tagN=S.tag('Not counted',{x:375,y:1046,size:36,color:'#e6565b',ink:'white',order:15.5});tagN.from(at('b4','counted')-.02,{s:.5,a:0},.35,'back');
 fall(wc,at('b4','lost')-.25,508,560,1256,80);fall(wd,at('b4','during')-.2,240,254,1258,-98);
 hop(we,at('b4','teeth')-.1,-60);hop(we,at('b4','lost'),70);hop(we,at('b4','during')+.1,140);fall(we,at('b4','wait')-.1,240,176,1178,112);
 hop(wf,at('b4','wait'),-60);hop(wf,at('b4','so'),84);
 // the short blocks from the insurance card come back beside the lost teeth
 const mk=(x,h,c,l)=>S.paper(G.rrect(-66,-h,132,h,10),{x,y:1312,color:c,to:mix(c,'night',.1),lift:14,thick:4,rough:.5,dir:'up',px:0,py:0,order:18,paint:q=>{q.fillStyle=PAL.night;q.font=font(34,700);q.textAlign='center';q.textBaseline='alphabetic';q.fillText(l,0,-24)}});
 const s1=mk(764,REF,'steel','Within'),s2=mk(922,REF*1.14,'yellow','After'),rg=at('b4','real')-.1;s1.from(rg,{wipe:0},.45,'out').sfx(rg,'slide',.5);s2.from(rg+.12,{wipe:0},.45,'out');
 const up=S.group({x:922,y:1140,order:19});up.add(S.paper('M-24 0 L-24 -62 L-58 -62 L0 -134 L58 -62 L24 -62 L24 0Z',{color:'#fff3cf',to:'#f2cf77',lift:14,thick:4,px:0,py:0}));
 const bg=at('b4','bigger')-.12;up.from(bg,{y:'+=120',a:0},.45,'back');up.sway({y:7,period:1.5});S.sfx(bg+.1,'pop',.7);
 S.cam.to(nv+.1,{s:1.03,x:0,y:14},1.4,'sine').to(B.b5.t0-.45,{s:1,x:0,y:0},.6,'io');
 const out=B.b5.t0-.35;for(const g of[...all,tagC,tagN,s1,s2,up])g.exit(out,{x:'-=1250'},.5,'in')}

// ---------- b5: the clinic card again, and the reasons a crown runs late ----------
const t5=B.b5.t0;
{const L=t5-1.2;pads.forEach((p,i)=>p.set(L,{x:(i%2?1:-1)*OFF,rot:0}));pads.forEach(p=>p.lit.t1=L);crown.set(L,{y:-264,rot:0,x:0});
 col.set(L,{x:268,y:Y(0)+1000}).to(t5-.3,{a:1},.01).to(t5-.3,{y:Y(0)},.7,'soft');
 c1.set(L,{flip:90}).to(t5-.1,{flip:0},.4,'soft');S.sfx(t5-.1,'flip',.6);m2.to(L,{a:0},.01);
 const dn=S.group({x:150,y:BASE-REF*3.38-14});dn.add(S.paper('M-28 -136 L-28 -70 L-64 -70 L0 0 L64 -70 L28 -70 L28 -136Z',{color:'#fff3cf',to:'#f2cf77',lift:14,thick:4,px:0,py:0}));c1.add(dn);{const g=at('b5','gap')-.05;n1.to(g,{s:1.13},.14,'out').to(g+.14,{s:1},.45,'spring');b1b.to(g,{y:BASE-9},.12,'out').to(g+.12,{y:BASE},.3,'bounce');S.sfx(g,'tap',.5)}
 dn.from(at('b5','smaller')-.12,{y:'-=120',a:0},.45,'back').sway({y:7,period:1.5});S.sfx(at('b5','smaller'),'pop',.7);
 const rt=[at('b5','cost')-.12,at('b5','doubtful')-.12];
 reasons.forEach((p,i)=>{const d=i?1:-1,t=rt[i];p.from(t,{x:-OFF,rot:-7},.3,'out');S.sfx(t+.16,'thud',.7);crown.to(t+.1,{y:CY(i+1),rot:[-2.5,3.5][i],x:[-4,8][i]},.42,'back');col.to(t+.12,{y:Y(i+1)},.5,'back')});
 const cr=K.crack(S,[[-118,-302],[-138,-236],[-112,-176],[-128,-112],[-104,-44],[-128,30]],{w:16});tooth.add(cr);cr.open(at('b5','tooth')-.1,.6);
 // delay: the crown is hitched away with its excuses; then the tooth comes out anyway
 const dl=at('b5','delay');crown.to(dl-.05,{y:CY(2)-26,rot:-4},.2,'out').to(dl+.15,{y:CY(2),rot:2},.4,'bounce');
 const go=at('b5','then')-.25;reasons.forEach((p,i)=>p.exit(go+.05*(1-i),{x:-OFF,rot:-12},.4,'in'));crown.to(go,{x:-OFF,rot:-16},.42,'in');S.sfx(go,'whoosh',.7);
 col.to(go+.15,{y:1192},.7,'io');
 // forceps, in tooth coordinates, so they rise with the tooth
 const half=d=>{const g=S.group({px:0,py:-393}),f=q=>G.tf(G.svg(q),{sx:d,sy:1});g.add(S.paper(f('M22 -411 C-20 -429 -66 -429 -70 -519 L-104 -1000 L-60 -1000 L-28 -519 C-24 -479 40 -439 40 -396 Z'),{color:d>0?'#c3cedb':'#dbe3ec',to:'#8595a9',lift:14,thick:5}),S.paper(f('M14 -429 C-70 -429 -168 -412 -214 -335 C-250 -265 -226 -176 -148 -92 C-136 -80 -112 -84 -118 -108 C-132 -142 -196 -196 -190 -268 C-184 -332 -110 -356 14 -358Z'),{color:d>0?'#ccd6e2':'#e6ecf3',to:'#8e9db1',lift:16,thick:6}));return g};
 const fc=S.group({px:0,py:-393}),hl=half(-1),hr=half(1);fc.add(hl,hr,S.paper(G.ellipse(0,-394,36),{color:'#f2f5f9',to:'#9fadbf',lift:8,thick:4}));tooth.add(fc);
 const fi=go+.3;fc.from(fi,{y:-560},.45,'out');for(const[h,d]of[[hl,-1],[hr,1]])h.set(-1,{rot:d*9}).to(fi+.4,{rot:0},.16,'in');S.sfx(fi+.5,'snip',.6);
 const ex=at('b5','extraction')-.02;tooth.set(-1,{px:0});tooth.to(ex-.1,{rot:-2.5},.14,'sine').to(ex+.04,{rot:2.5},.14,'sine').to(ex+.18,{y:-142,rot:-4},.6,'soft');S.sfx(ex+.15,'tear',.6);S.sfx(ex+.3,'whoosh',.4);
 // reset for the next beat
 const r0=B.b6.t0-.3;fc.to(r0-.05,{a:0,y:-220},.3,'in');fc.t1=r0+.26;tooth.to(r0,{y:0,rot:0},.34,'in');S.sfx(r0+.3,'thud',.6);cr.exit(r0+.05,{a:0},.2);c1.to(r0,{x:'+=720',rot:7},.5,'in')}

// ---------- b6: the numbers fall off ----------
const t6=B.b6.t0;
{col.to(t6-.15,{x:540},.6,'io');
 const s=at('b6','no')-.02;crown.set(t6-.2,{x:0,y:CY(4)-420,rot:0});
 pads.forEach((p,i)=>{const d=i%2?1:-1,t=s+i*.13;p.to(t,{x:p.home,rot:p.rotH},.28,'out');S.sfx(t+.2,'tap',.6)});col.to(s+.1,{y:Y(4)},.7,'io');crown.to(s+.4,{y:CY(4),rot:4,x:8},.5,'bounce');S.sfx(s+.72,'thud',.6);
 const w=['how','long','is','safe'].map(q=>at('b6',q));[3,2,1,0].forEach((k,i)=>{const q=pads[k].lab,t=w[i]-.1,d=i%2?-1:1;q.to(t,{rot:d*10,y:'+=14',lift:22},.16,'out');q.to(t+.12,{y:900+k*H,rot:d*(120+30*i),x:d*(150+40*i)},.95,'in');q.to(t+.12,{flip:62},.95,'lin');q.t1=t+1.1;S.sfx(t,'flip',.35)});
 crown.to(w[3]+.1,{rot:-3},.9,'sine')}

// ---------- b7: waiting to see on a film ----------
const t7=B.b7.t0;
const FW=470,FH=620,rad=(()=>{const k=1.6,c=createCanvas(FW*k,FH*k),x=c.getContext('2d'),r=rng(12);x.scale(k,k);x.fillStyle='#0b0f16';x.fillRect(0,0,FW,FH);
 const ts=.8,ox=FW/2,oy=274,tr=f=>{x.save();x.translate(ox,oy);x.scale(ts,ts);f();x.restore()},F=(d,col,bl=1.5,dx=0)=>tr(()=>{x.translate(dx,0);x.filter=`blur(${bl}px)`;fillP(x,d,col);x.filter='none'});
 // bone with a trabecular net
 x.filter='blur(7px)';x.fillStyle='#59616c';x.beginPath();x.moveTo(-20,oy+16);x.quadraticCurveTo(FW*.25,oy-8,FW/2,oy+20);x.quadraticCurveTo(FW*.75,oy-8,FW+20,oy+16);x.lineTo(FW+20,FH+20);x.lineTo(-20,FH+20);x.fill();x.filter='blur(1.4px)';
 x.filter='blur(2px)';for(let i=0;i<1500;i++){const X=r()*FW,Y0=oy+28+r()*(FH-oy),a=r()*3.14,L=5+r()*10;x.strokeStyle=r()>.5?'rgba(168,178,190,.24)':'rgba(14,18,26,.24)';x.lineWidth=1.4+r()*1.8;x.beginPath();x.moveTo(X,Y0);x.quadraticCurveTo(X+Math.cos(a)*L*.5+4,Y0+Math.sin(a)*L*.5-3,X+Math.cos(a)*L,Y0+Math.sin(a)*L);x.stroke()}x.filter='none';
 for(const dx of[-398,398]){F(D.lowerMolar,'#9aa4ae',2.5,dx);F(D.lowerMolarCrown,'#c3cbd2',3,dx)}
 // shadow at the mesial root tip, ligament space, tooth, filling
 tr(()=>{const g=x.createRadialGradient(-108,334,8,-108,340,74);g.addColorStop(0,'rgba(9,12,18,.96)');g.addColorStop(.6,'rgba(9,12,18,.8)');g.addColorStop(1,'rgba(9,12,18,0)');x.fillStyle=g;x.beginPath();x.ellipse(-108,340,76,70,0,0,7);x.fill()});
 tr(()=>{x.filter='blur(1.2px)';x.strokeStyle='rgba(12,16,22,.85)';x.lineWidth=9;const p=G.svg(D.lowerMolar)[0];x.beginPath();p.filter(q=>q[1]>10).forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke();x.filter='none'});
 F(D.lowerMolar,'#a7b0b9',1.6);F('M-122 -62 C-150 -108 -190 -150 -188 -214 C-186 -262 -166 -300 -128 -306 C-98 -310 -78 -288 -54 -270 C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264 C94 -286 116 -298 142 -292 C178 -284 192 -246 188 -206 C182 -150 148 -108 124 -62 C140 -120 152 -170 140 -214 C100 -236 -90 -240 -136 -216 C-150 -170 -136 -120 -122 -62Z','#dbe1e6',4);
 F('M-88 -196 L92 -196 L92 -120 C93 -92 90 -64 82 -44 L-80 -44 C-91 -80 -90 -110 -88 -120Z','#5b636d',3);F('M-72 -276 L74 -266 L80 -190 L-76 -190Z','#eef1f2',2);F(GPL,'#fbfcf8',1.2);F(GPR,'#fbfcf8',1.2);
 const v=x.createRadialGradient(FW/2,FH/2,180,FW/2,FH/2,430);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=v;x.fillRect(0,0,FW,FH);return c})();
const film=S.group({x:306,y:964,px:0,py:0,order:20,rot:-2.5});
{film.add(S.paper(G.rrect(-FW/2-22,-FH/2-22,FW+44,FH+44,30),{color:'#eef2f6',to:'#c3cedb',lift:26,thick:5,px:0,py:0}));const fr=S.paper(G.rrect(-FW/2,-FH/2,FW,FH,18),{color:'#0b0f16',lift:0,thick:0,rim:-1,tex:.15,lit:.4,res:1.4,shadow:0,px:0,py:0,paint:c=>c.drawImage(rad,-FW/2,-FH/2,FW,FH)}),bk=S.paper(G.rrect(-FW/2,-FH/2,FW,FH,18),{color:'navy2',to:'navy',lift:0,thick:0,shadow:0,px:0,py:0});film.add(fr,bk);bk.t0=1e9;
 // x-ray position of the root tip on the stage
 const tip=(dx,dy)=>[306+dx*.8,964-FH/2+274+dy*.8];
 const h=at('b7','hold')-.15;col.to(t7-.25,{x:812},.65,'io');film.from(h-.15,{x:-420,rot:-14},.6,'soft');S.sfx(h-.1,'slide',.7);crown.to(h,{rot:-4},.4,'sine').to(h+.5,{rot:3},.7,'sine');
 const LR=98,lens=S.group({x:tip(-108,318)[0],y:tip(-108,318)[1],order:24,px:0,py:0}),[ax,ay]=[lens.get('x',0),lens.get('y',0)];
 lens.add(S.paper(G.rrect(-20,LR+16,40,190,18),{color:'gold2',to:'#a8681a',lift:18,thick:5,rot:-32,px:0,py:0}),S.dyn((c,t)=>{const lx=lens.get('x',t)-306,ly=lens.get('y',t)-964,z=1.75;c.save();c.beginPath();c.arc(0,0,LR+3,0,7);c.clip();c.fillStyle='#0b0f16';c.fillRect(-LR-4,-LR-4,2*LR+8,2*LR+8);c.scale(z,z);c.drawImage(rad,-FW/2-lx,-FH/2-ly,FW,FH);c.restore();const g=c.createLinearGradient(-LR,-LR,LR,LR);g.addColorStop(0,'rgba(255,255,255,.26)');g.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,LR,0,7);c.fill()}),S.paper(G.add(G.ellipse(0,0,LR+22),G.ellipse(0,0,LR)),{color:'gold',to:'gold2',lift:20,thick:5,px:0,py:0}));
 const se=at('b7','see')-.35;lens.from(se,{x:ax+260,y:ay+420},.65,'soft');S.sfx(se,'slide',.4);
 const q2=tip(118,306);lens.to(at('b7','root')-.1,{x:q2[0]-14,y:q2[1]},.6,'io').to(at('b7','worked')-.1,{x:ax,y:ay},.6,'io');
 const ga=at('b7','aae')-.1;lens.exit(ga,{y:'+=700',x:'+=120'},.45,'in');
 const ad=at('b7','advises')-.1,ag=at('b7','against')-.12;film.to(ga+.1,{rot:3,x:326},.45,'soft');film.to(ad,{flip:90},.18,'in').to(ad+.18,{flip:180},.22,'out');fr.t1=ad+.18;bk.t0=ad+.18;S.sfx(ad,'flip',.8);
 film.exit(ag,{x:-520,rot:-20},.38,'in');S.sfx(ag,'whoosh',.9);[3,2,1].forEach((k,i)=>pads[k].to(ag+.04+i*.05,{x:-OFF-300,rot:-14},.36,'in'));
 crown.to(ag+.3,{y:CY(1),rot:-2,x:0},.55,'bounce');S.sfx(ag+.55,'thud',.9);col.to(ag+.3,{y:Y(1)},.7,'io')}

// ---------- b8: close on the open tooth, rubber dam still on: the core goes in ----------
const t8=B.b8.t0,Z8=1.3;
{const a=t8-.42;col.to(a,{x:540,y:1136,s:Z8},.75,'io');crown.to(a-.02,{y:'-=520'},.6,'io');pads[0].to(a-.02,{y:'-=520'},.6,'io');
 const dm=[P.dam],cl=['cOuter','cDentin','cBackW','gp1','gp2','wingL','wingR'];for(const k of cl)P[k].t0=a+.1;
 const o9=B.b9.t0-.35;P.dam.from(a,{y:'+=760'},.6,'out');P.wingL.from(a+.36,{x:'-=420'},.3,'out');P.wingR.from(a+.36,{x:'+=420'},.3,'out');S.sfx(a+.1,'whoosh',.6);S.sfx(a+.55,'snip',.7);
 P.temp.to(a+.4,{y:'-=300',x:'+=330',rot:140},.5,'out').to(a+.62,{a:0},.2);
 const bu=at('b8','build')+.05;P.core.show(bu).set(bu,{wipe:0}).to(bu,{wipe:.42},.45,'io').to(at('b8','tooth')-.25,{wipe:1},.6,'io');S.sfx(bu,'slide',.6);S.sfx(at('b8','tooth')+.3,'tap',.8);
 // light cure at the same visit
 const sv=at('b8','same')-.25,lg=S.group({x:566,y:712,order:30,px:0,py:0});lg.add(S.paper(G.strip([[0,-6],[14,-60],[70,-92],[190,-86],[620,-62]],[46,92]),{color:'#3b4468',to:'#1a2138',lift:20,thick:5}),S.paper(G.rrect(-25,-14,50,26,7),{color:'#bfe4ff',to:'#58b0ff',lift:3}));
 const on=sv+.35,off=sv+1.45,cure=t=>clamp((t-on)/.12)*clamp((off-t)/.2)*(.8+.2*Math.sin(t*22)),beam=S.dyn((c,t)=>{const v=cure(t);if(v<=0)return;c.globalAlpha*=v;c.globalCompositeOperation='screen';let g=c.createLinearGradient(0,0,0,118);g.addColorStop(0,'rgba(160,220,255,.95)');g.addColorStop(.55,'rgba(80,170,255,.5)');g.addColorStop(1,'rgba(40,120,255,0)');c.fillStyle=g;c.filter='blur(3px)';c.beginPath();c.moveTo(-20,8);c.lineTo(20,8);c.lineTo(70,118);c.lineTo(-104,118);c.fill();c.filter='none';g=c.createRadialGradient(-18,190,20,-18,190,330);g.addColorStop(0,'rgba(70,160,255,.55)');g.addColorStop(1,'rgba(40,120,255,0)');c.fillStyle=g;c.fillRect(-360,-150,680,680);c.globalCompositeOperation='source-over'},{x:566,y:712,order:29});
 const tint=S.dyn((c,t)=>{const v=cure(t);if(v<=0)return;c.globalAlpha*=v;const g=c.createLinearGradient(0,-280,0,-40);g.addColorStop(0,'rgba(40,140,255,.85)');g.addColorStop(.6,'rgba(60,150,255,.5)');g.addColorStop(1,'rgba(80,160,255,.18)');fillP(c,CORE,g)},{});tooth.add(tint);beam.show(on);
 lg.from(sv-.1,{x:'+=560',y:'-=70'},.42,'out').exit(off+.12,{x:'+=620',y:'-=80'},.45,'in');S.sfx(on,'tick',.6);
 S.cam.to(t8+.2,{s:1.07,y:10},B.b8.t1-t8-.3,'sine').to(o9,{s:1,y:0},.7,'io');
 // back out
 P.dam.exit(o9,{y:'+=820'},.5,'in');for(const k of['wingL','wingR'])P[k].exit(o9-.02,{a:0,s:1.5},.2,'out');for(const k of cl.slice(0,5))P[k].t1=o9+.33}

// ---------- b9: trim, seat, done ----------
const t9=B.b9.t0;
{const o9=t9-.35,S9=1;col.to(o9,{x:540,y:Y(1,S9)+8,s:S9},.8,'io');crown.to(o9+.1,{y:CY(1)-34,rot:0,x:0},.75,'soft');pads[0].to(o9+.1,{y:-298-26},.75,'soft');
 const nd=at('b9','needs')-.05;for(const k of['outer','dentin','core','back'])P[k].t1=nd;for(const k of['stump','stumpD','coreP','snL','snR','snT'])P[k].t0=nd;
 const fly=(n,t,x,y,r)=>{n.to(t,{x,y:-34},.3,'out').to(t,{rot:r},1.05,'lin').to(t+.28,{y},.8,'in');n.t1=t+1.12;S.sfx(t,'snip',.6)};
 fly(P.snL,nd+.02,-190,760,-150);fly(P.snR,nd+.2,200,760,150);fly(P.snT,nd+.38,70,820,220);
 const se=at('b9','seat')-.12;pads[0].to(se,{x:OFF,rot:10},.34,'in');S.sfx(se,'whoosh',.8);
 // the crown drops the whole way, and the jaw rises to meet it
 crown.to(se+.22,{y:-60,rot:0},.34,'in').to(se+.56,{y:0},.24,'out');cBack.sw=cFront.sw=null;const F=1.06;col.to(se+.2,{y:636+312*F,s:F},.7,'io').to(se+.74,{y:'+=10'},.09,'out').to(se+.83,{y:'-=10'},.4,'spring');S.sfx(se+.58,'thud',1);S.sfx(se+.8,'tap',.5);
 // cuffs of dust-size light and the two labels
 const wk=at('b9','weeks');
 S.glow({x:540,y:800,r:460,color:'gold',order:-1}).set(-1,{a:0}).to(wk-.1,{a:.55},.35,'out').to(wk+.4,{a:.28},1,'sine');
 const sh=S.dyn((c,t)=>{const u=clamp((t-wk-.05)/.9),v=clamp((t-at('b9','months')-.5)/1.1);for(const q of[u,v]){if(q<=0||q>=1)continue;c.save();c.beginPath();for(const p of G.svg(SHELL)){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}c.clip();const X=lerp(-330,330,E.sine(q)),g=c.createLinearGradient(X-70,0,X+70,30);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,240,.75)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-340,-330,680,300);c.restore()}},{});cFront.add(sh);
 S.callout('Weeks',{x:916,y:662,tx:738,ty:716,r:0,t0:wk+.1,size:46});S.callout('Same visit',{x:866,y:1010,tx:566,ty:836,r:18,t0:wk+.7,size:46});
 // the months that never got in
 const mt=at('b9','becomes')-.1;[2,3,4].forEach((m,i)=>{const g=S.group({x:[150,250,120][i],y:430,s:.8,rot:[-10,14,-22][i],order:25,px:0,py:-H/2});g.add(topFace(),block(),strip('Month '+m,'blue','enamel'));const t=mt+i*.2;g.show(t);g.to(t,{y:1560},1.05,'in').to(t,{rot:[24,-26,30][i],x:'+='+[40,-60,30][i]},1.05,'lin');g.t1=t+1.06});S.sfx(mt+.2,'whoosh',.6);S.sfx(mt+1,'drop',.5);
 S.cam.to(wk+.2,{s:1.03,y:6},S.dur-wk-.4,'sine')}
};
