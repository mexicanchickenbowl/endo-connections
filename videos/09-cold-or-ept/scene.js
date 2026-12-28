// Cold or EPT? A molar with a front door and a bell on top. Bell swinging = the tooth answered. Behind the door = what is really inside.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font,createCanvas})=>{
const at=(b,w,n)=>S.at(b,w,n),B=S.B,T0=id=>B[id].t0;
S.world('house');S.dust({n:12});S.nodes.slice(-12).forEach(n=>n.o.order=-90);
S.headline('b1',{sub:'What no response really tells you'});
S.headline('b2',{sub:'Teeth already planned for root canals'});
S.headline('b3',{sub:'28 studies, mostly low quality'});
S.headline('b4',{sub:'Necrotic pulps identified, pooled data'});
S.headline('b5',{sub:'Cold and EPT are sensibility tests'});
S.headline('b6',{sub:'One study, 17 incisors'});
S.headline('b7',{sub:'No response to EPT, first visit'});
S.headline('b8',{sub:'Two cold tests plus EPT'});
S.headline('b9',{sub:'Then look for a second sign'});

// ------------------------------------------------------------------ helpers
let live=false; // oscillations only count while rendering, not while tracks are being written
const osc=(n,p,f)=>{const g=n.get.bind(n);n.get=(q,t)=>q===p&&live?g(q,t)+f(t):g(q,t);return n};
const spr=(shape,o)=>{const n=S.paper(shape,o);S.nodes=S.nodes.filter(q=>q!==n);return n.bake()};
const put=(c,m)=>c.drawImage(m.face,m.x,m.y,m.w,m.h);
const track=pts=>{const p=G.smooth(pts,false)[0],L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const T=L[L.length-1];const f=u=>{const d=clamp(u)*T;let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/((L[i]-L[i-1])||1);return[lerp(p[i-1][0],p[i][0],k),lerp(p[i-1][1],p[i][1],k)]};f.len=T;return f};
const snow=(c,x,y,r,col,w)=>{c.save();c.translate(x,y);c.strokeStyle=PAL[col]||col;c.lineWidth=w;c.lineCap='round';for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.moveTo(-r*.27,-r*.88);c.lineTo(0,-r*.6);c.lineTo(r*.27,-r*.88);c.moveTo(-r*.2,-r*.52);c.lineTo(0,-r*.32);c.lineTo(r*.2,-r*.52);c.stroke()}c.restore()};
const BOLT=G.svg(D.bolt);
const bolt=(c,x,y,s,col)=>{c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=PAL[col]||col;c.beginPath();BOLT[0].forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.closePath();c.fill();c.restore()};
const tracep=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};

// ------------------------------------------------------------------ bell: pivot at 0,0. ring(t,d,amp) = the tooth answered
const BELL='M-15 4 C-40 10 -46 40 -49 66 C-52 88 -62 98 -70 112 C-40 122 40 122 70 112 C62 98 52 88 49 66 C46 40 40 10 15 4 C6 1 -6 1 -15 4Z';
function bell({x=0,y=0,s=1,icon,z=0}={}){
 const g=S.group({x,y,s,z}),swing=S.group({}),rings=[];
 const clap=S.group({});clap.add(S.paper(G.rect(-4,60,8,56),{color:'bronze',lift:4,thick:1}),S.paper(G.ellipse(0,124,15),{color:'gold2',to:'bronze',lift:6,thick:3}));
 const body=S.paper(BELL,{color:'#f7cc57',to:'#c98a1c',lift:12,thick:4,res:2,paint:c=>{
  const h=c.createLinearGradient(-60,0,60,0);h.addColorStop(0,'rgba(120,70,8,.30)');h.addColorStop(.3,'rgba(255,244,196,.62)');h.addColorStop(.46,'rgba(255,240,190,.05)');h.addColorStop(1,'rgba(120,66,6,.38)');c.fillStyle=h;c.fillRect(-80,0,160,130);
  c.strokeStyle='rgba(110,62,6,.55)';c.lineWidth=3;c.beginPath();c.moveTo(-60,93);c.quadraticCurveTo(0,103,60,93);c.stroke();
  if(!icon){c.beginPath();c.moveTo(-46,30);c.quadraticCurveTo(0,38,46,30);c.stroke()}
  if(icon==='snow')snow(c,0,57,25,'#174a86',5);if(icon==='bolt')bolt(c,0,58,.16,'#14213f')}});
 const loop=S.paper(G.add(G.ellipse(0,-4,14),G.ellipse(0,-4,7)),{color:'gold2',lift:4,thick:2});
 swing.add(clap,loop,body);
 const env=t=>{let k=0,u=0;for(const r of rings){const v=t-r.t;if(v>=0&&v<r.d){const e=Math.min(1,v/.07)*(v<r.d*.62?1-.25*v/r.d:.845*Math.pow(1-(v-r.d*.62)/(r.d*.38),1.6));if(e*r.a>k){k=e*r.a;u=v}}}return[k,u]};
 osc(swing,'rot',t=>{const[k,u]=env(t);return k*Math.sin(u*2*Math.PI*2.1)});
 osc(clap,'rot',t=>{const[k,u]=env(t);return-k*1.1*Math.sin(u*2*Math.PI*2.1-1.1)});
 const arcs=S.dyn((c,t)=>{const[k,u]=env(t);if(k<9)return;c.lineCap='round';c.strokeStyle=PAL.yellow;for(let i=0;i<3;i++){const p=(u*1.5+i/3)%1,r=84+p*56;c.globalAlpha=clamp(k/22)*(1-p)*Math.min(1,p*6)*.95;c.lineWidth=7-3*p;for(const d of[0,Math.PI]){c.beginPath();c.arc(0,70,r,d-.42,d+.42);c.stroke()}}});
 g.add(arcs,swing);g.ring=(t,d=1.5,a=22)=>{rings.push({t,d,a});if(a>12)S.sfx(t,'tick',.7);return g};g.nudge=(t,a=5)=>{rings.push({t,d:.8,a});return g};g.swing=swing;return g}

