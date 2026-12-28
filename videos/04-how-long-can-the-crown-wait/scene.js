// Hero: a stack of calendar pads wedged between a root-filled molar and its gold crown. Stack height = length of the wait.
// Everything on the column (crown, pads, jaw) is drawn in tooth coordinates inside one group, so the whole thing can glide, sink and zoom together.
module.exports=(S,T)=>{
const {K,G,D,E,PAL,mix,lerp,clamp,rng,createCanvas,font,measure}=T,B=S.B,at=(b,w,n)=>S.at(b,w,n);
S.world('house',{gx:820,gy:520});{const n=S.nodes.length;S.dust({n:12});S.nodes.slice(n).forEach(q=>{q.o.order=-5;q.set(-1,{a:.4})})} // specks stay behind the subject
S.headline('b1',{sub:"The studies don't agree."});

// ---------- the wall behind everything: a month of paper days. They get crossed off as the pads pile up, and go blank when nobody can name a limit ----------
const wall=S.group({x:0,y:0,z:-200,order:-50}),days=[];
for(let r=0;r<4;r++)for(let k=0;k<7;k++){const rn=rng(r*7+k+40),x=540+(k-3)*190,y=640+r*160,c=mix(mix('#80592f','#5d4634',k%2?.25:0),'#2c3a5c',[.12,.5,.86,1][r]),g=S.group({x,y,rot:(rn()-.5)*2.2}),t=S.paper(G.rrect(-84,-69,168,138,12),{color:mix(c,'white',.05),to:mix(c,'night',.24),lift:13,thick:3,rough:1,tex:.7,paint:q=>{q.fillStyle='rgba(255,236,200,.10)';q.fillRect(-90,-75,180,31);q.fillStyle='rgba(8,10,24,.28)';for(const X of[-44,44]){q.beginPath();q.arc(X,-59,6,0,7);q.fill()}}}),
 m=S.paper(G.tf(G.svg('M-104 -70 C-96 -86 -78 -92 -66 -80 L2 -20 C30 -56 58 -84 84 -98 C98 -104 108 -90 98 -80 C70 -56 46 -26 28 2 C52 28 78 52 104 70 C112 80 100 94 88 88 C58 70 30 48 4 26 C-22 52 -44 72 -72 92 C-86 98 -100 84 -90 72 C-66 50 -42 28 -22 2 C-50 -20 -80 -44 -104 -70Z'),{x:0,y:14,s:.4}),{color:mix('gold2',c,.42),to:mix('gold2',c,.55),lift:4,thick:1,rough:.6});g.add(t,m);wall.add(g);days.push({g,t,m,r,k})}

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
const others=jaw.kids.filter(k=>k!==tooth&&k.parts&&k.parts.outer);for(const n of others)for(const q of n.kids)q.set(-1e8,{shade:q===n.parts.pulp?.3:.24}); // the neighbours sit back so the hero reads first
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
const TOP=650;crown.to(0,{y:-266},.3,'out');col.set(-1,{y:Y(0)+44}).to(0,{y:Y(0,SC,TOP)},.5,'out');
const hit=[Math.max(.14,at('b1','long')-.5),at('b1','can')-.12,at('b1','crown')-.12,at('b1','wait')-.12];
pads.forEach((p,i)=>{const d=i%2?1:-1,t=hit[i];p.from(t,{x:d*OFF,rot:d*7},.3,'out');S.sfx(t+.16,'thud',.5+.08*i);
  crown.to(t+.1,{y:CY(i+1),rot:[-2,2.5,-3.5,5.5][i],x:[-4,6,-2,14][i]},.42,'back');col.to(t+.12,{y:Y(i+1,SC,TOP)},.5,'back');col.to(t+.14,{rot:d*-.5},.09,'out').to(t+.23,{rot:0},.3,'spring');
  days.filter(q=>q.r===i).forEach(q=>{const u=t+.12+(d<0?q.k:6-q.k)*.045;q.m.from(u,{s:.2,a:0,rot:-30},.26,'back');q.g.to(u,{s:.95},.08,'out').to(u+.08,{s:1},.3,'spring')})});
// the pile teeters for the rest of the question
{const w=Math.max(at('b1','after')+.15,hit[3]+.6);pads.forEach((p,i)=>p.to(w,{x:p.home+i*8,rot:p.rotH+i*.9},.42,'sine').to(w+.42,{x:p.home-i*6,rot:p.rotH-i*.7},.5,'sine').to(w+.92,{x:p.home,rot:p.rotH},.6,'spring'));
 crown.to(w,{x:44,rot:10},.42,'sine').to(w+.42,{x:-24,rot:-6},.5,'sine').to(w+.92,{x:14,rot:5},.6,'spring');S.sfx(w+.1,'slide',.3)}
S.cam.to(0,{s:1.02,y:-4},.01).to(B.b1.t0+.6,{s:1.05,y:-10},B.b1.t1-B.b1.t0-.8,'sine').to(B.b2.t0-.3,{s:1,y:0},.8,'io');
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
const t1T=S.text('Extraction\nrate',{size:46,weight:600,align:'left',x:LX,y:-270,color:'enamel',lift:4,lh:1.12}),n1=S.text('3.38×',{size:98,align:'left',x:LX-2,y:-140,color:'yellow',lift:8});
const m1=mini(.2,{x:-150,y:BASE-REF-64,rot:-8}),m2=mini(.2,{x:150,y:BASE-REF*3.38-64,rot:9});
c1.add(b1a,b1b,m1,m2,t1T,n1);
const T2=B.b2.t0;
col.to(T2-.2,{x:268},.75,'io');crown.to(T2-.2,{rot:2.5,x:6},.6,'io');
c1.from(at('b2','one')-.1,{flip:88,x:'+=200'},.6,'soft');S.sfx(at('b2','one')-.05,'whoosh',.5);
t1T.from(at('b2','graduate'),{a:0,x:'-=30'},.35,'out');
b1a.from(at('b2','clinic')-.05,{wipe:0},.5,'out').sfx(at('b2','clinic'),'slide',.5);wall.to(T2-.2,{x:-46},.8,'io');
m1.from(at('b2','posterior')-.05,{y:'-=80',a:0},.45,'bounce');m2.set(-1,{y:BASE-64}).from(at('b2','posterior')+.12,{y:'-=80',a:0},.45,'bounce');S.sfx(at('b2','posterior')+.12,'tap',.4);
m1.cap.from(at('b2','crowned')-.08,{y:'-=120',a:0},.42,'bounce');S.sfx(at('b2','crowned')+.08,'tap',.5);m2.cap.from(at('b2','months')+.12,{y:'-=120',a:0},.42,'bounce');S.sfx(at('b2','months')+.3,'tap',.5);
const fo=at('b2','four'),mo=at('b2','months');pads.forEach((p,i)=>{p.lit.from(fo-.12+i*.13,{wipe:0},.2,'out');p.lit.o.dir='right';p.to(fo-.12+i*.13,{x:p.home+(i%2?-8:8)},.12,'out').to(fo+i*.13,{x:p.home},.35,'spring')});S.sfx(fo-.1,'tick',.5);S.sfx(fo+.15,'tick',.5);
{const a=at('b2','extracted')-.1,b=at('b2','three')-.35,w1=.36,k=REF*3.38;b1b.from(a,{wipe:0},.01).set(a,{wipe:0}).to(a,{wipe:w1},.6,'io').to(b,{wipe:1},.6,'out');
 m2.to(a-.05,{y:BASE-64},.01).to(a,{y:BASE-64-k*w1},.6,'io').to(b,{y:BASE-64-k},.6,'out').to(b+.6,{rot:15},.12,'out').to(b+.72,{rot:9},.5,'spring');S.sfx(a,'slide',.5);S.sfx(b,'slide',.8);
 n1.from(at('b2','three')-.05,{s:.4,a:0},.45,'back');S.sfx(at('b2','three'),'pop',.7);
 // the yellow block shoves: the column flinches
 col.to(b+.35,{rot:-.8},.12,'out').to(b+.47,{rot:0},.6,'spring')}

// insurance claims
const c2=card(),b2a=bar(-150,REF,'steel','Within','60 days'),b2b=bar(150,REF*1.14,'yellow','After','60 days');
const rows=[...Array(8)].map((_,r)=>{const q=[];for(let k=0;k<20;k++)q.push(...G.tf(G.svg(D.mini),{x:LX+13+k*22.2,y:-196+r*25,s:.185}));return S.paper(q,{color:mix('#a9c6f0','#5e8ed2',r/7),to:mix('#8fb3e6','#4a78bd',r/7),lift:3,thick:1,rough:0,res:2,dir:'right'})});
const sheen=S.dyn((c,t)=>{for(const u0 of sheenT){const u=(t-u0)/1.1;if(u<=0||u>=1)continue;c.save();c.beginPath();for(const p of G.tf(G.svg(D.mini),{s:.185}))for(let r=0;r<8;r++)for(let k=0;k<20;k++){p.forEach(([x,y],i)=>i?c.lineTo(x+LX+13+k*22.2,y-196+r*25):c.moveTo(x+LX+13+k*22.2,y-196+r*25));c.closePath()}c.clip();const X=lerp(LX-120,LX+560,u),g=c.createLinearGradient(X-80,0,X+80,60);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(LX-20,-220,520,240);c.restore()}},{}),sheenT=[at('b3','study')+.1,at('b3','failure')-.1];
const big=S.text('160,040 teeth',{size:62,align:'left',x:LX,y:-288,color:'enamel',lift:6}),
 t2T=S.text('Any failure',{size:46,weight:600,align:'left',x:LX,y:48,color:'enamel',lift:4}),n2=S.text('1.14×',{size:102,align:'left',x:LX-2,y:128,color:'yellow',lift:8});
c2.add(...rows,sheen,big,b2a,b2b,t2T,n2);
{const t=B.b3.t0-.22;c1.to(t,{flip:-90},.24,'in');c2.from(t+.24,{flip:90},.34,'out');S.sfx(t+.1,'flip',.8);
 big.from(at('b3','larger')-.1,{a:0,y:'+=26'},.4,'back');rows.forEach((q,r)=>q.from(at('b3','larger')-.05+r*.11,{wipe:0,x:(r%2?1:-1)*24},.55,'out'));S.sfx(at('b3','larger'),'slide',.4);
 const e=at('b3','earlier')-.08;[3,2].forEach((i,k)=>{pads[i].to(e+k*.07,{x:-OFF,rot:-10},.32,'in')});S.sfx(e,'whoosh',.8);
 crown.to(e+.22,{y:CY(2),rot:-3,x:-4},.5,'bounce');S.sfx(e+.42,'thud',.8);col.to(e+.24,{y:Y(2)},.7,'io');
 // this study's clock starts at the core, not at the root canal
 const co=at('b3','insurance')-.1;P.temp.set(co,{a:0});P.core3.show(co).set(co,{wipe:.12}).to(co,{wipe:1},.5,'io');S.sfx(co,'slide',.45);P.core3.t1=B.b4.t0+.3;P.temp.set(B.b4.t0+.3,{a:1});
 const d0=S.tag('Core: day 0',{x:0,y:-66,size:41,color:'cream',ink:'night'});col.add(d0);d0.from(at('b3','study')-.08,{s:.5,a:0},.35,'back');d0.t1=B.b4.t0+.3;
 const dr=at('b3','drew')-.1;cut.from(dr,{sx:0,a:0},.45,'out');S.sfx(dr,'slide',.5);cut.to(e+.16,{y:-298-2*H-2},.5,'bounce').to(B.b4.t0+.3,{a:0},.01);cut.t1=B.b4.t0+.3;
 const p=at('b3','past');b2a.from(p-.05,{wipe:0},.45,'out').sfx(p,'slide',.5);t2T.from(at('b3','failure')-.1,{a:0,x:'-=30'},.35,'out');
 const f=at('b3','14')-.1;b2b.from(at('b3','only')-.1,{wipe:0},.7,'out').sfx(at('b3','only'),'slide',.5);n2.from(f,{s:.4,a:0},.45,'back');S.sfx(f+.05,'pop',.7);
 crown.to(f,{rot:1.5},.8,'sine')}

// ---------- b4: the wait as a road. First the gate, where teeth are counted; then the view slides back along the road and the ground drops away ----------
const RY=884,t4=B.b4.t0;
{const MS=.27,FY=RY+6-330*MS,FL=1304,far=S.group({order:13}),road=S.group({order:14}),over=S.group({order:15}),frontG=S.group({order:16}),IN=-330; // road coordinates equal the screen once the view has slid back; at the gate it is shifted by IN
 far.add(S.paper(G.hill(742,{amp:44,seed:6,waves:1.4,x0:-700,x1:2300}),{color:'#6a4a2e',to:'#2a2f45',lift:26}),S.paper(G.hill(822,{amp:30,seed:11,waves:1.9,x0:-700,x1:2300}),{color:'#4a3a35',to:'#232c47',lift:26}));
 const pit=S.paper(G.rect(-520,900,2500,620),{color:'#0b1020',to:'#0f172c',lift:0,thick:0,rough:0,shadow:0,rim:0}),
  back=[[1092,'#131d38','#0f1830',26,4],[1196,'#1a2847','#15203c',22,9]].map(([y,c,d,a,sd])=>S.paper(G.hill(y,{amp:a,seed:sd,waves:2.4,x0:-520,x1:1900}),{color:c,to:d,lift:26})),
  floor=S.paper(G.hill(FL,{amp:7,seed:3,waves:3,x0:-520,x1:1900}),{color:'#2a3f70',to:'#1c2c4e',lift:16}),
  apron=S.paper(G.hill(958,{amp:0,seed:5,x0:-520,x1:1900}),{color:'#2f4a7d',to:'#1d3058',lift:16,thick:2,paint:c=>{for(let x=-520;x<1900;x+=120){const g=c.createLinearGradient(x,0,x+120,0);g.addColorStop(0,'rgba(8,14,34,.34)');g.addColorStop(.35,'rgba(150,185,240,.10)');g.addColorStop(1,'rgba(8,14,34,.10)');c.fillStyle=g;c.fillRect(x,900,120,1100)}}});
 // each stop on the road is a tower of days going down into the dark
 const slab=(x0,x1,txt)=>{const g=S.group({}),w=x1-x0,cx=(x0+x1)/2,pil=S.group({});
   pil.add(S.paper(`M${x0+16} ${RY+70} L${x1-16} ${RY+70} L${x1-4} ${FL+20} L${x0+4} ${FL+20}Z`,{color:'#3a4a72',to:'#141d36',lift:22,thick:3,rough:1.6,paint:c=>{for(let y=RY+92,i=0;y<FL+20;y+=9,i++){c.strokeStyle=i%6?'rgba(236,222,186,.13)':'rgba(4,8,22,.55)';c.lineWidth=i%6?2:5;c.beginPath();c.moveTo(x0-10,y+Math.sin(i)*1.5);c.lineTo(x1+10,y+Math.cos(i*1.3)*1.5);c.stroke()}}}));
   g.add(S.paper(`M${x0} ${RY+28} L${x0+24} ${RY-30} L${x1-24} ${RY-30} L${x1} ${RY+28}Z`,{color:'#fbf6e8',to:'#e6dcc2',lift:8,thick:0,paint:c=>{c.fillStyle='rgba(42,84,160,.42)';for(let r=0;r<3;r++)for(let x=x0+46-r*6;x<x1-30+r*6;x+=42){c.beginPath();c.ellipse(x,RY-16+r*16,9,3,0,0,7);c.fill()}}}),
    S.paper(G.rect(x0,RY+28,w,62),{color:'#f8f2e2',to:'#ddd0b0',lift:18,thick:4,rough:.8,paint:c=>{c.strokeStyle='rgba(120,98,58,.32)';c.lineWidth=1.6;for(let y=RY+33;y<RY+90;y+=5.5){c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y+.8);c.stroke()}}}));
   if(txt)g.add(S.paper(G.rrect(cx-w/2+16,RY+39,w-32,44,6),{color:'blue',to:mix('blue','night',.14),lift:2,thick:1,rough:.5,paint:c=>{c.fillStyle=PAL.enamel;c.font=font(38,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(txt,cx,RY+74)}}));g.pil=pil;return g};
 const sl=[slab(-44,196,'Month 1'),slab(336,556,'Month 2'),slab(700,1760,'')];
 const GX=884,GS=1,GYy=RY+4+76*GS,gB=S.group({x:GX,y:GYy,s:GS}),gF=S.group({x:GX,y:GYy,s:GS,px:0,py:-80});
 gB.add(S.paper('M-124 -66 C-60 -58 60 -58 126 -66 L108 -236 C90 -256 -88 -256 -106 -236Z',{color:'#7c5014',to:'#4c2e0e',lift:2,thick:0,res:1.4}));gF.add(S.paper(SHELL,{color:'#f7ca55',to:'#cf8a22',lift:18,thick:6,res:1.5,paint:shell.o.paint}));
 const lie=(x,y,r,k)=>{const m=mini(MS,{x,y,rot:r});m.kids[0].set(-1e8,{shade:k});return m},
  lost0=[[52,1258,96,.36],[238,1262,-85,.3],[424,1257,87,.3],[594,1262,-94,.36]].map(q=>lie(...q)),lost1=[[146,1180,74,.2]].map(q=>lie(...q));
 // light falling through the gaps onto the pile
 const shaft=S.dyn((c,t)=>{const v=clamp((t-at('b4','never')-.35)/.7);if(v<=0)return;for(const[a,b,x0,x1]of[[196,336,120,430],[556,700,380,690]]){const g=c.createLinearGradient(0,RY+60,0,FL);g.addColorStop(0,`rgba(255,214,140,${.42*v})`);g.addColorStop(1,`rgba(255,200,120,${.07*v})`);c.fillStyle=g;c.filter='blur(6px)';c.beginPath();c.moveTo(a+8,RY+60);c.lineTo(b-8,RY+60);c.lineTo(x1,FL);c.lineTo(x0,FL);c.fill();c.filter='none'}},{});
 const W0=[1168,452,86,-150,-300,-450],walkers=W0.map((x,i)=>mini(MS,{x,y:FY}).sway({rot:3,period:.95,phase:i*.21})),[wa,wb,wc,wd,we,wf]=walkers;wa.cap.t0=-1e9;
 road.add(pit,...back,...sl.map(q=>q.pil),shaft,...lost0,...lost1,gB,floor,apron);
 over.add(...sl,wa,wb,gF);frontG.add(wc,wd,we,wf);
 const hop=(n,t,x,d=.34,h=30)=>{n.to(t,{x},d,'sine');n.to(t,{y:FY-h},d/2,'out').to(t+d/2,{y:FY},d/2,'in');return n};
 const fall=(n,t,x,rx,ry,rot)=>{n.to(t,{x},.3,'sine').to(t,{y:FY-30},.14,'out').to(t+.14,{rot:rot*.35},.3,'in');n.to(t+.2,{y:ry},.5,'in');n.to(t+.32,{x:rx,rot},.4,'lin');n.to(t+.7,{y:ry-26},.1,'out').to(t+.8,{y:ry},.16,'in');n.kids[0].to(t+.4,{shade:.1},.4);n.sw.rot=0;S.sfx(t+.7,'drop',.6)};
 const all=[road,over,frontG],inn=t4-.3;
 for(const g of all){g.show(t4-.35);g.set(-1,{x:IN+1300}).to(inn,{x:IN},.7,'soft')}far.show(t4-.35);far.set(-1,{x:500}).to(inn,{x:-150},.8,'soft');
 wall.to(t4-.35,{x:-420,a:0},.5,'in');col.to(t4-.35,{y:'+=1000'},.55,'in').to(t4+.25,{a:0},.01);c2.to(t4-.35,{x:'+=700',rot:8},.5,'in');S.sfx(t4-.25,'whoosh',.7);
 // a tooth goes through the gate, gets its crown and is counted
 hop(wb,t4+.2,742,.36,46);hop(wb,t4+.56,884,.3);wb.cap.t0=t4+.86;gF.to(t4+.84,{s:1.05},.08,'out').to(t4+.92,{s:1},.4,'spring');S.sfx(t4+.84,'tap',.6);hop(wa,t4+.8,1284,.3);hop(wb,t4+.94,1150,.34);
 const tagC=S.tag('Counted',{x:1218,y:662,size:42,color:'gold'});over.add(tagC);tagC.from(at('b4','study')-.35,{s:.5,a:0},.35,'back');
 hop(wc,t4+.55,446,.42,50);hop(wd,t4+.7,-20);hop(wd,t4+1.1,92);
 // slide back along the road: the months before the gate, and what is under them
 const nv=at('b4','never')-.12;for(const g of all)g.to(nv,{x:0},.95,'io');far.to(nv,{x:0},.95,'io');S.sfx(nv,'whoosh',.5);
 apron.to(nv+.1,{y:'+=520'},.6,'in');S.sfx(nv+.2,'slide',.7);
 const tagN=S.tag('Not counted',{x:446,y:1046,size:42,color:'#e6565b',ink:'white'});over.add(tagN);tagN.from(at('b4','counted')+.05,{s:.5,a:0},.35,'back');
 hop(we,at('b4','counted')-.2,-120);
 fall(wc,at('b4','lost')-.3,628,516,1180,104);fall(wd,at('b4','during')-.25,266,332,1182,-68);
 hop(we,at('b4','teeth')+.1,-20);hop(we,at('b4','during')-.05,86);fall(we,at('b4','wait')-.15,266,236,1108,58);
 hop(wf,at('b4','during')+.3,-130);hop(wf,at('b4','wait')-.05,-24);hop(wf,at('b4','so')-.05,84);
 // the next one stops at the edge and looks down
 {const u=at('b4','real');hop(wf,u,140,.3,16);wf.to(u+.3,{rot:13,y:'-=6'},.3,'out').to(u+.65,{rot:-4,y:'+=6'},.35,'sine').to(u+1,{rot:8},.4,'sine')}
 // the short blocks from the insurance card come back beside the lost teeth
 const mk=(x,h,c,l)=>S.paper(G.rrect(-70,-h,140,h,10),{x,y:1312,color:c,to:mix(c,'night',.1),lift:16,thick:4,rough:.5,dir:'up',px:0,py:0,order:18,paint:q=>{q.fillStyle=PAL.night;q.font=font(38,700);q.textAlign='center';q.textBaseline='alphabetic';q.fillText(l,0,-26)}});
 const s1=mk(806,REF,'steel','Within'),s2=mk(962,REF*1.14,'yellow','After'),rg=at('b4','real')-.15;s1.from(rg,{wipe:0},.45,'out').sfx(rg,'slide',.5);s2.from(rg+.14,{wipe:0},.45,'out');
 const up=S.group({x:962,y:1140,order:19});up.add(S.paper('M-28 0 L-28 -76 L-66 -76 L0 -156 L66 -76 L28 -76 L28 0Z',{color:'#fff3cf',to:'#f2cf77',lift:16,thick:4,px:0,py:0}));
 const bg=at('b4','bigger')-.4;up.from(bg,{sy:.05,a:0},.5,'back');up.sway({y:8,period:1.3});S.sfx(bg+.1,'pop',.7);
 S.cam.to(nv+1,{s:1.03,x:0,y:14},1.6,'sine').to(B.b5.t0-.45,{s:1,x:0,y:0},.6,'io');
 const out=B.b5.t0-.35;for(const g of[...all,s1,s2,up])g.exit(out,{x:'-=1250'},.5,'in');far.exit(out,{x:'-=500',a:0},.5,'in')}

// ---------- b5: the clinic card again, and the reasons a crown runs late ----------
const t5=B.b5.t0;
{const L=t5-1.2;pads.forEach((p,i)=>p.set(L,{x:(i%2?1:-1)*OFF,rot:0}));pads.forEach(p=>p.lit.t1=L);crown.set(L,{y:-264,rot:0,x:0});
 wall.to(t5-.3,{x:-46,a:1},.7,'soft');
 col.set(L,{x:268,y:Y(0)+1000}).to(t5-.3,{a:1},.01).to(t5-.3,{y:Y(0)},.7,'soft');
 c1.set(L,{flip:90}).to(t5-.1,{flip:0},.4,'soft');S.sfx(t5-.1,'flip',.6);m2.to(L,{a:0},.01);
 const top=BASE-REF*3.38,dn=S.group({x:150,y:top-16});dn.add(S.paper('M-28 -136 L-28 -70 L-64 -70 L0 0 L64 -70 L28 -70 L28 -136Z',{color:'#fff3cf',to:'#f2cf77',lift:14,thick:4,px:0,py:0}));c1.add(dn);{const g=at('b5','gap')-.05;n1.to(g,{s:1.13},.14,'out').to(g+.14,{s:1},.45,'spring');S.sfx(g,'tap',.5)}
 // the arrow leans on the tall block, which gives a little and springs back: no new height is claimed
 {const q=at('b5','could')-.05;dn.from(q,{y:'-=150',a:0},.3,'in').to(q+.3,{y:top+8},.12,'out').to(q+.42,{y:top-16},.5,'spring').sway({y:6,period:1.4});b1b.to(q+.28,{sy:.955},.12,'out').to(q+.4,{sy:1},.5,'spring');const v=at('b5','smaller')+.05;dn.to(v,{y:top+8},.14,'in').to(v+.14,{y:top-16},.5,'spring');b1b.to(v+.04,{sy:.955},.12,'out').to(v+.16,{sy:1},.5,'spring');S.sfx(q+.3,'thud',.5)}
 // then the card makes way and the whole stage belongs to one tooth
 const rt=[at('b5','cost')-.12,at('b5','doubtful')-.12],mv=rt[0]-.12;
 c1.to(mv,{x:'+=760',rot:7},.45,'in');S.sfx(mv,'whoosh',.5);col.to(mv+.08,{x:540},.6,'io');wall.to(mv+.08,{x:0},.6,'io');
 S.cam.to(mv+.1,{s:1.05,y:-12},.9,'io').to(at('b5','then')-.3,{s:1,y:0},.7,'io');
 reasons.forEach((p,i)=>{const d=i?1:-1,t=rt[i]+(i?0:.1);p.from(t,{x:d*OFF,rot:d*7},.3,'out');S.sfx(t+.16,'thud',.7);crown.to(t+.1,{y:CY(i+1),rot:[-2.5,3.5][i],x:[-4,8][i]},.42,'back');col.to(t+.12,{y:Y(i+1)},.5,'back')});
 // a price tag swings from the crown
 const pt=S.group({x:176,y:-196}).sway({rot:9,period:1.25});pt.add(S.paper(G.strip([[0,0],[34,26],[74,54],[92,104]],7),{color:'cream',lift:8,thick:1}),S.paper(G.add(G.svg('M92 82 L146 126 L146 262 L38 262 L38 126Z'),G.ellipse(92,118,10)),{color:'#fbf3df',to:'#e6d6b0',lift:16,thick:4,paint:c=>{c.fillStyle='#b04a2a';c.font=font(104,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('$',92,240)}}));cFront.add(pt);pt.from(rt[0]+.28,{s:.2,rot:-70,a:0},.7,'spring');S.sfx(rt[0]+.32,'flip',.4);
 const cr=K.crack(S,[[-118,-302],[-138,-236],[-112,-176],[-128,-112],[-104,-44],[-128,30]],{w:16});tooth.add(cr);cr.open(at('b5','tooth')-.1,.6);
 // delay: the crown pushes down on its excuses and is thrown back up
 const dl=at('b5','delay')-.12;crown.to(dl,{y:CY(2)+18,rot:0},.16,'in').to(dl+.16,{y:CY(2)-54,rot:-6},.24,'out').to(dl+.4,{y:CY(2),rot:3},.5,'bounce');reasons[0].to(dl+.05,{sy:.84,y:'+=5'},.11,'in').to(dl+.16,{sy:1,y:'-=5'},.4,'spring');reasons[1].to(dl+.05,{sy:.84,y:'+=14'},.11,'in').to(dl+.16,{sy:1,y:'-=14'},.4,'spring');S.sfx(dl+.12,'tap',.6);S.sfx(dl+.58,'thud',.5);
 const go=at('b5','then')-.25;reasons.forEach((p,i)=>p.exit(go+.05*(1-i),{x:-OFF,rot:-12},.4,'in'));crown.to(go,{x:-OFF,rot:-16},.42,'in');pt.t1=go+.5;S.sfx(go,'whoosh',.7);
 col.to(go+.15,{y:1238},.7,'io');
 // forceps, in tooth coordinates, so they rise with the tooth
 const half=d=>{const g=S.group({px:0,py:-393}),f=q=>G.tf(G.svg(q),{sx:d,sy:1});g.add(S.paper(f('M22 -411 C-20 -429 -66 -429 -70 -519 L-104 -1000 L-60 -1000 L-28 -519 C-24 -479 40 -439 40 -396 Z'),{color:d>0?'#c3cedb':'#dbe3ec',to:'#8595a9',lift:14,thick:5}),S.paper(f('M14 -429 C-70 -429 -168 -412 -214 -335 C-250 -265 -226 -176 -148 -92 C-136 -80 -112 -84 -118 -108 C-132 -142 -196 -196 -190 -268 C-184 -332 -110 -356 14 -358Z'),{color:d>0?'#ccd6e2':'#e6ecf3',to:'#8e9db1',lift:16,thick:6}));return g};
 const fc=S.group({px:0,py:-393}),hl=half(-1),hr=half(1);fc.add(hl,hr,S.paper(G.ellipse(0,-394,36),{color:'#f2f5f9',to:'#9fadbf',lift:8,thick:4}));tooth.add(fc);
 const fi=go+.26;fc.from(fi,{y:-620},.42,'out');for(const[h,d]of[[hl,-1],[hr,1]])h.set(-1,{rot:d*9}).to(fi+.36,{rot:0},.16,'in');S.sfx(fi+.46,'snip',.6);
 // rock, rock, and out of the socket altogether
 const ex=at('b5','extraction')-.02;tooth.set(-1,{px:0});tooth.to(ex-.24,{rot:-3.5},.14,'sine').to(ex-.1,{rot:3.5},.16,'sine').to(ex+.06,{rot:-3.5},.14,'sine').to(ex+.2,{y:-318},.62,'soft').to(ex+.2,{rot:4},.6,'soft').to(ex+.85,{rot:-2},.8,'sine');S.sfx(ex+.18,'tear',.7);S.sfx(ex+.32,'whoosh',.4);
 // whip on to the next picture: the same tooth, asked a different question
 const r0=B.b6.t0-.32,r1=r0+.24;col.to(r0,{x:-820,rot:-2},.24,'in').set(r1,{x:1900,rot:2}).to(r1,{x:540,rot:0},.55,'soft');S.sfx(r0,'whoosh',.8);fc.t1=r1;cr.t1=r1;tooth.set(r1,{y:0,rot:0});wall.to(r0,{x:-150},.24,'in').set(r1,{x:170}).to(r1,{x:0},.6,'soft')}

// ---------- b6: the numbers fall off ----------
const t6=B.b6.t0;
{const r1=t6-.08,s=Math.max(at('b6','no')-.02,r1+.12);crown.set(r1,{x:0,y:CY(4)-440,rot:0});col.set(r1,{y:Y(0)+30});
 pads.forEach((p,i)=>{const t=s+i*.14;p.set(r1,{x:p.home,rot:p.rotH,y:-298-i*H-900}).to(t,{y:-298-i*H},.3,'in').to(t+.3,{sy:.86},.05,'out').to(t+.35,{sy:1},.3,'spring');S.sfx(t+.28,'tap',.6)});col.to(s+.15,{y:Y(4)},.75,'io');crown.to(s+.5,{y:CY(4),rot:4,x:8},.5,'bounce');S.sfx(s+.72,'thud',.6);
 // month by month the numbers let go, and the days behind them lose their marks
 const w=['how','long','is','safe'].map(q=>at('b6',q));[3,2,1,0].forEach((k,i)=>{const q=pads[k].lab,t=w[i]-.1,d=i%2?-1:1;q.to(t,{rot:d*10,y:'+=14',lift:22},.14,'out');q.to(t+.1,{y:900+k*H,rot:d*(120+30*i)},.9,'in').to(t+.1,{x:d*(300+50*i)},.9,'out');q.to(t+.1,{flip:62},.9,'lin');q.t1=t+1.05;S.sfx(t,'flip',.35);
  days.filter(e=>e.r===k).forEach((e,j)=>{const u=t+.05+((j*5)%7)*.05,r=rng(k*7+j+3);e.m.to(u,{y:'-=16',rot:r()*30-15},.12,'out').to(u+.12,{y:760,rot:(r()-.5)*400,x:(r()-.5)*120},.8,'in');e.m.t1=u+.94;e.g.to(u,{s:.93},.08,'out').to(u+.08,{s:1},.35,'spring')})});
 crown.to(w[3]+.1,{rot:-4,x:-10},.7,'sine').to(w[3]+.8,{rot:2,x:0},.6,'sine')}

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
 const h=at('b7','hold')-.15;col.to(t7-.25,{x:812},.65,'io');wall.to(t7-.25,{x:46},.7,'io');film.from(h-.15,{x:-420,rot:-14},.6,'soft');S.sfx(h-.1,'slide',.7);crown.to(h,{rot:-4},.4,'sine').to(h+.5,{rot:3},.7,'sine');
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
{const a=t8-.42;wall.to(a,{x:0},.75,'io');col.to(a,{x:540,y:1136,s:Z8},.75,'io');crown.to(a-.02,{y:'-=520'},.6,'io');pads[0].to(a-.02,{y:'-=520'},.6,'io');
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
 S.callout('Crown',{x:912,y:704,tx:716,ty:760,r:0,t0:wk-.05,size:46,sub:'within weeks',lift:16});S.callout('Core',{x:896,y:1010,tx:574,ty:846,r:18,t0:wk+.62,size:46,sub:'same visit',lift:16});
 for(const n of others)for(const q of n.kids)q.to(se+.3,{shade:q===n.parts.pulp?.42:.36},.8,'sine');
 // months arrive too late: there is no gap left to wedge into
 [[2,at('b9','before')+.35,-8],[3,at('b9','becomes')-.12,9],[4,at('b9','months')-.08,-12]].forEach(([m,t,r],i)=>{const g=S.group({x:-360,y:800+i*8,s:.78,rot:r,order:25,px:0,py:-H/2});g.add(topFace(),block(),strip('Month '+m,'blue','enamel'));g.show(t-.02);g.to(t,{x:176,rot:r*.3},.26,'in').to(t+.26,{x:88-i*14},.9,'out').to(t+.26,{rot:-34-i*12},1,'lin').to(t+.26,{y:'-=64'},.2,'out').to(t+.46,{y:1600},.72,'in');g.t1=t+1.22;
  S.sfx(t,'whoosh',.45);S.sfx(t+.24,'thud',.7);cFront.to(t+.26,{x:5,rot:.7},.05,'out').to(t+.31,{x:0,rot:0},.4,'spring');cBack.to(t+.26,{x:5,rot:.7},.05,'out').to(t+.31,{x:0,rot:0},.4,'spring')});
 S.cam.to(wk+.2,{s:1.03,y:6},S.dur-wk-.4,'sine')}
};