// ------------------------------------------------------------------ door with real perspective, hinged on its left edge. animate prop m = degrees open
const DOOR='M-100 -176 Q-100 -210 -62 -215 Q0 -225 62 -215 Q100 -210 100 -176 L100 -62 Q100 -44 82 -44 L-82 -44 Q-100 -44 -100 -62Z';
const WIN='M-93 -175 Q-93 -203 -60 -208 Q0 -217 60 -208 Q93 -203 93 -175 L93 -66 Q93 -51 78 -51 L-78 -51 Q-93 -51 -93 -66Z';
const doorPaint=inner=>c=>{
 c.lineJoin='round';c.strokeStyle=inner?'rgba(120,30,20,.28)':'rgba(140,96,44,.55)';c.lineWidth=4;for(const[x,w]of[[-78,68],[10,68]]){c.beginPath();c.roundRect(x,-190,w,124,12);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=2.5;for(const[x,w]of[[-75,68],[13,68]]){c.beginPath();c.roundRect(x,-187,w,124,12);c.stroke()}
 if(!inner){c.fillStyle='#c98a1c';for(const y of[-182,-92]){c.beginPath();c.roundRect(-101,y,32,15,5);c.fill()}
  c.fillStyle='rgba(60,34,8,.35)';c.beginPath();c.arc(85,-120,13,0,7);c.fill();c.fillStyle='#d99a1f';c.beginPath();c.arc(83,-124,13,0,7);c.fill();c.fillStyle='#ffe9a8';c.beginPath();c.arc(79,-128,5,0,7);c.fill()}};
const dFace=spr(DOOR,{color:'#fbf4e4',to:'#ecd9b4',thick:0,res:2.4,seed:71,paint:doorPaint(false)}),dIn=spr(DOOR,{color:'#f0c3a6',to:'#dd8f74',thick:0,res:2.4,seed:71,paint:doorPaint(true)}),dEdge=spr(DOOR,{color:'#b0905f',to:'#8f7044',thick:0,rim:0,res:1.2,seed:71}),dInK=spr(DOOR,{color:'#cdb596',to:'#a5866a',thick:0,res:2.4,seed:71,paint:doorPaint(true)});
const mirror=m=>{const q=createCanvas(m.face.width,m.face.height),x=q.getContext('2d');x.translate(q.width,0);x.scale(-1,1);x.drawImage(m.face,0,0);m.mir=q;return m};[dIn,dInK,dEdge].forEach(mirror);
function door(){const hx=-100,wd=200,cy=-128,Fp=760,th=11;
 const n=S.dyn((c,t,nd)=>{const q=nd.get('m',t)*Math.PI/180,co=Math.cos(q),si=Math.sin(q),pr=(d,off)=>{const dep=d*si-off*co,p=Fp/(Fp-dep);return[(hx+d*co+off*si)*p,p]};
  const base=c.globalAlpha;
  // soft shadow on the tooth
  {const[x1,p1]=pr(wd,0),dx=5+16*si,dy=8+14*si;c.save();c.globalAlpha=base*(.34-.08*si);c.filter=`blur(${(4+9*si).toFixed(1)}px)`;c.fillStyle='#1a0d06';c.beginPath();c.moveTo(hx+dx,-196+dy);c.lineTo(x1+dx,cy-74*p1+dy);c.lineTo(x1+dx,cy+80*p1+dy);c.lineTo(hx+dx,-50+dy);c.closePath();c.fill();c.restore()}
  const strips=(m,off,N=110)=>{const a0=m.x-hx,W=m.w,fw=m.face.width;for(let i=0;i<N;i++){const d0=a0+W*i/N,d1=a0+W*(i+1)/N,[x0,p0]=pr(d0,off),[x1,p1]=pr(d1,off),p=(p0+p1)/2,l=Math.min(x0,x1),w=Math.abs(x1-x0)+.7;if(w<.05)continue;const back=x1<x0&&m.mir;c.drawImage(back||m.face,back?fw*(N-1-i)/N:fw*i/N,0,fw/N,m.face.height,l,cy+(m.y-cy)*p,w,m.h*p)}};
  const edge=()=>{for(const k of co>0?[1,.84,.67,.5,.34,.17]:[0,.17,.34,.5,.67,.84])strips(dEdge,th*k,48)};edge();
  if(co>0)strips(dFace,0);else strips(typeof nd.dark==='function'&&nd.dark(t)||nd.dark===true?dInK:dIn,th);
 },{});
 return n}

// ------------------------------------------------------------------ the molar: cutaway behind, uncut front sheet with a window and door on top
const PULP='M-88 -72 C-98 -104 -106 -140 -98 -194 C-84 -178 -74 -164 -56 -158 C-30 -164 30 -166 56 -160 C74 -164 84 -180 100 -192 C106 -138 98 -102 90 -70 C94 -36 108 20 118 70 C130 130 136 190 133 240 C131 280 129 306 126 342 L108 342 C106 304 104 262 101 220 C97 166 88 100 74 50 C64 14 54 -20 36 -34 C14 -44 -14 -44 -36 -34 C-54 -20 -62 14 -72 50 C-84 100 -92 166 -96 220 C-98 262 -98 300 -98 342 L-115 342 C-119 300 -124 280 -127 240 C-131 190 -126 130 -116 70 C-106 20 -94 -36 -88 -72Z';
const MOLAR=G.svg(D.lowerMolar);
const facePaint=c=>{ // root surface, cervical line, grooves, cusp light
 c.fillStyle=mix('dentin','enamel',.42);c.beginPath();c.moveTo(-260,-74);c.quadraticCurveTo(0,30,260,-74);c.lineTo(260,420);c.lineTo(-260,420);c.fill();
 c.strokeStyle='rgba(150,104,52,.42)';c.lineWidth=5;c.beginPath();c.moveTo(-260,-74);c.quadraticCurveTo(0,30,260,-74);c.stroke();
 c.lineCap='round';c.strokeStyle='rgba(150,108,58,.40)';c.lineWidth=6;for(const[a,b,d,e]of[[-54,-272,-50,-232],[74,-266,66,-232]]){c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+d)/2-5,(b+e)/2,d,e);c.stroke()}
 c.fillStyle='rgba(255,255,255,.5)';for(const[x,y,a,b,r]of[[-128,-262,22,34,.5],[2,-272,26,14,0],[128,-256,20,30,-.4]]){c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()}
 c.fillStyle='rgba(120,80,36,.16)';c.beginPath();c.moveTo(-60,140);c.quadraticCurveTo(0,20,62,140);c.lineTo(46,20);c.quadraticCurveTo(0,0,-46,20);c.fill();
 c.strokeStyle='rgba(140,98,48,.20)';c.lineWidth=4;for(const x of[-104,112]){c.beginPath();c.moveTo(x,70);c.quadraticCurveTo(x*1.12,180,x*1.02,290);c.stroke()}};
const NL=[[74,-262],[58,-196],[14,-150],[-40,-116],[-66,-64],[-76,20],[-94,130],[-104,230],[-103,330],[-97,372]],NR=[[74,-262],[58,-196],[40,-146],[56,-100],[68,-50],[84,30],[104,130],[116,230],[115,330],[122,372]];
const VL=[[-86,-172],[-80,-120],[-80,-66],[-92,-2],[-109,90],[-117,180],[-117,250],[-110,330],[-117,374]],VR=[[88,-170],[82,-120],[82,-66],[96,-2],[113,80],[123,160],[129,240],[123,330],[108,374]];
const cells=(path,o={})=>{const f=track(path),n=o.n||Math.round(f.len/30);return S.dyn((c,t,nd)=>{const k=1+(nd.boost?nd.boost(t):0);for(let i=0;i<n;i++){const u=1-((i/n+t*(o.v||62)/f.len)%1),[x,y]=f(u),r=(o.r||4.6)*(.85+.3*((i*7)%5)/5)*k;if(o.max&&u<o.max(t))continue;c.globalAlpha=Math.min(1,u*8,(1-u)*10);c.fillStyle='#ffd9cc';c.beginPath();c.ellipse(x,y,r,r*.82,.6,0,7);c.fill()}},{})};
function molar({x,y,s,z=0,pulp='pulp',full=false}){
 const g=S.group({x,y,s,z}),p={};
 p.outer=S.paper(D.lowerMolar,{color:'enamel',to:mix('enamel','dentin',.28),lift:18,thick:4,res:full?1.8:1.2,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-260,-34);c.quadraticCurveTo(0,-90,260,-34);c.lineTo(260,420);c.lineTo(-260,420);c.fill()}});
 p.dentin=S.paper(D.lowerMolarDentin,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1,res:full?1.8:1.2});
 p.pulp=S.paper(PULP,{color:pulp,to:mix(pulp,'pdl',.18),lift:3,thick:0,rim:-1,res:full?1.8:1.2});
 g.add(p.outer,p.dentin,p.pulp);
 if(full){
  p.tissue=S.paper(PULP,{color:'#e28d80',to:'#d57468',lift:3,thick:0,rim:-1,res:1.8});
  p.ves=[VL,VR].map(v=>S.paper(G.strip(v,[11,13]),{color:'#b3202a',to:'#9c1822',lift:3,thick:1.5,rough:.5,res:1.8}));p.cells=[VL,VR].map(v=>cells(v));
  p.wire=[NL,NR].map(v=>S.paper(G.strip(v,7),{color:'#ffd45e',to:'#e7a825',lift:5,thick:2,rough:.3,res:1.8}));
  p.dark=S.paper(PULP,{color:'#3a1c14',to:'#2a130d',lift:3,thick:0,rim:-1,res:1.8});
  g.add(p.tissue,p.ves,p.cells,p.wire,p.dark);p.dark.hide(-1e8)}
 p.glow=S.glow({x:0,y:-122,r:210,color:'#ff5a3c',a:0});g.add(p.glow);
 p.front=S.group({px:-192});p.sheet=S.paper(G.add(MOLAR,G.svg(WIN)),{color:'enamel',to:mix('enamel','dentin',.34),lift:12,thick:7,res:full?2:1.3,paint:facePaint});
 p.door=door();p.front.add(p.sheet,p.door);g.add(p.front);g.parts=p;return g}
// goose-neck bracket with the bell, standing in the groove between the cusps
const HOOK=[[74,-258],[92,-300],[98,-352],[84,-398],[46,-418],[8,-414]];
function solo(){const g=S.group({});g.bell=bell({x:6,y:-404,s:.92});g.add(S.paper(G.strip(HOOK,[13,8]),{color:'gold2',to:'bronze',lift:8,thick:3,res:2}),S.paper(G.ellipse(74,-262,19,10),{color:'gold2',to:'bronze',lift:5,thick:3,res:2}),g.bell);return g}

// ------------------------------------------------------------------ jaw: lone molar in bone and gum, edge to edge
function jaw({x,y,s,z=-10}){const g=S.group({x,y,s,z}),ww=1500,r=rng(12),sp=[];for(let i=0;i<520;i++)sp.push([r()*2*ww-ww,60+r()*620,5+r()*13,r()]);
 const crest=[],gum=[],e=q=>Math.exp(-Math.pow(Math.abs(q)/300,2.4));for(let X=-ww;X<=ww;X+=20)crest.push([X,44-24*e(X)+7*Math.sin(X/90)]);
 g.add(S.paper([[...crest,[ww,900],[-ww,900]]],{color:'bone',to:mix('bone','marrow',.35),lift:16,thick:4,res:1,paint:c=>{for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}}));
 g.add(S.paper([G.offset(MOLAR,9)[0].map(([a,b])=>[a,Math.max(b,30)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}));
 for(let X=-ww;X<=ww;X+=14)gum.push([X,-6-56*e(X)+6*Math.sin(X/70)]);for(let X=ww;X>=-ww;X-=14)gum.push([X,70+8*Math.sin(X/60)]);
 g.gum=S.paper([gum],{color:'gum',to:mix('gum','pulp',.22),lift:12,thick:4,res:1,paint:c=>{c.strokeStyle='rgba(255,226,224,.4)';c.lineWidth=5;c.beginPath();for(let X=-ww;X<=ww;X+=14){const Y=8-56*e(X)+6*Math.sin(X/70);X===-ww?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke()}});g.add(g.gum);return g}

// ------------------------------------------------------------------ tools. cold: frosted pellet in cotton pliers (0,0 = pellet). EPT: 0,0 = metal tip
function cold(o){const g=S.group({z:40,...o});
 const arm=d=>S.paper(G.strip([[d*30,8],[d*33,-46],[d*30,-120],[d*24,-300],[d*9,-520]],[9,22]),{color:'#dfe7ee',to:'#8d9caf',lift:10,thick:3,res:1.3});
 const vap=S.dyn((c,t)=>{for(let i=0;i<7;i++){const p=(t*.42+i/7)%1,a=(i*2.4);c.globalAlpha=.26*Math.sin(p*Math.PI);c.fillStyle='#e4f1ff';c.beginPath();c.ellipse(Math.sin(a)*34+Math.sin(t*1.3+i)*10*p,24+p*92,15+p*20,10+p*12,0,0,7);c.fill()}});vap.k.rot=[{t:-1e9,d:0,a:-(o.rot||0),b:-(o.rot||0),e:E.lin}];
 const pel=S.paper(G.blob(0,0,56,54,{seed:6,amp:.07,lobes:9}),{color:'#eaf4ff',to:'#a9cdf2',lift:14,thick:6,res:1.6,rough:2.4,paint:c=>{const r=rng(4);for(let i=0;i<70;i++){const a=r()*6.28,d=Math.sqrt(r())*54;c.fillStyle=r()>.5?'rgba(255,255,255,.8)':'rgba(120,170,220,.35)';c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,2+r()*4,0,7);c.fill()}snow(c,0,0,33,'#2a63ad',6.5)}});
 g.add(vap,arm(1),pel,arm(-1),S.paper(G.rrect(-16,-560,32,60,10),{color:'#a9b8c9',lift:8,thick:3}));g.vap=vap;return g}
function ept(o){const g=S.group({z:40,...o});
 g.add(S.paper('M-60 -470 C-60 -540 -30 -590 -40 -700 L-22 -700 C-12 -590 -40 -540 -42 -470Z',{color:'#22304f',lift:8}),
  S.paper(G.svg('M-6 0 L6 0 L9 -58 L16 -124 L-16 -124 L-9 -58Z'),{color:'#eef3f8',to:'#93a3b6',lift:9,thick:3,res:1.6}),
  S.paper(G.rrect(-24,-146,48,34,8),{color:'gold',to:'gold2',lift:9,thick:3,res:1.4}),
  S.paper('M-25 -140 L25 -140 C38 -190 40 -240 40 -300 L36 -470 C34 -496 -34 -496 -36 -470 L-40 -300 C-40 -240 -38 -190 -25 -140Z',{color:'#4d83d6',to:'#1f3f82',lift:14,thick:6,res:1.6,paint:c=>{const h=c.createLinearGradient(-40,0,40,0);h.addColorStop(0,'rgba(8,16,44,.35)');h.addColorStop(.32,'rgba(220,236,255,.38)');h.addColorStop(.5,'rgba(255,255,255,0)');h.addColorStop(1,'rgba(8,16,44,.42)');c.fillStyle=h;c.fillRect(-50,-500,100,380);bolt(c,0,-262,.24,'cream');c.fillStyle='rgba(246,239,221,.9)';for(const y of[-400,-380,-360]){c.beginPath();c.roundRect(-18,y,36,7,3.5);c.fill()}}}));
 return g}
const cL=(x,y,s)=>[x-188*s-40,y-226*s],cR=(x,y,s)=>[x+186*s,y-226*s];

// ================================================================== build the persistent cast
const H1={x:540,y:1034,s:1};
const J=jaw({...H1,z:-20}),H=molar({...H1,z:0,full:true}),P=H.parts,bs=solo();H.add(bs);
P.tissue.show(1e6);[...P.ves,...P.cells,...P.wire].forEach(n=>n.show(1e6));
const C=cold({x:cL(540,1034,1)[0],y:cL(540,1034,1)[1],rot:-52}),Q=ept({x:796,y:850,rot:68});

// ------------------------------------------------------------------ b1: cold touches, bell stays still, door opens on red
const crownClip=MOLAR[0],WINP=G.svg(WIN)[0];
{const r=rng(21),ray=[];for(let i=0;i<13;i++){const a=(-78+i*13+r()*8)*Math.PI/180;ray.push({a,l:70+r()*110,b:[...Array(4)].map((_,k)=>[.3+k*.18,(r()>.5?1:-1),16+r()*18])})}
 const fr=S.dyn((c,t)=>{const g0=E.out(clamp((t+.5)/2.6)),mel=1-clamp((t-T0('b2')+.2)/.5);if(mel<=0)return;c.save();tracep(c,[crownClip,WINP]);c.clip('evenodd');c.beginPath();c.rect(-260,-340,520,300);c.clip();const R=50+185*g0,gr=c.createRadialGradient(-192,-226,8,-192,-226,R);gr.addColorStop(0,'rgba(214,234,255,.96)');gr.addColorStop(.55,'rgba(176,212,246,.72)');gr.addColorStop(.86,'rgba(176,212,246,.34)');gr.addColorStop(1,'rgba(176,212,246,0)');c.globalAlpha*=mel;c.fillStyle=gr;c.fillRect(-260,-340,520,300);
  c.strokeStyle='rgba(255,255,255,.95)';c.lineCap='round';for(const q of ray){const L=q.l*g0,X=-192,Y=-226,dx=Math.cos(q.a),dy=Math.sin(q.a);c.lineWidth=3.4;c.beginPath();c.moveTo(X+dx*30,Y+dy*30);c.lineTo(X+dx*(30+L),Y+dy*(30+L));c.stroke();c.lineWidth=2.4;for(const[u,d,l]of q.b){const m=clamp((g0-u)/.2);if(m<=0)continue;const bx=X+dx*(30+L*u),by=Y+dy*(30+L*u),a=q.a+d*1.0;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+Math.cos(a)*l*m,by+Math.sin(a)*l*m);c.stroke()}}c.restore()});
 P.front.add(fr);P.front.kids.splice(1,0,P.front.kids.pop());}
// blood: wells over the sill and runs down the front
const bled=at('b1','bled');
{const bl=S.dyn((c,t)=>{const u=E.io(clamp((t-bled+.22)/.85)),out=1-clamp((t-T0('b3'))/.3);if(u<=0||out<=0)return;c.globalAlpha*=out;const x=30,y=-48+92*u;c.fillStyle='rgba(40,8,4,.28)';c.beginPath();c.ellipse(x+5,y+9,14,17,0,0,7);c.fill();const w=Math.min(1,u*3),g=c.createLinearGradient(0,-64,0,y+19);g.addColorStop(0,'rgba(196,58,50,0)');g.addColorStop(.12,'#c43a32');g.addColorStop(.6,'#c5332d');g.addColorStop(1,'#9c211e');c.fillStyle=g;
 // one spill: it wells up from the pulp, folds over the lip of the window and runs down into a bead
 c.beginPath();c.moveTo(x-54*w,-66);c.bezierCurveTo(x-34*w,-56,x-13,-54,x-6,-30);c.lineTo(x-5,Math.max(-30,y-14));c.bezierCurveTo(x-20,y+4,x-15,y+19,x,y+19);c.bezierCurveTo(x+15,y+19,x+20,y+4,x+5,Math.max(-30,y-14));c.lineTo(x+6,-30);c.bezierCurveTo(x+13,-54,x+34*w,-56,x+54*w,-66);c.closePath();c.fill();c.fillStyle='rgba(255,220,210,.75)';c.beginPath();c.ellipse(x-6,y+3,3.5,6,.3,0,7);c.fill()});
 P.front.add(bl);P.front.kids.splice(P.front.kids.length-2,0,P.front.kids.pop());}
C.to(-.4,{x:'-=26',y:'-=10'},0).to(-.4,{x:'+=26',y:'+=10'},.9,'spring').to(at('b1','cold')-.1,{x:'+=9',y:'+=3'},.25,'out').to(at('b1','cold')+.3,{x:'-=9',y:'-=3'},.5,'io');
Q.from(-1,{x:'+=160',y:'-=100'},1.5,'soft').to(1.2,{x:'+=14',y:'-=8'},1.2,'sine').to(2.4,{x:'-=14',y:'+=8'},1.2,'sine');
bs.bell.nudge(at('b1','respond')-.75,4.5);
const nr=S.tag('No response',{x:800,y:676,size:34,color:'steel',z:60});nr.from(at('b1','respond')-.05,{s:.5,a:0},.4,'back').exit(T0('b2')-.15,{a:0,y:'-=20'},.25);S.sfx(at('b1','respond')-.05,'pop',.5);
const tOpen=at('b1','pulp')-.12;
P.door.to(tOpen,{m:122},Math.max(.7,bled-tOpen+.15),'soft').sfx(tOpen,'whoosh',.6);
P.glow.to(tOpen+.1,{a:.34},.6,'out').to(tOpen+1.0,{a:.2},1,'sine');
S.cam.to(.2,{s:1.07,y:-26},2.0,'sine').to(tOpen-.1,{s:1.2,y:-62},1.5,'io');
S.sfx(bled,'drop',.6);

// ------------------------------------------------------------------ b2: pull back. one of five like it
const t2=T0('b2'),SH=1128;
S.cam.to(t2-.15,{s:1,y:0},1.1,'io');
const shelf=S.paper(G.rect(-300,0,1680,900),{x:0,y:SH,color:'#1d3258',to:'#14213f',z:-30,lift:-0+18,thick:6,px:0,py:0,paint:c=>{c.fillStyle='rgba(242,191,71,.9)';c.fillRect(-300,0,1680,7)}});
shelf.from(t2,{y:'+=700'},.9,'soft').sfx(t2,'slide',.6);
J.to(t2-.1,{y:'+=1000'},.75,'in').hide(t2+.65);
const yOn=(s,sh=SH)=>sh-340*s;
H.to(t2,{s:.5,y:yOn(.5)},1.0,'io');
Q.to(t2-.1,{rot:56},.6).to(t2-.1,{x:'+=420',y:'-=280'},.6,'in');
P.glow.to(t2,{a:.16},.5);
const one=at('b2','one'),five=at('b2','five'),vit2=at('b2','still')+.12,this2=at('b2','this');
// the same cold pellet visits all five, and every bell stays still
const ab=at('b2','about'),TX=[-2,-1,0,1,2].map(k=>540+k*199-34),hop=(ab-.15-(t2+.95))/5;
P.door.to(t2,{m:103},.7,'io');
C.to(t2,{x:TX[0]-70,y:yOn(.5)-300,s:.62,rot:-24},.85,'io');C.vap.to(t2,{rot:24},.85,'io');
TX.forEach((x,i)=>{const u=t2+.95+i*hop;C.to(u-hop*.42,{x},hop*.42,'io').to(u-hop*.2,{y:yOn(.5)-168},hop*.2,'in').to(u+hop*.12,{y:yOn(.5)-232},hop*.3,'out');S.sfx(u,'tap',.35)});
C.to(ab-.1,{x:'+=560',y:'-=420'},.6,'in');
const side=[-2,-1,1,2].map((k,i)=>{const m=molar({x:540+k*199,y:yOn(.5),s:.5,z:-4,pulp:'#33180f'}),b=solo();m.add(b);m.parts.door.dark=true;m.from(t2+.25+i*.09,{x:k<0?'-=620':'+=620',rot:k<0?-14:14},1.0,'soft');
 const td=lerp(one,five+.25,i/3)-.1;m.parts.door.to(td,{m:103},.5,'soft').sfx(td,'tap',.5);b.bell.nudge(t2+.95+[0,1,3,4][i]*hop,3.5);
 m.to(vit2-.15,{s:.4,y:yOn(.4),x:540+(k<0?-1:1)*(Math.abs(k)===1?282:440)},.6,'io');m.parts.shadeAt=vit2;for(const n of[m.parts.sheet,m.parts.outer])n.to(this2-.1,{shade:.34},.5);
 m.exit(T0('b3')-.1,{x:k<0?'-=700':'+=700',rot:k<0?-10:10},.55,'in');return m});
bs.bell.nudge(this2,3);P.glow.to(this2-.1,{a:.3},.3);
H.to(vit2-.15,{s:.7,y:yOn(.7)},.7,'back');S.sfx(vit2-.15,'whoosh',.5);
const n15=S.text('1 in 5',{x:540,y:1232,size:158,color:'yellow',z:20});n15.from(one-.1,{y:'+=120',a:0},.5,'back').exit(T0('b3')-.2,{y:'+=140',a:0},.3);S.sfx(one-.1,'pop',.5);

// ------------------------------------------------------------------ b3: two podiums on one zero baseline
const t3=T0('b3'),Z0=1292,PX=4.9,xA=212,xB=868,bw=290;
shelf.to(t3,{y:Z0},.8,'io');H.to(t3,{s:.7,y:yOn(.7,Z0)},.8,'io');
P.door.to(t3-.05,{m:0},.5,'io').sfx(t3+.35,'tap',.6);P.glow.to(t3,{a:0},.3);
const meta=at('b3','meta-analysis'),evn=at('b3','even'),blk=[[xA,'Cold',84,'#cfe4fb'],[xB,'EPT',82,'#5b8fdf']].map(([x,l,v,c],i)=>{const h=v*PX,n=S.paper(G.rrect(-bw/2,-h,bw,h,14),{x,y:Z0,z:10,color:c,to:mix(c,'night',.12),lift:16,thick:5,rough:.5,px:0,py:0,res:1.4,paint:q=>{q.globalAlpha=.5;if(i)bolt(q,0,-104,.42,mix(c,'night',.38));else snow(q,0,-104,68,mix(c,'blue',.42),14);q.globalAlpha=1;q.fillStyle=PAL.night;q.textBaseline='alphabetic';q.textAlign='center';q.font=font(46,700);q.fillText(l,0,-h+74);q.textAlign='left';q.font=font(140,700);const a=measure(''+v,140,700),b=measure('%',76,700)+4;q.fillText(v,-(a+b)/2,-h+206);q.font=font(76,700);q.fillText('%',-(a+b)/2+a+4,-h+206)}});n.from(meta-.1+i*.12,{y:'+=460'},.8,'soft').sfx(meta-.1+i*.12,'slide',.6);return n});
// the tools stand on the podiums as they rise. they wait just above the shelf line until then
const top=v=>Z0-v*PX;
C.set(t3-.05,{x:-260,y:top(84)-190,rot:-46,s:1}).to(t3+.1,{x:xA,y:Z0-58},.8,'soft').to(meta-.1,{y:top(84)-56},.8,'soft');C.vap.set(t3,{rot:46});
const e3=at('b3','EPT')-.15;Q.set(t3-.05,{x:1330,y:top(82)-240,rot:46}).to(e3,{x:xB,y:Z0-2},.75,'soft').to(meta+.02,{y:top(82)-2},.8,'soft').sfx(e3,'whoosh',.5);
// low quality evidence: the podiums are a little shaky
const lq=at('b3','low-quality'),shake=(t,p)=>{const u=t-lq+.05;return u<0||u>1.3?0:1.5*Math.sin(u*17+p)*Math.exp(-u*2.2)};
osc(blk[0],'rot',t=>shake(t,0));osc(blk[1],'rot',t=>-shake(t,.7));osc(C,'x',t=>shake(t,0)*7);osc(Q,'x',t=>-shake(t,.7)*7);S.sfx(lq,'thud',.4);
const acc=S.tag('Overall accuracy',{x:540,y:688,size:38,color:'cream',z:50});acc.from(at('b3','scored')-.1,{s:.5,a:0},.4,'back');
const lev=S.dyn((c,t)=>{const p=E.out(clamp((t-evn+.2)/.6));if(p<=0)return;const y=top(84),x0=xA-bw/2,x1=lerp(x0,xB+bw/2+14,p);c.strokeStyle=PAL.yellow;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()},{z:14});lev.show(evn-.3).hide(T0('b4')-.05);S.sfx(evn-.2,'tick',.6);
bs.bell.nudge(t3+.5,3);

// ------------------------------------------------------------------ b4: podiums turn into two cards of 100 necrotic teeth
const t4=T0('b4');
blk.forEach((n,i)=>n.exit(t4-.2+i*.06,{sx:0,y:'-=20'},.22,'in'));acc.exit(t4-.2,{a:0,y:'-=30'},.25);shelf.to(t4-.1,{y:'+=500'},.6,'in');shelf.t1=t4+.6;H.to(t4-.1,{y:'+=1000'},.6,'in');
C.to(t4-.15,{x:'-=460',y:'-=230'},.45,'in');Q.to(t4-.15,{x:'+=420',y:'-=300'},.45,'in');
const mG=spr(D.mini,{color:'#f0b02f',to:'#d58d15',thick:7,lift:0,res:1.1,seed:3}),mD=spr(D.mini,{color:'#4b2a1f',to:'#35190f',thick:7,lift:0,res:1.1,seed:3}),CW=478,CH=690,CY=968;
// each sweep finishes and holds before the cards turn over to the vital side
const t72=at('b4','72%'),stu4=at('b4','studies'),vital4=Math.min(Math.max(at('b4','vital')+.1,t72+1.25),stu4+.1),cards=[['snow','Cold',87,at('b4','87%'),285,at('b4','87%')-.05,.95],['bolt','EPT',72,t72,795,at('b4','EPT')-.02,t72+.12-at('b4','EPT')]].map(([ic,nm,n,tw,x,sw,sd],ci)=>{const done=sw+sd+.2;
 const f=S.group({x,y:CY,z:0}),b=S.group({x,y:CY,z:0}),head=c=>{if(ic==='snow')snow(c,-184,-283,33,'#2a63ad',7);else bolt(c,-184,-283,.21,'#2a54a0');c.fillStyle=PAL.night;c.font=font(52,700);c.textAlign='left';c.textBaseline='alphabetic';c.fillText(nm,-134,-264)};
 const base=paint=>S.paper(G.rrect(-CW/2,-CH/2,CW,CH,30),{color:'#fbf5e6',to:'#eadfc6',lift:24,thick:6,rough:.5,px:0,py:0,res:1.2,paint});
 const front=base(c=>{head(c);c.fillStyle='rgba(20,27,44,.14)';c.fillRect(-208,-222,416,3)});
 const teeth=S.dyn((c,t)=>{for(let i=0;i<100;i++){const X=(i%10-4.5)*42.5,Y=-186+Math.floor(i/10)*46.5,ti=sw+i/n*sd,d=i<n?clamp((t-ti)/.22):0,pop=i<n?1+.3*Math.sin(Math.PI*d):1+(t>done?.10*Math.max(0,Math.sin((t-done)*9+i)):0),en=E.back(clamp((t-t4-.32-(i%10+Math.floor(i/10))*.018)/.3));if(en<=0)continue;c.save();c.translate(X,Y);c.scale(.335*pop*en,.335*pop*en);if(i>=n&&t>done)c.rotate(.13*Math.sin((t-done)*9+i));put(c,d>.5?mD:mG);c.restore()}});
 const num=S.text(n+'%',{x:118,y:-281,size:108,color:'#8a3a12',lift:4,thick:1});num.from(tw-.1,{s:.4,a:0},.45,'back');
 const lg=S.group({x:0,y:312}),miss=100-n;lg.add(S.dyn(c=>{c.save();c.translate(-168,-4);c.scale(.36,.36);put(c,mG);c.restore();c.fillStyle=PAL.night;c.font=font(36,600);c.textBaseline='alphabetic';c.textAlign='left';c.fillText(miss+' still responded',-134,9)}));lg.from(done-.05,{a:0,y:'+=16'},.35,'out');
 f.add(front,teeth,num,lg);f.k.flip=[{t:-1e9,d:0,a:0,b:0,e:E.lin}];f.from(t4-.02+ci*.06,{flip:-88,s:.8},.5,'soft').sfx(t4+ci*.06,'flip',.6);
 f.to(vital4-.38,{flip:90},.22,'in');f.t1=vital4-.16;
 // back of the card: one vital tooth with its door open
 const back=base(head),mt=molar({x:24,y:46,s:.8,pulp:'pulp'});mt.parts.door.set(-1,{m:122});mt.parts.glow.set(-1,{a:.12});b.add(back,mt);b.from(vital4-.16,{flip:-90},.32,'soft').sfx(vital4-.3,'flip',.6);
 b.exit(T0('b5')-.12,{x:ci?'+=640':'-=640',rot:ci?8:-8},.5,'in');return{f,b,num}});
// the rosette cannot decide
const dis=at('b4','disagree');
{const ro=S.group({x:540,y:1168,z:60,s:.84});ro.add(S.paper('M-44 40 L-70 178 L-36 156 L-12 186 L0 60Z',{color:'gold2',to:'bronze',lift:10,thick:3}),S.paper('M44 40 L70 178 L36 156 L12 186 L0 60Z',{color:'gold2',to:'bronze',lift:10,thick:3}),S.paper(G.star(0,0,82,100,18),{color:'gold',to:'gold2',lift:16,thick:5,res:1.5}),S.paper(G.ellipse(0,0,62),{color:'cream',lift:6,thick:3,res:1.5}),S.paper(G.star(0,0,17,42,5),{color:'gold2',lift:2,thick:1,res:1.5}));
 ro.from(vital4+.1,{y:'+=260',a:0},.4,'back').to(dis-.2,{x:815,rot:14},.36,'io').to(dis+.2,{x:308,rot:-14},.4,'io').to(dis+.62,{x:540,rot:0},.42,'back').exit(T0('b5')-.1,{y:'+=300',a:0},.4);S.sfx(dis-.1,'slide',.5).sfx(dis+.3,'slide',.5)}

// ------------------------------------------------------------------ b5: front sheet off. gold wire = nerve, red ribbon = blood
const t5=T0('b5'),H5={x:540,y:992,s:.9};
J.t1=1e9;const J5=jaw({...H5,z:-20});J5.from(t5-.05,{y:'+=1000'},.9,'soft');
H.set(t5-.1,{x:H5.x,y:H5.y+1000,s:H5.s}).to(t5-.05,{y:H5.y},.9,'soft').sfx(t5,'slide',.6);
bs.bell.nudge(t5+.75,5);
const prv=at('b5','prove');
[P.tissue,...P.ves,...P.cells,...P.wire].forEach(n=>n.show(prv-.25));
P.front.to(prv-.2,{flip:90,x:'-=30'},.62,'in').set(prv+.45,{a:0});S.sfx(prv-.15,'flip',.7);
const tst=at('b5','tests'),ask=at('b5','ask'),nrv=at('b5','nerve'),neither=at('b5','neither'),bld=at('b5','blood');
{const[a,b]=cL(H5.x,H5.y,H5.s),[c,d]=cR(H5.x,H5.y,H5.s);C.set(t5,{x:a-420,y:b-240,rot:-52});C.vap.set(t5,{rot:52});C.to(tst-.35,{x:a,y:b},.6,'soft').to(neither-.05,{x:'-=440',y:'-=260'},.8,'io');Q.set(t5,{x:c+420,y:d-280,rot:56}).to(tst-.25,{x:c,y:d},.6,'soft').to(neither-.05,{x:'+=460',y:'-=300'},.8,'io');S.sfx(tst+.15,'tap',.5).sfx(tst+.25,'tap',.5)}
// the signal: a bright run of light along the gold wire only
const bead=(path,t0,d)=>{const f=track(path);const n=S.dyn((c,t)=>{const u=(t-t0)/d;if(u<0||u>1.25)return;c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='screen';for(const[w,a]of[[34,.10],[22,.2],[13,.5]]){c.strokeStyle=`rgba(255,214,110,${a})`;c.lineWidth=w;c.beginPath();let on=0;for(let k=0;k<=16;k++){const v=u-.24*(1-k/16);if(v<0||v>1)continue;const[x,y]=f(v);on++?c.lineTo(x,y):c.moveTo(x,y)}if(on>1)c.stroke()}c.globalCompositeOperation='source-over';if(u<=1){const[x,y]=f(u);c.fillStyle='#fffbe6';c.beginPath();c.arc(x,y,8.5,0,7);c.fill()}});return n};
const BL=[[-186,-222],[-140,-196],[-92,-160],[-60,-120],...NL.slice(4)],BR=[[186,-222],[140,-190],[100,-150],[74,-104],...NR.slice(4)];
for(const t of[ask-.05,ask+.55,ask+1.15])H.add(bead(BL,t,.95),bead(BR,t+.08,.95));
bs.bell.ring(nrv-.1,Math.max(1.2,bld-nrv),20);
S.callout('Nerve',{x:182,y:1010,tx:H5.x-90*H5.s,ty:H5.y+58*H5.s,r:20,t0:nrv-.05,t1:T0('b6')-.25,size:38});
S.callout('Blood supply',{x:226,y:1196,tx:H5.x-117*H5.s,ty:H5.y+212*H5.s,r:20,t0:bld-.05,t1:T0('b6')-.25,size:38,color:'red',ink:'night'});
P.cells.forEach(n=>n.boost=t=>.55*clamp((t-bld)/.5)*(t<T0('b6')?1:0));
S.cam.to(neither-.1,{s:1.38,x:-150,y:120},1.5,'io');

// ------------------------------------------------------------------ b6: an upper front tooth after a knock
const t6=T0('b6');S.cam.to(t6-.25,{s:1,x:0,y:0},.8,'io');
J5.exit(t6-.28,{y:'+=1000'},.55,'in');H.to(t6-.28,{y:'+=1000'},.55,'in');
bs.t1=t6+.5;
const U=s=>G.tf(typeof s==='string'?G.svg(s):s,{sy:-1}),INC=G.svg(D.incisor),IP='M-34 -70 C-42 -110 -50 -160 -52 -212 C-36 -196 -16 -202 0 -208 C16 -202 36 -196 52 -212 C50 -160 42 -110 34 -70 C36 10 32 110 24 190 C18 240 11 280 7 332 L-11 332 C-16 280 -24 230 -30 150 C-35 80 -36 0 -34 -70Z';
const MX=S.group({x:540,y:974,z:-20}),MY=974;
{const ww=900,r=rng(31),sp=[];for(let i=0;i<360;i++)sp.push([r()*2*ww-ww,-40-r()*560,5+r()*13,r()]);const cr=[];for(let X=-ww;X<=ww;X+=20)cr.push([X,-34+7*Math.sin(X/80)]);
 MX.add(S.paper([[...cr,[ww,-760],[-ww,-760]]],{color:'bone',to:mix('bone','marrow',.3),lift:16,thick:4,res:1,paint:c=>{for(const[X,Y,R,k]of sp){c.fillStyle=k>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,R*(.8+k*.7),R*(1.1-k*.4),k*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+k*.5),R*.45,k*3,0,7);c.fill()}}}));}
MX.from(t6-.1,{y:'-=1100'},.95,'soft').sfx(t6,'slide',.6);
const sock=()=>S.paper([G.offset(U(INC),9)[0].map(([a,b])=>[a,Math.min(b,-20)])],{color:'pdl',lift:0,thick:0,rim:0,rough:.6,shadow:0}),so1=sock(),so2=sock();so2.k.x=[{t:-1e9,d:0,a:900,b:900,e:E.lin}];MX.add(so1,so2);
{const ww=900,q=[];for(let X=-ww;X<=ww;X+=14)q.push([X,64+9*Math.sin(X/75)]);for(let X=ww;X>=-ww;X-=14)q.push([X,-62+8*Math.sin(X/60)]);MX.add(S.paper([q],{color:'gum',to:mix('gum','pulp',.2),lift:12,thick:4,res:1,paint:c=>{c.strokeStyle='rgba(255,226,224,.38)';c.lineWidth=5;c.beginPath();for(let X=-ww;X<=ww;X+=14){const Y=48+9*Math.sin(X/75);X===-ww?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke()}}))}
function incisor(d,x){ // d = side the bell hangs on
 const g=S.group({x,y:0,py:-90}),p={},f=pts=>pts.map(([a,b])=>[a*d,b]);
 p.outer=S.paper(U(D.incisor),{color:'enamel',to:mix('enamel','dentin',.2),lift:18,thick:5,res:1.6,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-200,38);c.quadraticCurveTo(0,86,200,38);c.lineTo(200,-420);c.lineTo(-200,-420);c.fill()}});
 p.dentin=S.paper(U(D.incisorDentin),{color:'dentin',to:mix('dentin','marrow',.25),lift:2,thick:0,rim:-1,res:1.6});
 p.pulp=S.paper(U(IP),{color:'#d57468',to:'#e28d80',lift:3,thick:0,rim:-1,res:1.6});
 const V=f([[-24,190],[-20,120],[-22,30],[-19,-70],[-14,-170],[-6,-250],[-4,-330],[-10,-366]]),N=f([[92,96],[58,94],[28,72],[14,26],[12,-30],[10,-110],[6,-200],[2,-270],[1,-330],[8,-366]]);
 p.ves=S.paper(G.strip(V,[13,11]),{color:'#a81b25',to:'#b3202a',lift:3,thick:1.5,rough:.5,res:1.8});p.cells=cells(V,{r:5,v:70});
 p.wire=S.paper(G.strip(N,8),{color:'#ffd45e',to:'#e7a825',lift:5,thick:2,rough:.3,res:1.8});p.gray=S.paper(G.strip([...N].reverse(),8.6),{color:'#8f979f',to:'#70777f',lift:2,thick:1,rough:.3,res:1.8,along:[...N].reverse(),alongW:40});p.gray.set(-1,{reveal:0});
 const ns=spr(U(IP),{color:'#3a1c14',to:'#2a130d',thick:0,rim:0,res:1.6});p.necr=S.dyn((c,t,nd)=>{const w=nd.get('v',t);if(w<=0)return;const y=214-w*546;c.save();c.beginPath();c.moveTo(-90,260);for(let X=-90;X<=90;X+=6)c.lineTo(X,y+9*Math.sin(X/11+t*.8)+7*Math.sin(X/5.3-t*.5));c.lineTo(90,260);c.closePath();c.clip();put(c,ns);c.restore()});p.necr.set(-1,{v:0});
 g.add(p.outer,p.dentin,p.pulp,p.ves,p.cells,p.wire,p.gray,p.necr);
 const br=S.group({}),BX=212*d;p.bell=bell({x:BX,y:106,s:.95});br.add(S.paper(G.strip([[88*d,96],[140*d,82],[196*d,84],[BX+4*d,100]],[13,9]),{color:'gold2',to:'bronze',lift:9,thick:3,res:1.6}),S.paper(G.ellipse(90*d,96,10,18),{color:'gold2',to:'bronze',lift:5,thick:3,res:1.6}),p.bell);g.add(br);g.br=br;g.parts=p;return g}
const I1=incisor(-1,0),I2=incisor(1,900);MX.add(I2,I1);
const tr=at('b6','trauma'),sil=at('b6','silent'),stay=at('b6','stay'),mon=at('b6','months'),bl6=at('b6','blood'),flo=at('b6','flowing');
{const ball=S.group({x:718,y:MY+232,z:50,order:44});ball.add(S.paper(G.ellipse(0,0,78),{color:'#fbf6ea',to:'#dccdb0',lift:22,thick:6,res:1.5,paint:c=>{c.strokeStyle='#c74a42';c.lineWidth=5;c.lineCap='round';for(const d of[-1,1]){c.beginPath();c.arc(d*92,0,62,0,7);c.stroke();for(let a=-60;a<=60;a+=17){const q=(a+(d<0?0:180))*Math.PI/180,x=d*92+Math.cos(q)*62,y=Math.sin(q)*62;c.beginPath();c.moveTo(x-8*Math.cos(q)-5*Math.sin(q),y-8*Math.sin(q)+5*Math.cos(q));c.lineTo(x+9*Math.cos(q)-5*Math.sin(q),y+9*Math.sin(q)+5*Math.cos(q));c.stroke()}}}}));
 ball.from(tr-.42,{x:1240,y:MY-90,rot:-300},.42,'lin').to(tr,{x:930,rot:260},.55,'out').to(tr,{y:MY+150},.22,'out').to(tr+.22,{y:MY+900,x:1010},.6,'in');ball.t1=tr+.85;S.sfx(tr,'thud',1);
 const st=S.dyn((c,t)=>{const u=(t-tr)/.32;if(u<0||u>1)return;c.strokeStyle='#fff3cf';c.lineCap='round';c.lineWidth=9*(1-u);for(let i=0;i<9;i++){const a=i/9*6.283+.2;c.beginPath();c.moveTo(Math.cos(a)*(18+60*u),Math.sin(a)*(18+60*u));c.lineTo(Math.cos(a)*(34+110*u),Math.sin(a)*(34+110*u));c.stroke()}},{x:642,y:MY+232,z:52})}
const rock=t=>{const u=t-tr;return u<0||u>1.6?0:9*Math.exp(-u*3.4)*Math.sin(u*15)};osc(I1,'rot',rock);osc(so1,'rot',t=>rock(t)*.25);
I1.parts.bell.nudge(tr,8);
I1.parts.gray.to(sil-.25,{reveal:1},.75,'io');S.sfx(sil-.2,'slide',.4);
S.callout('Nerve silent',{x:196,y:752,tx:540-8,ty:MY-150,r:18,t0:sil,t1:T0('b7')-.3,size:36,color:'steel'});
S.callout('Blood flows',{x:868,y:1150,tx:540+22,ty:MY+146,r:18,t0:bl6-.05,t1:T0('b7')-.3,size:36,color:'red',ink:'night'});
const cal=K.calendar(S,{x:862,y:836,s:.78,label:'1',sub:'DAY'});MX.add(cal);cal.k.x[0].a=cal.k.x[0].b=862-540;cal.k.y[0].a=cal.k.y[0].b=836-MY;
cal.from(tr+.35,{s:.2,rot:20},.5,'back').to(stay-.05,{rot:-2},.3);cal.page(stay-.15,'28','DAYS',.32);cal.page(mon-.12,'2','MONTHS',.32);
I1.parts.cells.boost=t=>.5*clamp((t-bl6)/.4);I1.parts.ves.to(bl6,{sx:1.16},.4,'back');

// ------------------------------------------------------------------ b7: silent against responding, then retest
const t7=T0('b7'),X7=128;
for(const n of[I1,so1])n.to(t7-.1,{x:-X7},.8,'io');for(const n of[I2,so2])n.to(t7+.05,{x:X7},.9,'soft');S.sfx(t7,'slide',.5);
cal.to(t7-.1,{x:346,y:-222,s:.6},.8,'io');cal.page(t7+.55,'1','VISIT',.3);
const sl7=at('b7','silent'),fst=at('b7','first'),nec=at('b7','necrotic'),mor=at('b7','more'),kee=at('b7','Keep'),ret=at('b7','retesting');
const pr1=ept({x:540-X7-96,y:MY+268,rot:-99}),pr2=ept({x:540+X7+96,y:MY+268,rot:99});
pr1.from(sl7-.65,{x:'-=560'},.6,'soft').to(nec-.25,{x:'-=560'},.5,'in');pr2.from(sl7-.65,{x:'+=560'},.6,'soft').exit(nec-.25,{x:'+=560'},.5,'in');S.sfx(sl7-.1,'tap',.6);
I2.parts.bell.ring(sl7-.05,Math.max(1.4,nec-sl7+.25),21);I1.parts.bell.nudge(sl7-.05,2.5);
I1.parts.necr.to(nec-.2,{v:.47},.9,'out').sfx(nec-.2,'slide',.5);
I1.parts.cells.boost=t=>.5*clamp((t-bl6)/.4)*(1-clamp((t-t7)/.4));
const risk=S.tag('Higher risk',{x:208,y:742,size:40,color:'orange',z:60});risk.from(nec+.1,{s:.5,a:0},.4,'back').exit(kee-.15,{a:0,x:'-=60'},.25);
for(const n of[I2,so2])n.to(kee-.12,{x:900},.55,'in');for(const n of[I1,so1])n.to(kee-.1,{x:0},.7,'io');
pr1.to(kee,{x:540-98},.55,'soft');
const c7=cold({x:540+148,y:MY+252,rot:84});c7.vap.set(-1,{rot:-84});c7.from(kee+.02,{x:'+=620',y:'+=40'},.6,'soft');S.sfx(ret,'tap',.6);
cal.page(kee+.05,'2','VISIT',.3);cal.page(ret+.12,'3','VISIT',.3);
I1.parts.bell.nudge(ret+.1,3);

// ------------------------------------------------------------------ b8: a big door under three bells, then a coin
const t8=T0('b8'),H8={x:540,y:1290,s:1.9};
MX.exit(t8-.15,{y:'-=1150'},.6,'in');pr1.exit(t8-.2,{x:'-=520'},.4,'in');c7.exit(t8-.2,{x:'+=560'},.4,'in');
P.front.set(t8-.3,{a:1,flip:0,x:0});[P.tissue,...P.ves,...P.cells,...P.wire].forEach(n=>n.hide(t8-.3));
H.set(t8-.15,{...H8,y:H8.y+900}).to(t8-.1,{y:H8.y},.95,'soft').sfx(t8,'slide',.6);
const three=at('b8','three'),agr=at('b8','agreed'),usu=at('b8','usually'),rgt=at('b8','right'),mix8=at('b8','Mixed'),nea=at('b8','nearly'),flp=at('b8','flip');
const R=S.group({x:540,y:640,z:20}),rb=['snow','snow','bolt'].map((ic,i)=>bell({x:(i-1)*262,y:10,s:1.14,icon:ic}));
R.add(S.paper(G.rrect(-396,-14,792,18,9),{color:'gold2',to:'bronze',lift:10,thick:4}),rb);
R.from(t8+.1,{y:'-=420'},.8,'back').sfx(t8+.3,'whoosh',.4);rb.forEach((b,i)=>b.nudge(t8+.55+i*.07,7));
rb.forEach((b,i)=>b.nudge(three-.1+i*.16,8));
rb.forEach((b,i)=>b.ring(agr-.3+i*.05,Math.max(.8,usu-agr+.35),20));
const word=(s,c,z)=>S.text(s,{x:0,y:-108,size:z,color:c,lift:3,thick:1,res:3}),wV=word('Vital','white',56),wN=word('Necrotic','#f3dcc2',41);
H.add(wV,wN);{const k=H.kids;for(const w of[wV,wN]){k.splice(k.indexOf(w),1);k.splice(k.indexOf(P.front),0,w)}}
P.door.to(agr-.25,{m:118},.38,'out').to(usu-.02,{m:0},.24,'in').to(rgt-.28,{m:118},.38,'out').to(mix8-.32,{m:0},.24,'in');S.sfx(agr-.2,'whoosh',.5).sfx(usu+.2,'tap',.6).sfx(rgt-.25,'whoosh',.5).sfx(mix8-.1,'tap',.6);
wV.show(agr-.3).hide(usu+.22);wN.show(usu+.22).hide(mix8-.05);P.glow.to(agr-.2,{a:.2},.3).to(usu,{a:0},.2);
P.dark.t0=usu+.22;P.dark.t1=mix8-.05;P.door.dark=t=>t>usu+.22&&t<mix8;
rb[2].ring(mix8-.1,Math.max(1.6,flp-mix8+.5),20);
// the coin: door -> spinning red and dark -> a disc split exactly 54 to 46
const CR=264,cCol=['#c74a42','#3a1c14'],a0=180-.54*180,a1=180+.54*180,
 disc=(col,o={})=>spr(G.ellipse(0,0,CR),{color:col,to:mix(col,'night',.22),thick:0,res:1.3,rough:.6,seed:55,...o}),fR=disc(cCol[0]),fD=disc(cCol[1]),
 fS=disc(cCol[0],{paint:c=>{const rad=d=>d*Math.PI/180;c.fillStyle=cCol[1];c.beginPath();c.moveTo(0,0);c.arc(0,0,CR+20,rad(a1-360),rad(a0));c.closePath();c.fill();c.strokeStyle='rgba(246,239,221,.95)';c.lineWidth=6;c.beginPath();for(const a of[a0,a1]){c.moveTo(0,0);c.lineTo(Math.cos(rad(a))*(CR+20),Math.sin(rad(a))*(CR+20))}c.stroke();
  c.fillStyle=PAL.white;c.textAlign='center';c.textBaseline='alphabetic';const num=(n,x,y)=>{c.font=font(114,700);const w=measure(n,114,700,-3.6),u=measure('%',62,700);c.textAlign='left';c.fillText(n,x-(w+u)/2,y);c.font=font(62,700);c.fillText('%',x-(w+u)/2+w+6,y);c.textAlign='center'};num('54',-130,12);num('46',133,12);c.font=font(46,600);c.fillText('vital',-130,72);c.fillText('necrotic',133,72);
  c.strokeStyle='rgba(242,191,71,.95)';c.lineWidth=12;c.beginPath();c.arc(0,0,CR-5,0,7);c.stroke()}}),
 rimOn=m=>{const q=createCanvas(m.face.width,m.face.height),x=q.getContext('2d');x.drawImage(m.face,0,0);const k=m.face.width/m.w;x.scale(k,k);x.translate(-m.x,-m.y);x.strokeStyle='rgba(242,191,71,.95)';x.lineWidth=12;x.beginPath();x.arc(0,0,CR-5,0,7);x.stroke();return{...m,face:q}},gR=rimOn(fR),gD=rimOn(fD);
const H9={x:318,y:1010,s:.88},tc0=mix8-.08,tc1=nea+.12,t9=T0('b9'),cold9=at('b9','cold'),tb0=cold9-.62,tb1=cold9-.12;
const coin=S.dyn((c,t)=>{const u=clamp((t-tc0)/(tc1-tc0)),v=clamp((t-tb0)/(tb1-tb0)),land=clamp((t-tc1)/.5);let ph=E.out(u)*900,size=lerp(H8.s*100/CR,1,E.soft(clamp(u*1.5))),up=Math.sin(Math.PI*Math.min(1,u*1.05))*-46;
  const wob=land<1&&u>=1?1-.05*Math.exp(-land*4)*Math.cos(land*16):1;if(v>0){ph=900+180*E.in(v);size=1-.62*E.in(v)}
  const q=ph*Math.PI/180,co=Math.cos(q),face=Math.round(ph/180),m=face===0?null:v>0&&face>5?null:face>=5?fS:face%2?gR:gD,sx=Math.max(.012,Math.abs(co))*size*wob;
  c.save();c.translate(0,up);c.save();c.globalAlpha=.42;c.filter='blur(16px)';c.fillStyle='#0a0508';c.beginPath();c.ellipse(18,30-up*.5,CR*sx,CR*size,0,0,7);c.fill();c.restore();
  const ed=20*Math.abs(Math.sin(q))*size*(co*Math.sin(q)>0?1:-1);c.fillStyle='#a8761a';if(m)for(let k=1;k<=6;k++){c.beginPath();c.ellipse(ed*k/6,0,CR*sx,CR*size,0,0,7);c.fill()}
  c.scale(sx,size*wob);if(m){c.drawImage(m.face,m.x,m.y,m.w,m.h)}else{c.save();const k=CR/100;c.scale(k,k);c.translate(0,130);put(c,dFace);c.restore()}
  const dk=Math.abs(Math.sin(q))*.4;if(m&&dk>.02){c.globalAlpha=dk;c.fillStyle='#050c26';c.beginPath();c.arc(0,0,CR,0,7);c.fill()}c.restore()},{x:540,y:1056,z:60});
coin.show(tc0).hide(tb1).to(tb0-.05,{x:H9.x,y:H9.y-130*H9.s},.72,'io');P.door.set(tc0,{a:0}).set(tb1,{a:1});P.dark.hide(tc0);
{// empty doorway while the door is a coin
 const v=S.paper(WIN,{color:'#1b1210',lift:0,thick:0,rim:0,shadow:0,res:1.5});H.add(v);const k=H.kids;k.splice(k.indexOf(v),1);k.splice(k.indexOf(P.front),0,v);v.show(mix8-.05).hide(tb1+.3)}
P.sheet.to(tc0,{shade:.42},.4).to(tb0,{shade:0},.4);S.sfx(tc0,'whoosh',.7).sfx(tc1-.05,'thud',.7);

// ------------------------------------------------------------------ b9: cold first, then EPT; they disagree; look for a second sign
const J9=jaw({...H9,z:-20});J9.from(tb0-.05,{y:'+=1000'},.75,'soft');
H.to(tb0-.05,{...H9},.72,'io').sfx(tb0,'whoosh',.5);
R.to(tb0-.05,{x:H9.x,y:642,s:.72},.72,'io');rb[1].to(tb0-.14,{y:'+=1100',rot:40},.46,'in');rb[1].t1=tb0+.32;S.sfx(tb0,'drop',.5);
rb[0].to(tb0+.1,{x:-150},.5,'io');rb[2].to(tb0+.1,{x:150},.5,'io');
R.kids[0].to(tb0,{sx:.62},.6,'io');
{const post=S.paper(G.strip([[6,-262],[5,-340],[4,-430]],[14,10]),{color:'gold2',to:'bronze',lift:8,thick:3,res:1.6});H.add(post);post.from(tb1-.05,{y:'+=120'},.35,'out');const k=H.kids;k.splice(k.indexOf(post),1);k.unshift(post)}
const ep9=at('b9','EPT'),dis9=at('b9','disagree'),look=at('b9','look'),cli=at('b9','clinical'),rad=at('b9','radiographic'),sgn=at('b9','sign'),opn=at('b9','opening');
{const[a,b]=cL(H9.x,H9.y,H9.s),[c,d]=cR(H9.x,H9.y,H9.s);C.set(t9-.2,{x:a-420,y:b-160,rot:-60});C.vap.set(t9-.2,{rot:60});C.to(cold9-.35,{x:a,y:b},.5,'soft').to(ep9+.1,{x:'-=26',y:'-=10'},.5,'io').to(look-.1,{x:'-=300',y:'-=140'},.6,'in');
 Q.set(t9-.2,{x:c+460,y:d-340,rot:58}).to(ep9-.42,{x:c,y:d},.5,'soft').to(look-.1,{x:'+=520',y:'-=330'},.6,'in');S.sfx(cold9,'tap',.6).sfx(ep9,'tap',.6)}
rb[0].nudge(cold9,3);rb[2].ring(ep9,Math.max(1.8,dis9-ep9+.7),22);rb[2].ring(sgn+.35,S.dur-sgn+4,15);
const rat=(t,a)=>{const u=t-a;return u<0||u>.75?0:Math.abs(8*Math.sin(u*21))*(1-u/.75)};osc(P.door,'m',t=>rat(t,dis9-.05)+rat(t,opn-.05));S.sfx(dis9,'thud',.4).sfx(opn,'thud',.4);
// radiograph, drawn once: molar with a dark area at the mesial root tip
const XW=380,XH=500,XS=.6,XO=-42,xr=(()=>{const k=2.4,cv=createCanvas(XW*k,XH*k),c=cv.getContext('2d');c.scale(k,k);c.translate(XW/2,XH/2);const r=rng(9);let g=c.createLinearGradient(0,-XH/2,0,XH/2);g.addColorStop(0,'#0d1119');g.addColorStop(.38,'#141a24');g.addColorStop(1,'#1a212c');c.fillStyle=g;c.fillRect(-XW/2,-XH/2,XW,XH);
 c.save();c.translate(6,XO);c.scale(XS,XS);const bone=[];for(let X=-420;X<=420;X+=14){const u=Math.abs(((X/392+.5)%1+1)%1-.5)*2;bone.push([X,40-30*Math.pow(u,2.2)])}tracep(c,[[...bone,[420,560],[-420,560]]]);g=c.createLinearGradient(0,0,0,430);g.addColorStop(0,'#5d666f');g.addColorStop(1,'#474f59');c.fillStyle=g;c.fill();c.save();c.clip();
 for(let i=0;i<900;i++){const x=r()*840-420,y=r()*480+10,a=r()*3.14,l=8+r()*20;c.strokeStyle=r()>.5?'rgba(190,200,208,.20)':'rgba(16,20,28,.26)';c.lineWidth=2+r()*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l+r()*8,y+Math.sin(a)*l,x+Math.cos(a+.7)*l*1.6,y+Math.sin(a+.7)*l*1.6);c.stroke()}c.restore();
 for(const X of[-392,392,0]){c.save();c.translate(X,0);tracep(c,G.offset(MOLAR,7));c.save();c.beginPath();c.rect(-300,30,600,500);c.clip();tracep(c,G.offset(MOLAR,7));c.fillStyle='#232a34';c.fill();c.restore();tracep(c,[crownClip]);g=c.createLinearGradient(0,-300,0,340);g.addColorStop(0,'#c5cbcf');g.addColorStop(.45,'#a9b0b6');g.addColorStop(1,'#868e96');c.fillStyle=g;c.fill();c.save();c.clip();c.beginPath();c.rect(-260,-340,520,282);c.clip();c.fillStyle='#eef1f2';tracep(c,[...G.rect(-260,-340,520,282),...G.tf(G.svg(D.lowerMolarDentin),{sx:.98})]);c.fill('evenodd');c.restore();tracep(c,G.tf(G.svg(D.lowerMolarPulp),{}));c.fillStyle='#59616a';c.fill();c.restore()}
 g=c.createRadialGradient(-112,352,10,-112,352,84);g.addColorStop(0,'rgba(9,12,18,.97)');g.addColorStop(.62,'rgba(12,15,22,.88)');g.addColorStop(1,'rgba(12,15,22,0)');c.save();c.beginPath();c.rect(-300,150,600,400);tracep(c,[...G.rect(-300,150,600,400),crownClip]);c.clip('evenodd');c.fillStyle=g;c.beginPath();c.ellipse(-112,352,86,78,0,0,7);c.fill();c.restore();c.restore();
 return cv})();
const LX0=6-112*XS,LY0=XO+346*XS,LX=LX0*Math.cos(.0524)-LY0*Math.sin(.0524),LY=LX0*Math.sin(.0524)+LY0*Math.cos(.0524),FX=806,FY=936;
const film=S.group({x:FX,y:FY,z:30,rot:3});film.add(S.paper(G.rrect(-XW/2-22,-XH/2-22,XW+44,XH+44,30),{color:'#eef3f8',to:'#c2cfde',lift:26,thick:6}),S.dyn(c=>{c.save();c.beginPath();c.roundRect(-XW/2,-XH/2,XW,XH,18);c.clip();c.drawImage(xr,-XW/2,-XH/2,XW,XH);c.restore()}));
film.from(rad-.3,{x:'+=620',rot:24},.7,'soft').sfx(rad-.3,'slide',.7);
// loupe: searches the gum first, then settles on the dark area
// a small draining sinus tract on the gum: the clinical sign the loupe is looking for
const tract=c=>{c.save();c.translate(262,22);c.fillStyle='rgba(70,14,20,.35)';c.beginPath();c.ellipse(4,6,21,17,0,0,7);c.fill();let g=c.createRadialGradient(-4,-5,2,0,0,21);g.addColorStop(0,'#f0707a');g.addColorStop(1,'#b8313d');c.fillStyle=g;c.beginPath();c.ellipse(0,0,20,16,0,0,7);c.fill();c.fillStyle='#f6e6b8';c.beginPath();c.ellipse(0,-1,7,5.5,0,0,7);c.fill();c.restore()};J9.add(S.dyn(c=>tract(c)));
const mg=S.group({x:FX+LX+8,y:FY+LY-6,z:30,order:72}),LR=112;
const lens=S.dyn((c,t)=>{const mx=mg.get('x',t),my=mg.get('y',t),fx=film.get('x',t),fy=film.get('y',t),fr=film.get('rot',t)*Math.PI/180;c.save();c.beginPath();c.arc(0,0,LR,0,7);c.clip();c.fillStyle='rgba(214,232,250,.14)';c.fillRect(-LR,-LR,2*LR,2*LR);const Z=1.5;if(t>rad+.1){c.save();c.scale(Z,Z);c.translate(fx-mx,fy-my);c.rotate(fr);c.drawImage(xr,-XW/2,-XH/2,XW,XH);c.restore()}else{const jx=J9.get('x',t),jy=J9.get('y',t);c.save();c.fillStyle='#37302f';c.fillRect(-LR,-LR,2*LR,2*LR);c.scale(1.5,1.5);c.translate(jx-mx,jy-my);c.scale(H9.s,H9.s);put(c,J9.kids[0].bake());put(c,J9.gum.bake());tract(c);c.restore()}
 const g=c.createLinearGradient(-LR,-LR,LR,LR);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(.42,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(-LR,-LR,2*LR,2*LR);c.restore()});
{const hd=S.group({rot:-70});hd.add(S.paper(G.rrect(-19,LR+14,38,190,18),{color:'#3a4a68',to:'#1c2942',lift:20,thick:6}),S.paper(G.rrect(-15,LR+4,30,34,8),{color:'gold2',lift:12,thick:3}));mg.add(hd,lens,S.paper(G.add(G.ellipse(0,0,LR+22),G.ellipse(0,0,LR-2)),{color:'gold',to:'gold2',lift:24,thick:6,res:1.5}))}
{const end=[mg.get('x',0),mg.get('y',0)],gumY=H9.y+18;const tx=H9.x+262*H9.s+10,ty=H9.y+22*H9.s+4,inT=cli-look+.12;mg.set(-1,{x:tx,y:ty});mg.from(look-.1,{x:'+=620',y:'+=150'},Math.max(.55,inT),'soft').to(cli+.45,{x:'+=12'},.2,'sine').to(rad-.12,{x:end[0]+90,y:end[1]-150},.55,'io').to(sgn-.35,{x:end[0],y:end[1]},.55,'back');S.sfx(look,'whoosh',.4).sfx(sgn,'tick',.7)}
S.cam.to(opn,{s:1.025,y:-12},2,'sine');

S.coverAt=T0('b2')-.32;S.coverCam={s:1.02,x:0,y:60};
live=true;
};
