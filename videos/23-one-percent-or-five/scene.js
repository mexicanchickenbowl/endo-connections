// 1% or 5%? One seam runs through the whole video: left of it the weaker solution (pale straw), right of it the stronger (deep gold).
// A molar, a steak, two bone pillars, two films and the inside of a canal are each cut along that seam.
// The nine-point difference comes loose as a slab that never finds a home, and in the guideline the seam disappears.
const M=require('../kit2/material.js');
module.exports=(S,T)=>{
 const{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,noise1,font,createCanvas,hex,lit}=T,{free,cut,hole,line,dot,txt,metal,foil}=lit;
 const B=S.B,at=(b,w,n)=>S.at(b,w,n),R=Math.PI/180,LO=+(process.env.KIT_LO||1),C=n=>PAL[n]||n;
 const ONLY=process.env.KIT_ONLY?process.env.KIT_ONLY.split(','):null,beat=(id,f)=>{if(!ONLY||ONLY.includes(id))f()};
 S.world('house');S.opts.frame=false;
 S.headline('b1',{sub:'Sodium hypochlorite and healing'});
 // left is always weaker, right always stronger: face colour, middle, deep
 const L={d:-1,c:'#f7edc2',m:'#dfcb88',k:'#a78f4f'},Q={d:1,c:'#ffc93e',m:'#e79a14',k:'#95560f'},SIDES=[L,Q];

 // ---------- helpers ----------
 const svg=s=>typeof s==='string'?G.svg(s):s,take=k=>{S.nodes=S.nodes.filter(x=>x!==k);return k};
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const same=(n,m)=>{n.bake=()=>m.bake();return n};
 // keep nodes on stage only between two times
 const on=(a,b,...n)=>{for(const k of n.flat(9)){k.t0=Math.max(k.t0,a);k.t1=Math.min(k.t1,b)}return n[0]};
 const matOf=(n,t)=>{const r=n.get('rot',t)*R,s=n.get('s',t),sx=n.get('sx',t)*s,sy=n.get('sy',t)*s,c=Math.cos(r),d=Math.sin(r);return[c*sx,d*sx,-d*sy,c*sy,n.get('x',t),n.get('y',t)]};
 // a window: its children keep their depth and parallax but are cut off at the outline
 const clip=(shape,o={},...kids)=>{const P=typeof shape==='function'?shape:()=>svg(shape),n=S.dyn((c,t,nd)=>{const p=P(t);if(!p)return;trace(c,p);c.clip('evenodd');const a=c.globalAlpha,m=matOf(nd,t),z=nd.get('z',t);for(const k of nd.inner)S._node(c,k,t,m,a,z)},o);
  n.inner=[];n.put=(...q)=>{for(const k of q.flat(9))n.inner.push(take(k));return n};return n.put(kids)};
 // soft light or shade painted straight on the stage
 const pool=(x,y,rx,ry,stops,o={})=>S.dyn(c=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);for(const[u,v]of stops)g.addColorStop(u,v);c.globalCompositeOperation=o.blend||'source-over';c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,7);c.fill();c.restore()},o);
 // sprite cache for things drawn many times inside one dyn
 const stamp=(w,h,res,draw)=>{const c=createCanvas(Math.ceil(w*res*LO),Math.ceil(h*res*LO)),x=c.getContext('2d');x.scale(res*LO,res*LO);x.translate(w/2,h/2);draw(x);c.W=w;c.H=h;return c};
 const put=(c,s,x,y,k=1,rot=0,a=1)=>{if(a<=.01||k<=.01)return;c.save();c.globalAlpha*=a;c.translate(x,y);if(rot)c.rotate(rot);c.scale(k,k);c.drawImage(s,-s.W/2,-s.H/2,s.W,s.H);c.restore()};
 const ease=(t,a,d,e='io')=>E[e](clamp((t-a)/d));
 // one clear bubble, lit from the upper left
 const bubble=(col='#fffbe6')=>stamp(64,64,1.5,c=>{let g=c.createRadialGradient(-6,-8,4,0,0,28);g.addColorStop(0,'rgba(255,255,255,.42)');g.addColorStop(.7,'rgba(255,255,255,.06)');g.addColorStop(1,'rgba(40,20,0,.22)');c.fillStyle=g;c.beginPath();c.arc(0,0,27,0,7);c.fill();c.lineWidth=2.6;c.strokeStyle=col;c.globalAlpha=.9;c.beginPath();c.arc(0,0,26,0,7);c.stroke();c.globalAlpha=1;c.lineWidth=5;c.lineCap='round';c.strokeStyle='#ffffff';c.beginPath();c.arc(0,0,18,3.5,4.5);c.stroke();c.strokeStyle='rgba(60,30,0,.3)';c.lineWidth=2;c.beginPath();c.arc(1.5,2,26,.2,1.6);c.stroke()});
 let BUB=null;const bub=()=>BUB||(BUB=bubble());

 // the molar with an open access, used where the solution goes in
 D.openMolar=D.lowerMolar.replace('C-34 -290 -14 -300 12 -300 C40 -298 54 -280 74 -264','C-62 -262 -66 -252 -67 -240 L-76 -120 L84 -120 L76 -240 C76 -252 76 -258 74 -264');
 D.openMolarDentin='M-116 -58 C-134 -100 -156 -134 -154 -180 C-152 -218 -134 -240 -112 -244 C-94 -246 -80 -234 -68 -222 L-77 -112 L85 -112 L77 -222 C94 -236 114 -236 132 -230 C154 -222 158 -196 154 -170 C146 -130 132 -96 118 -58 C133 -4 151 66 153 146 C153 216 143 280 127 316 C121 328 112 328 108 316 C98 262 88 192 64 124 C50 82 28 46 0 41 C-28 46 -48 82 -60 124 C-80 192 -84 264 -96 318 C-100 330 -110 330 -115 318 C-136 276 -153 218 -153 146 C-151 66 -133 -4 -116 -58Z';
 D.openMolarPulp='M-84 -74 L-80 -112 L-69 -232 L77 -232 L87 -112 L86 -72 C86 -50 94 -26 102 6 C114 58 124 110 125 164 C126 220 122 268 119 308 C115 268 114 220 108 166 C102 112 88 62 72 14 C64 -14 52 -30 36 -36 C14 -42 -14 -42 -36 -36 C-52 -30 -62 -14 -70 14 C-86 62 -98 112 -102 166 C-106 220 -106 268 -106 310 C-112 268 -118 220 -119 164 C-118 110 -110 58 -100 6 C-92 -26 -84 -50 -84 -74Z';

 // ================= b1  one molar, cut in two, standing in two strengths =================
 beat('b1',()=>{
  const t1=B.b1.t1,go=t1+.02,jy=908,js=1;
  // the dark in the cut
  const back=S.paper(G.rect(500,430,80,1000),{color:'#1a2746',to:'#0b1226',z:-80,order:43,rough:0,plies:0,grainy:false,lift:0,shadow:0});
  const make=(side,i)=>{const d=side.d,cols=i?['#ffc93e','#f3ac22','#d18614','#975a1c','#554048']:['#f8efc6','#e2d194','#bfac6c','#8c855f','#4f5c6a'],kids=[S.paper(G.rect(-90,430,1260,560),{color:'#22345f',to:'#0d1630',z:-80,rough:0,plies:0,grainy:false,lift:0,shadow:0})];
   // sheets of solution, stepping down to the crown like the shore of a lake
   cols.map((v,k)=>[v,k]).reverse().forEach(([v,k])=>{const rx=204+k*0+(4-k)*21+(k?0:4),ry=214+(4-k)*20,hol=G.blob(540,770,rx,ry,{seed:5+k,amp:.035+.004*k,lobes:9}),sh=[],r=rng(31+k+i*7);
    if(k<4)for(let q=0;q<(k?3:7);q++){const a=(d<0?180:0)+(r()-.5)*(k?120:150),e=(k?rx+14+r()*10:rx+40+r()*150),y=770+Math.sin(a*R)*ry*(k?1.02:.95),x=540+Math.cos(a*R)*e,u=k?4+r()*5:6+r()*12;if(Math.abs(x-(d<0?160:920))<150&&Math.abs(y-690)<95)continue;sh.push(...G.ellipse(x,y,u))}
    kids.push(S.paper(G.add(G.rect(-90,430,1260,560),hol,sh),{color:v,to:mix(v,i?'#b56a08':'#b79d58',k?.4:.3),z:-60+(4-k)*12,lift:13,thick:4,rough:.8,plies:0,grainy:false,mottle:.8,res:1,seed:40+k+i*9,paint:k?undefined:c=>{const W=[];for(let y=470;y<1000;y+=26)for(const s of[0]){const p=[];for(let x=-90;x<=1170;x+=14)p.push([x,y+Math.sin(x/47+y*.05)*7+Math.sin(x/19+y)*2]);W.push(p)}M.lines(c,W,{color:i?'#b06d06':'#b39c57',w:1.6,a:.42,emboss:.6})}}))});
   // bone, gum and the open molar, filled with this side's solution
   const j=K.jaw(S,{x:540,y:jy,s:js,neighbours:false,gap:1100,seed:4,pulp:'pdl'});j.kids=j.kids.filter(k=>k!==j.parts.tooth);
   const les=[-104,118].map(x=>K.lesion(S,{x,y:352,r:78,seed:6}));for(const l of les){j.add(l);j.kids.splice(1,0,j.kids.pop())}
   const tooth=K.tooth(S,{kind:'openMolar',x:0,y:0,s:1,pulp:i?'#f4b01f':'#efe0a0'});j.add(tooth);kids.push(j);
   // where the solution shines in the chamber
   const g=clip(G.rect(d<0?-200:546,300,734,1300),{z:4,order:44},kids);g.les=les;return g};
  const lft=make(L,0),rgt=make(Q,1);
  // the numbers stand in the solution
  const num=(s,x)=>S.text(s,{x,y:690,size:176,color:'navy',to:'#0d1730',lift:10,thick:6,z:8,res:1.4});
  lft.put(num('1%',150));rgt.put(num('5%',934));
  // cut edges of the two halves
  const edge=x=>S.paper(G.rect(x-5,430,10,1000),{color:'gold',to:'gold2',z:6,lift:5,thick:1,rough:.5,plies:0,rich:false});
  lft.put(edge(531));rgt.put(edge(549));
  const T0=-1.2;
  lft.to(T0,{y:14,x:0},.01).to(at('b1','teeth')-.1,{y:0},.42,'back').to(go,{x:-700},.5,'in').hide(go+.5);
  rgt.to(T0,{y:-14,x:0},.01).to(at('b1','stronger')-.1,{y:-34},.5,'back').to(at('b1','teeth')-.1,{y:0},.42,'bounce').to(go,{x:700},.5,'in').hide(go+.5);
  back.hide(go);
  for(const g of[lft,rgt])for(const l of g.les)l.to(at('b1','heals')-.08,{s:1.16},.22,'out').to(at('b1','heals')+.16,{s:1},.34,'io').to(at('b1','teeth')-.05,{s:1.12},.2,'out').to(at('b1','teeth')+.16,{s:1},.36,'io');
  S.sfx(at('b1','stronger')-.1,'whoosh',.5).sfx(at('b1','teeth')+.12,'thud',.6).sfx(go,'slide',.8);
 });

 // ================= b2  one steak in one dish, the same seam =================
 beat('b2',()=>{
  const t0=B.b1.t1+.02,t1=B.b3.t0,dis=at('b2','dissolve')-.1,so=at('b2','so')-.15,st=at('b2','strongest')-.05,bo=at('b2','bottle')-.05,cx=540,cy=1132;
  // tiled wall, shelf of glassware, bench
  const wall=free(S,[-120,440,1200,1000],c=>{const g=c.createLinearGradient(0,440,0,1000);g.addColorStop(0,'#16264a');g.addColorStop(1,'#2c4c86');c.fillStyle=g;c.fillRect(-140,430,1360,590);const r=rng(4);for(let j=0;j<8;j++)for(let i=-2;i<15;i++){const x=i*92+(j&1?46:0),y=446+j*74;cut(c,G.rrect(x+3,y+3,86,68,5),{color:mix('#2a4a86',r()>.5?'#3d66ad':'#1f3869',r()*.7),to:'#1c3364',lift:2.4,rough:.4,rim:.7})}
   const l=c.createRadialGradient(560,720,40,560,720,620);l.addColorStop(0,'rgba(255,226,160,.34)');l.addColorStop(.5,'rgba(255,220,150,.08)');l.addColorStop(1,'rgba(6,10,28,.55)');c.fillStyle=l;c.fillRect(-140,430,1360,590)},{z:-260,lift:0,shadow:0,res:1});
  const glass=free(S,[-60,560,1140,940],c=>{const G1={color:'#8fb3e6',to:'#4a74b8',lift:6,a:.82,rough:.4};
   // test tubes in a rack
   for(let i=0;i<4;i++){const x=508+i*50;cut(c,G.rrect(x-15,672,30,196,15),{...G1,paint:q=>{q.fillStyle=['#f3e6ae','#f0cf6a','#efb93a','#d9921c'][i];q.globalAlpha=.9;q.fillRect(x-20,756+i*7,40,130);q.globalAlpha=1;q.fillStyle='rgba(255,255,255,.6)';q.fillRect(x-9,684,4,170)}});cut(c,G.rrect(x-19,664,38,12,5),{color:'#cfe0f6',lift:3,rough:.2})}
   for(const y of[706,828])cut(c,G.rrect(480,y,210,24,6),{color:'#6a4a2c',to:'#4a3018',lift:7,rough:.6});
   // conical flask
   cut(c,'M396 600 L436 600 L436 690 L494 842 Q500 872 470 874 L362 874 Q332 872 338 842 L396 690Z',{...G1,paint:q=>{q.fillStyle='rgba(243,226,160,.92)';q.fillRect(320,776,200,120);q.fillStyle='rgba(255,255,255,.55)';q.beginPath();q.moveTo(402,704);q.lineTo(410,704);q.lineTo(366,836);q.lineTo(354,836);q.fill();for(let i=0;i<4;i++){q.fillStyle='rgba(20,40,90,.55)';q.fillRect(436+i*9,744+i*28,26,4)}}});cut(c,G.rrect(388,592,56,15,6),{color:'#cfe0f6',lift:4,rough:.2})},{z:-170,lift:16,res:1});
  const bench=free(S,[-120,880,1200,1480],c=>{const g=c.createLinearGradient(0,880,0,1440);g.addColorStop(0,'#3a5a94');g.addColorStop(.35,'#253f70');g.addColorStop(1,'#101b38');cut(c,G.rect(-140,884,1360,620),{color:'#2f4f88',to:'#101b38',lift:0,rough:1,paint:q=>{q.fillStyle=g;q.fillRect(-140,880,1360,620);for(let i=-9;i<=9;i++)line(q,[[540+i*88,884],[540+i*190,1480]],{color:'#0c1530',w:3,a:.5});for(let i=-9;i<=9;i++)line(q,[[543+i*88,884],[543+i*190+3,1480]],{color:'#7fa0d6',w:1.6,a:.28});for(const y of[930,1004,1110,1260])line(q,[[-140,y],[1220,y]],{color:'#0c1530',w:2,a:.34})}});cut(c,G.rect(-140,878,1360,14),{color:'#6d92cf',to:'#4a6fae',lift:3,rough:.6})},{z:-90,lift:10,res:1});
  // the dish, half pale and half gold
  const RX=588,RY=258,dish=free(S,[-600,-270,600,340],c=>{const el=(rx,ry,y=0)=>G.ellipse(0,y,rx,ry,120);
   cut(c,el(RX,RY,58),{color:'#4f78b8',to:'#22407a',lift:0,rough:.3,th:6});for(let i=0;i<5;i++)cut(c,el(RX-1,RY,50-i*11),{color:mix('#6b93cf','#b5cff0',i/4),to:mix('#345a9c','#7fa5dc',i/4),lift:1.5,rough:.3,rim:.8});
   cut(c,el(RX,RY),{color:'#e3eefb',to:'#a4c0e6',lift:2,rough:.3});cut(c,el(RX-13,RY-9),{color:'#8fb0df',to:'#5f86c4',lift:0,rough:.2});
   hole(c,el(RX-26,RY-18),{color:'#efe0a4',depth:16,sh:.7,rough:.3,paint:q=>{for(const s of SIDES){q.save();q.beginPath();q.rect(s.d<0?-700:0,-300,700,640);q.clip();const g=q.createRadialGradient(s.d*230,-70,20,s.d*250,0,430);g.addColorStop(0,mix(s.c,'#ffffff',.42));g.addColorStop(.45,s.c);g.addColorStop(1,s.m);q.fillStyle=g;q.fillRect(-700,-300,1400,640);
     const r=rng(12);for(let k=0;k<9;k++){q.save();q.beginPath();q.ellipse(s.d*20,0,120+k*56,(120+k*56)*.43,0,0,7);q.lineWidth=5;q.strokeStyle=k%2?`rgba(255,255,255,${s.d<0?.34:.24})`:(s.d<0?'rgba(150,124,56,.17)':'rgba(140,70,0,.2)');q.stroke();q.restore()}
     for(let k=0;k<40;k++){const x=s.d*(40+r()*500),y=(r()-.5)*400,l=20+r()*50;line(q,[[x-l,y],[x-l*.3,y-5-r()*5],[x+l*.4,y+3],[x+l,y-2]],{color:'#ffffff',w:2+r()*2,a:.16+r()*.16})}q.restore()}}})},{x:cx,y:cy,z:-20,lift:26,res:1,tex:.2});
  // the steak: muscle bundles in their fat, each its own piece, so the solution can take them one by one
  const rx=438,ry=182,noise=noise1(3),kOut=a=>1+.065*Math.sin(a*3+1)+.045*Math.sin(a*5+.4)+.02*Math.sin(a*9),out=(x,y)=>Math.hypot(x/rx,y/ry)/kOut(Math.atan2(y/ry,x/rx));
  const vein=(x,y)=>Math.min(Math.abs(y-(-52+34*Math.sin(x/110)+x*.07)),Math.abs(y-(62+26*Math.sin(x/84+2)-x*.05))*1.1,Math.abs(x*.55+y+128)*.8,Math.abs(x*.6-y-150)*.8,Math.abs(x*.35+y-6-24*Math.sin(x/60))*1.3);
  const cells=M.cells(-rx-40,-ry-30,2*rx+80,2*ry+60,31,9,{jit:.92,strut:3.4,ax:.68}).map((q,i)=>{const s=q.p[0]>0?1:-1,poly=q.q.map(([a,b])=>{const o=out(a,b);if(o>1){a/=o;b/=o}return[s*Math.max(15,s*a),b]}),A=Math.abs(poly.reduce((n,p,k)=>{const w=poly[(k+1)%poly.length];return n+p[0]*w[1]-w[0]*p[1]},0)/2);
    if(out(...q.p)>1.1||A<90)return null;const x=poly.reduce((n,p)=>n+p[0],0)/poly.length,y=poly.reduce((n,p)=>n+p[1],0)/poly.length,r=rng(i+3),o=out(x,y),v=vein(x,y),cap=o>.88&&y<20-x*.12,fat=cap||v<3.2,n=.5+.5*noise(x/70+y/40)*1.1,right=x>0,e=clamp((1-o)*1.5+(right?-.08:0)+(n-.5)*.62,0,1.4);
   const sh=fat?.97:lerp(.74,.97,clamp((v-3)/13)),pts=poly.map(([a,b])=>[(a-x)*sh,(b-y)*sh]),base=G.offset([poly.map(([a,b])=>[a-x,b-y])],2.2)[0],col=fat?mix('#f5e0c4','#efcfae',r()):mix('#c8443b','#7e1b20',clamp(r()*.75+(y+ry)/(2*ry)*.35));
   const img=stamp(72,60,2,c=>{M.cut(c,[pts],{color:fat?mix(col,'#ffffff',.2):mix(col,'#f08a78',.28),to:col,lift:fat?.6:1.7,rim:fat?.35:.7,rough:.25,paint:c=>{for(let k=0;k<(fat?4:30);k++){const u=(r()-.5)*44,w=(r()-.5)*32;c.fillStyle=fat?'rgba(196,140,100,.3)':r()>.5?'rgba(255,186,170,.46)':'rgba(70,8,14,.42)';c.beginPath();c.ellipse(u,w,1.25,.85,.4,0,7);c.fill()}}})});
   return{x,y,base,img,right,e,r:r(),r2:r()}}).filter(Boolean);
  for(const s of[0,1]){const a=cells.filter(c=>c.right===!!s).sort((p,q)=>p.e-q.e),n=Math.round(a.length*(s?.76:.1));a.forEach((c,i)=>{c.tk=i<n?dis+.1+Math.pow(i/n,.8)*(s?2.25:1.6):1e9;c.u=c.r*6.283})}
  const uni=(c,list,dx,dy,k)=>{c.beginPath();for(const q of list){const s=q.s*k;if(s<=.03)continue;q.base.forEach(([a,b],i)=>i?c.lineTo(q.x+a*s+dx,q.y+b*s+dy):c.moveTo(q.x+a*s+dx,q.y+b*s+dy));c.closePath()}};
  const meat=S.dyn((c,t)=>{for(const q of cells){const u=clamp((t-q.tk)/.5);q.s=1-u*u;q.v=(t-q.tk)/1.5}
   c.fillStyle='rgba(60,26,0,.17)';for(const[a,b]of[[9,32],[14,44]]){uni(c,cells,a,b,1);c.fill()}
   for(let i=5;i>0;i--){uni(c,cells,i*.5,i*4.2,1);c.fillStyle=mix('#a8493d','#4c1011',i/5);c.fill()}
   uni(c,cells,0,0,1.02);c.fillStyle='#f0cdb0';c.fill();c.lineWidth=1.2;c.strokeStyle='rgba(255,246,228,.75)';c.stroke();
   for(const q of cells)if(q.s>0)put(c,q.img,q.x,q.y,q.s,0,1);
   // loosened bundles drift off and fizz
   for(const q of cells){if(q.v<=0||q.v>=1)continue;const a=Math.atan2(q.y/ry,q.x/rx)+(q.r-.5)*1.2,w=34+q.r2*70,e=1-(1-q.v)**2;put(c,q.img,q.x+Math.cos(a)*w*e,q.y+Math.sin(a)*w*.5*e-10*e,.62*(1-q.v*.75),q.u*q.v,(1-q.v)*.85);for(let k=0;k<3;k++){const p=clamp(q.v*1.7-k*.22);if(p<=0||p>=1)continue;put(c,bub(),q.x+Math.cos(q.u+k*2.1)*(8+22*p),q.y+Math.sin(q.u+k*2.1)*(5+10*p)-14*p,(.12+.26*p)*(1+q.r2*.6),0,1-p*p)}}},{x:cx,y:cy-6,z:0});
  const bar=S.paper(G.rrect(-6,-262,12,528,5),{x:cx,y:cy-8,color:'gold',to:'gold2',z:14,lift:10,thick:3,rough:.3,plies:0});
  // two bottles
  const bottle=(s,x,big)=>{const g=free(S,[-150,-484,152,6],c=>{const body='M-52 -404 L52 -404 C54 -372 132 -372 134 -306 L134 -26 Q134 -2 108 -2 L-108 -2 Q-134 -2 -134 -26 L-134 -306 C-132 -372 -54 -372 -52 -404Z';
    cut(c,body,{color:'#dfeaf8',to:'#8fb0de',lift:0,rough:.5,th:6,paint:q=>{const f=q.createLinearGradient(-134,0,134,0);f.addColorStop(0,mix(s.m,'#1a1000',.25));f.addColorStop(.16,s.c);f.addColorStop(.34,mix(s.c,'#ffffff',.5));f.addColorStop(.6,s.c);f.addColorStop(1,s.m);q.fillStyle=f;q.fillRect(-140,-322,280,330);cut(q,G.ellipse(0,-322,124,13),{color:mix(s.c,'#ffffff',.55),to:s.c,lift:0,rough:0});q.fillStyle='rgba(255,255,255,.66)';q.beginPath();q.roundRect(-112,-330,15,300,7);q.fill();q.fillStyle='rgba(255,255,255,.3)';q.beginPath();q.roundRect(-90,-330,6,300,3);q.fill();q.fillStyle='rgba(20,30,70,.2)';q.fillRect(108,-380,40,390)}});
    cut(c,G.rrect(-58,-420,116,20,8),{color:'#cfe0f6',cyl:'x',lift:3,rough:.3});cut(c,G.rrect(-66,-480,132,64,10),{color:'#2a4a86',cyl:'x',lift:4,rough:.3});for(let i=0;i<13;i++){const u=-1+i/6;line(c,[[Math.sin(u*1.4)*63,-474],[Math.sin(u*1.4)*63,-424]],{color:'#0f1d3f',w:3,a:.55})}
    cut(c,G.rect(-135,-286,270,214),{color:'#fffaf0',to:'#e4d6b4',lift:4,rough:.6,paint:q=>{q.fillStyle='#1b3266';q.fillRect(-140,-288,280,46);q.fillStyle=metal(q,{x:-135,y:-240,w:270,h:6},'gold');q.fillRect(-140,-242,280,6);txt(q,'NaOCl',0,-254,32,{color:'#fff6dc',w:800,press:false});const g=q.createLinearGradient(-135,0,135,0);g.addColorStop(0,'rgba(30,20,0,.26)');g.addColorStop(.25,'rgba(255,255,255,.2)');g.addColorStop(.7,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,20,50,.34)');q.fillStyle=g;q.fillRect(-140,-290,280,230);q.fillStyle=s.m;q.fillRect(-140,-86,280,16)}});
    txt(c,big,0,-112,128,{color:'#14213f',w:800})},{x,y:934,s:1.1,z:-50,lift:24,res:1.3});return g};
  const bl=bottle(L,196,'1%'),br=bottle(Q,884,'5%');
  // the strongest bottle takes the light and the rosette
  const beam=S.glow({x:884,y:740,r:430,color:'#ffd873',a:0,z:-70}).to(st,{a:.85},.5,'out');
  br.to(st,{y:930,s:1.14},.55,'back');for(const k of bl.kids||[bl])k.to(st,{shade:.36},.6);
  const lab=S.tag('LAB',{x:540,y:656,size:44,color:'navy',z:-30}).sway({rot:1.2,period:5});
  on(t0,t1+.02,wall,glass,bench,dish,meat,bar,bl,br,beam,lab);
  S.cam.to(t0,{s:1.3,y:128},.9,'io').to(so,{s:1,y:0},1.25,'io');
  S.sfx(dis,'drop',.7).sfx(dis+.7,'pop',.4).sfx(dis+1.5,'pop',.4).sfx(st,'whoosh',.5);
 });

 // the winner's rosette: gold pleats, a navy disc, a star
 const rosette=(o={})=>{const g=S.group(o);g.add(free(S,[-52,6,52,140],c=>{for(const d of[-1,1])cut(c,G.tf([[[-19,20],[19,20],[19,124],[0,106],[-19,124]]],{rot:d*-16}),{color:d<0?'#2a54a0':'#3f73c4',to:'#1b3266',lift:4,rough:.5})},{lift:10,res:2.2}),
   free(S,[-70,-70,70,72],c=>{const p=(r0,r1,n,a)=>G.star(0,0,r0,r1,n,a);cut(c,p(57,67,28,0),{color:'gold',lift:0,th:4,rough:.2});for(let i=0;i<28;i++){const a=i/28*6.283;line(c,[[Math.cos(a)*38,Math.sin(a)*38],[Math.cos(a)*64,Math.sin(a)*64]],{color:'#7a4a0a',w:2,a:.4})}cut(c,p(47,55,24,7),{color:'#ffd766',to:'#cf8f1e',lift:4,rough:.2});cut(c,G.ellipse(0,0,41),{color:'#27488c',to:'#12234c',lift:5,rough:.2});cut(c,G.star(0,0,12,28,5),{color:'#fff4d0',to:'#f0c04a',lift:4,rough:.1})},{lift:14,res:3.4}));return g};

 // ================= b3  a coin deals the molars, a year turns, two pillars of healed bone =================
 const U=6.9,Y0=1318,YL=Y0-72.1*U,YR=Y0-81.4*U,XL=206,XR=874,SL=(81.4-72.1)*U; // 1 point = 6.9 px, both pillars stand on zero
 let slab=null;
 beat('b3',()=>{
  const t0=B.b3.t0,t1=at('b4','but')+.42,ran=at('b3','randomized')-.1,yr=at('b3','year')-.2,hl=at('b3','healing')-.15,ni=at('b3','nine')-.08,cov=t0-.02;
  const ros=ONLY&&!ONLY.includes('b2')?null:rosette({x:744,y:846,order:44});
  if(ros){const bo=at('b2','bottle')-.06;ros.from(bo,{s:3,rot:-50,y:'-=240',a:0},.42,'bounce').to(bo+.45,{rot:5},.5,'sine').to(cov-.3,{s:13,x:540,y:900,rot:60},.3,'in').hide(cov);S.sfx(bo+.18,'tap',.8).sfx(cov-.3,'whoosh',.7)}
  const wall=free(S,[-140,420,1220,1420],c=>{const g=c.createLinearGradient(0,420,0,1400);g.addColorStop(0,'#1c2f5c');g.addColorStop(.6,'#22396d');g.addColorStop(1,'#0e1833');c.fillStyle=g;c.fillRect(-150,410,1380,1030);
    // arcade: two deep arches frame the wheel
    for(const[x,w]of[[-40,250],[1120,250]]){cut(c,G.add(G.rect(-150,410,1,1),`M${x-w} 1440 L${x-w} 760 C${x-w} 560 ${x+w} 560 ${x+w} 760 L${x+w} 1440Z`),{color:'#16264c',to:'#0c1530',lift:8,rough:.8})}
    const l=c.createRadialGradient(540,860,60,540,900,640);l.addColorStop(0,'rgba(255,220,140,.36)');l.addColorStop(.5,'rgba(255,214,130,.10)');l.addColorStop(1,'rgba(6,10,28,.6)');c.fillStyle=l;c.fillRect(-150,410,1380,1030)},{z:-300,lift:0,shadow:0,res:.8});
  // the wheel of the year: twelve months, one turn
  const wheel=free(S,[-545,-545,545,548],c=>{const pol=(r,a)=>[Math.cos(a*R)*r,Math.sin(a*R)*r],SE=['#6d9fdf','#7ab58a','#e8b040','#cf7440'];cut(c,G.star(0,0,520,538,72),{color:'#a8701c',to:'#5b3a10',lift:0,th:6,rough:.2});cut(c,G.ellipse(0,0,520,520,160),{color:'brass',lift:4,rough:.3});cut(c,G.ellipse(0,0,506,506,160),{color:'#1b2f5e',to:'#101c3c',lift:0,rough:.2});
    for(let i=0;i<12;i++){const a=-90+i*30,se=SE[[0,0,1,1,1,2,2,2,3,3,3,0][i]],s=G.arc(0,0,392,498,a-14.3,a+14.3);cut(c,s,{color:mix(se,'#1b2f5e',.34),to:mix(se,'#0e1833',.6),lift:7,rough:.5});c.save();c.rotate((a+90)*R);txt(c,'JFMAMJJASOND'[i],0,-424,62,{color:'#ffedc0',w:800});c.restore()}
    for(let i=0;i<73;i++){const a=i/73*360,p=pol(386,a),q=pol(i%6?378:370,a);line(c,[p,q],{color:'#e9c66a',w:i%6?2:4,a:.8})}
    cut(c,G.ellipse(0,0,362,362,140),{color:'#24407c',to:'#14234a',lift:8,rough:.4});const r=rng(8);for(let i=0;i<48;i++){const a=i*7.5,k=i%2;cut(c,[[pol(150,a-2.6),pol(k?250:338,a),pol(150,a+2.6)]],{color:k?'#c98a24':'#f0c14e',to:'#8a5614',lift:3,rough:.2,a:.62})}for(let i=0;i<46;i++){const p=pol(262+r()*88,r()*360);dot(c,p[0],p[1],1.6+r()*2.4,'#ffe9b0',.6)}
    cut(c,G.ellipse(0,0,150),{color:'gold',lift:9,rough:.4});cut(c,G.ellipse(0,0,136),{color:'#ffd766',to:'#c9851a',lift:3,rough:.3})},{x:540,y:905,z:-190,lift:30,res:1});
  wheel.set(-1,{rot:-24}).to(t0,{rot:0},yr-t0,'sine').to(yr,{rot:360},1.55,'io');
  const floor=free(S,[-120,1296,1200,1480],c=>{for(const[i,y,a,b]of[[0,1300,'#4c70b0','#23407a'],[1,1318,'#36578f','#182c58'],[2,1352,'#22396d','#0f1c3c'],[3,1388,'#172a54','#0b1430']])cut(c,G.rect(-130,y,1340,200),{color:a,to:b,lift:i?6:0,rough:.8});c.fillStyle=metal(c,{x:-120,y:1318,w:1320,h:8},'gold');c.fillRect(-130,1318,1340,5);for(let i=0;i<17;i++)line(c,[[-90+i*78,1354],[-104+i*82,1388]],{color:'#0c1530',w:2.4,a:.5})},{z:6,order:6,lift:20,res:1});
  // necrotic molars with a lesion at each root tip, dealt to both sides in no order, the same number each
  const lesS=G.blob(0,0,40,38,{seed:4,amp:.09}),mol=()=>{const g=S.group({s:.355}),l=[-104,118].map((x,i)=>S.paper(lesS,{x,y:342,color:'#d8584f',to:'#7d2326',lift:6,seed:12}));g.add(l,K.tooth(S,{kind:'lowerMolar',x:0,y:0,s:1,pulp:'#33201a'}));return g};
  const deal=[1,0,0,1,0,1,1,0],cnt=[0,0],mols=deal.map((s,i)=>{const k=cnt[s]++,x=(s?XR:XL)+[-108,36,-36,108][k],y=1190+[0,-3,3,0][k],t=ran+i*.165;const m=mol();m.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];m.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];m.o.order=2+(k===1||k===2?0:.1);m.from(t,{x:540},.46,'out');m.from(t,{y:830,s:.12},.46,'back');m.from(t,{rot:s?-70:70},.6,'soft');m.sfx(t+.05,'flip',.4);return m});
  // the coin
  const face=(s,v)=>stamp(360,360,1.7,c=>{cut(c,G.ellipse(0,0,172,172,120),{color:s.d<0?'#efdca0':'gold',to:s.d<0?'#a98f4e':undefined,lift:0,th:0,rough:0});for(let i=0;i<90;i++){const a=i*4*R;line(c,[[Math.cos(a)*161,Math.sin(a)*161],[Math.cos(a)*171,Math.sin(a)*171]],{color:'#6b430c',w:2.4,a:.5})}cut(c,G.ellipse(0,0,155,155,120),{color:s.m,to:s.k,lift:0,rim:-1,rough:0,th:0});cut(c,G.ellipse(0,0,146,146,120),{color:mix(s.c,'#ffffff',.2),to:s.m,lift:4,rough:.2});for(let i=0;i<36;i++){const a=i*10*R;dot(c,Math.cos(a)*130+1,Math.sin(a)*130+1.6,4.4,'rgba(80,46,4,.6)');dot(c,Math.cos(a)*130,Math.sin(a)*130,3.8,'#fff3cc')}txt(c,v,0,46,128,{color:'#1b2a52',w:800})});
  const fc=[face(L,'1%'),face(Q,'5%')],shd=stamp(460,460,.5,c=>{c.filter=`blur(${10*LO}px)`;c.fillStyle='#030920';c.beginPath();c.arc(0,0,172,0,7);c.fill()});
  const spin=t=>{const a=ease(t,t0-.05,1.05,'out')*2,b=ease(t,ran-.1,1.55,'io')*4.5;return(a+b)*Math.PI*2/2};
  const coin=S.dyn((c,t)=>{const th=spin(t),k=Math.cos(th),e=30*Math.abs(Math.sin(th)),w=Math.max(.012,Math.abs(k)),dir=Math.sin(th)*k>0?1:-1;c.save();c.globalAlpha*=.6;c.translate(24,40);c.scale(Math.max(.1,w),1);c.drawImage(shd,-230,-230,460,460);c.restore();
    for(let i=0;i<=8;i++){c.fillStyle=i<8?mix('#7a4c0e','#d9a743',i/8):'#f2cf72';c.beginPath();c.ellipse(-dir*e/2+dir*e*i/8*1,0,172*w,172,0,0,7);c.fill()}
    c.save();c.translate(dir*e/2,0);c.scale(w,1);c.drawImage(fc[k>0?0:1],-180,-180,360,360);c.restore()},{x:540,y:812,z:30,order:30});
  coin.set(-1,{s:5.2}).to(t0-.02,{s:1.06},.62,'out').to(ran-.05,{y:760},.7,'out').to(ran+.7,{y:812},.6,'in').to(yr+.05,{y:420,s:.7},.45,'in').hide(yr+.5);coin.t0=cov;
  // two pillars of bone, to scale from zero; the last 9.3 points are a slab of their own
  const pilH=72.1*U,bone=side=>side.d<0?['#f7ebc6','#d9c28a','#a9894c','#5b4326']:['#ffdf8f','#e2a43a','#a8661c','#5a3010'];
  const pil=(side,num,str)=>{const[b1,b2,b3,b4]=bone(side);return free(S,[-168,-4,192,pilH+8],c=>{cut(c,[[[165,6],[187,-2],[187,pilH+4],[165,pilH+4]]],{color:b3,to:b4,lift:0,rough:.4,th:0});cut(c,G.rect(-165,0,330,pilH+4),{color:b1,to:b2,lift:0,rough:.9,th:0,paint:q=>{const sh=G.rect(-165,0,330,pilH+4);M.trabecle(q,sh,{seed:side.d<0?21:34,pitch:54,open:.97,strut:.25,mid:b3,mid2:mix(b3,b4,.5),deep:b4,keep:([x,y])=>Math.abs(x)<150&&y>36&&!(Math.abs(x)<142&&y>14&&y<218)&&!(Math.abs(x)<100&&y>pilH-140)});for(let i=0;i<5;i++)line(q,[[-165,6+i*6],[-60,8+i*6],[60,5+i*6],[165,7+i*6]],{color:b4,w:1.4,a:.32})}});
     cut(c,G.rrect(-138,40,276,158,20),{color:mix(side.c,'#ffffff',.25),to:side.m,lift:7,rough:.6});txt(c,num,0,168,142,{color:'#14213f',w:800,max:262});
     cut(c,G.rrect(-84,pilH-112,168,82,41),{color:'#1b3266',to:'#101c3c',lift:6,rough:.5});txt(c,str,0,pilH-49,60,{color:side.c,w:800})},{z:0,lift:26,res:1.25})};
  const pl=pil(L,'72%','1%'),pr=pil(Q,'81%','5%'),[g1,g2,g3,g4]=bone(Q);
  const slabArt=()=>free(S,[-168,-2,192,SL+3],c=>{cut(c,[[[165,6],[187,-2],[187,SL-6],[165,SL]]],{color:g3,to:g4,lift:0,rough:.4,th:0});cut(c,G.rect(-165,0,330,SL),{color:'#ffe7a6',to:'#e9ae44',lift:0,rough:.9,th:0,paint:q=>{const s=G.rect(-165,0,330,SL);M.trabecle(q,s,{seed:51,pitch:42,open:.97,strut:.27,mid:g3,mid2:mix(g3,g4,.5),deep:g4,keep:([x,y])=>Math.abs(x)<156&&y>18&&y<SL-8});for(let i=0;i<3;i++)line(q,[[-165,4+i*5],[-60,6+i*5],[60,3+i*5],[165,5+i*5]],{color:g4,w:1.4,a:.35})}})},{lift:26,res:1.5});
  const sa=slabArt(),win=clip(G.rect(-100,300,1280,Y0-300),{order:3,z:0},[pl,pr,sa]);
  pl.k.x=[{t:-1e9,d:0,a:XL,b:XL,e:E.lin}];for(const n of[pr,sa])n.k.x=[{t:-1e9,d:0,a:XR,b:XR,e:E.lin}];
  const rise=(n,y,d)=>{n.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];n.from(hl,{y:y+pilH+90},d,'soft')};rise(pl,YL,.95);rise(pr,YL,1.05);rise(sa,YR,1.05);
  // the scale between them
  const rule=free(S,[-40,YL-Y0-200,44,4],c=>{cut(c,G.rect(-26,-100*U-10,52,100*U+12),{color:'brass',lift:0,rough:.4,th:4});for(let i=0;i<=100;i+=5){const y=-i*U,w=i%50?i%10?12:22:36;line(c,[[-24,y],[-24+w,y]],{color:'#4a2c08',w:i%50?2.6:4,a:.9})}},{x:540,y:Y0,z:-40,lift:16,order:1});rule.from(hl-.25,{y:Y0+760},.7,'soft');
  const lvl=S.dyn((c,t)=>{const a=ease(t,hl+.9,.4,'out');if(a<=0)return;for(const[x0,x1,y,s]of[[XL+165,540,YL,L],[XR-165,540,YR,Q]]){c.strokeStyle='rgba(20,10,0,.5)';c.lineWidth=5;c.beginPath();c.moveTo(x0,y+3);c.lineTo(lerp(x0,x1,a),y+3);c.stroke();c.strokeStyle=s.c;c.lineWidth=4;c.beginPath();c.moveTo(x0,y);c.lineTo(lerp(x0,x1,a),y);c.stroke()}},{order:2});
  const plaque=S.tag('Healed',{x:540,y:1196,size:52,color:'navy',sub:'at 1 year',order:7,z:10});plaque.from(hl+.35,{y:'+=260'},.6,'back');
  // the nine points
  const band=S.paper(G.rect(-150,0,300,SL),{x:540,y:YR,color:'#ffe08a',to:'#f2b02a',order:8,z:4,lift:14,thick:3,rough:.7,plies:0,dir:'left',paint:c=>{txt(c,'9 points',0,SL*.5+17,50,{color:'#14213f',w:800})}});band.set(-1,{wipe:0}).to(ni,{wipe:1},.4,'out').exit(at('b4','gap')-.3,{a:0,y:'-=20'},.25);band.t0=ni;
  slab=S.group({x:XR,y:YR,order:40.5});slab.dull=slabArt();slab.gold=S.paper(G.rect(-166,-1,332,SL+2),{px:0,py:0,color:'gold',to:'#ffb52e',lift:0,thick:0,rough:.9,plies:0,a:0,paint:c=>{M.foil(c,-166,-1,332,SL+2,{a:.75,angle:-24})}});slab.glow=S.glow({x:0,y:SL/2,r:300,color:'#ffcf5a',a:0});slab.add(slab.glow,slab.dull,slab.gold);slab.t0=ni;sa.t1=ni;
  slab.gold.to(ni,{a:.82},.35,'out');slab.glow.to(ni,{a:.75},.35,'out').to(ni+.6,{a:.4},.6,'sine');slab.to(ni,{y:YR-12},.3,'back');
  S.sfx(ran,'whoosh',.4).sfx(yr,'whoosh',.6).sfx(hl+.1,'slide',.7).sfx(hl+.95,'thud',.6).sfx(ni,'tick',.8);
  S.cam.to(cov,{s:1,y:0,x:0},.02);
  on(cov,t1,wall,wheel,floor,mols,win,rule,lvl,plaque,band);for(const m of mols)m.t1=hl+.9;
 });

 // ================= b4  the slab comes off and never settles; the trial is only 86 molars =================
 beat('b4',()=>{
  const g=at('b4','gap')-.1,sg=at('b4','significant')-.05,bt=at('b4','but')-.08,sm=at('b4','small')-.05,re=at('b4','real')-.06,t1=B.b5.t0+.12,cv=createCanvas(8,8);
  if(slab){ // hung on two threads, like a mobile
   const th=S.dyn((c,t)=>{const x=slab.get('x',t),y=slab.get('y',t),r=(slab.get('rot',t)+slab.sw.rot*Math.sin((t/slab.sw.period+slab.sw.phase)*2*Math.PI))*R,a=ease(t,g+.1,.5,'out');for(const d of[-1,1]){const X=x+Math.cos(r)*d*128-Math.sin(r)*8,Y=y+Math.sin(r)*d*128+Math.cos(r)*8;c.strokeStyle='rgba(4,8,26,.4)';c.lineWidth=3;c.beginPath();c.moveTo(X+7,Y+4);c.lineTo(x+d*60+14,Y-900);c.stroke();c.strokeStyle='#e9c66a';c.lineWidth=2.6;c.globalAlpha=a;c.beginPath();c.moveTo(X,Y);c.lineTo(x+d*60,Y-900);c.stroke();c.globalAlpha=1}},{order:40.4});
   slab.sway({rot:0,x:0,y:0,period:3.4});slab.sw.rot=1.6;slab.sw.y=5;
   slab.to(g,{y:YR-84},.4,'back').to(g+.42,{x:548,y:650,rot:-5},.85,'io').to(sg+.05,{rot:4,y:'+=26'},.7,'back').to(bt+.05,{x:1112,y:700,rot:82},.75,'io').to(re,{x:1062,rot:70},.8,'back');
   slab.glow.to(g,{a:.75},.3).to(sg,{a:0},.45).to(re,{a:.95},.5,'out');slab.gold.to(sg,{a:0},.45).to(re,{a:.8},.5,'out');for(const n of[slab.dull])n.to(sg,{shade:.46},.45).to(re,{shade:.08},.5);
   on(g,t1,th);slab.t1=t1;S.sfx(g,'snip',.7).sfx(sg,'drop',.6).sfx(re,'tick',.6)}
  S.cam.to(g,{s:1.2,y:-64},1.1,'io').to(bt+.02,{s:1.1,y:-26},.5,'io').to(sm+.1,{s:.8,y:0},1.5,'io');
  // specimen board: every socket empty except 86, 43 molars from each side
  const PX=62,PY=70,X0=540-7*PX,Y1=918-4.5*PY,D8=['.#####.','##...##','##...##','##...##','.#####.','##...##','##...##','##...##','##...##','.#####.'],D6=['.#####.','###..##','##.....','##.###.','###..##','##...##','##...##','##...##','##...##','.#####.'];
  const spots=[D8,D6].flatMap((d,s)=>d.flatMap((row,r)=>[...row].map((k,i)=>k==='#'?{s,x:X0+(i+s*8)*PX,y:Y1+r*PY,r,i:i+s*8}:null).filter(Boolean)));
  if(spots.length!==86)throw Error('86 molars');
  // 12 of 43 and 8 of 43 had not healed: a red root tip
  const pick=(s,n)=>{const a=spots.filter(p=>p.s===s),r=rng(s?77:41),o=a.map((p,i)=>[r(),p]).sort((u,v)=>u[0]-v[0]);o.slice(0,n).forEach(([,p])=>p.red=true)};pick(0,12);pick(1,8);
  const board=free(S,[-360,300,1440,1620],c=>{const gr=c.createLinearGradient(0,300,300,1620);gr.addColorStop(0,'#2b4a88');gr.addColorStop(.5,'#1d3365');gr.addColorStop(1,'#101c3c');c.fillStyle=gr;c.fillRect(-370,290,1820,1340);const so=stamp(60,68,1.6,q=>hole(q,G.rrect(-23,-28,46,56,18),{color:'#0b142c',to:'#152550',depth:7,rough:.2,sh:.9}));for(let j=-6;j<19;j++)for(let i=-8;i<23;i++)put(c,so,X0+i*PX,Y1+j*PY+2);
    for(let j=-6;j<20;j++)line(c,[[-370,Y1+j*PY-34],[1450,Y1+j*PY-34]],{color:'#4a70b4',w:1.4,a:.28})},{order:40,lift:40,res:.95,tex:.3});
  const mk=(s,red)=>stamp(60,72,2.4,c=>{const a=s?['#ffd873','#e09a1c','#fff0bd','#f7bb35']:['#f3e6bd','#cbb27a','#fffdf3','#efe2b8'];if(red)cut(c,G.ellipse(-13,29,8.4,7.6),{color:'#ff6a5c',to:'#b3282c',lift:2,rough:.2});cut(c,'M-23 -10 C-27 4 -26 18 -18 29 C-14 35 -10 32 -9 26 C-7 16 -5 9 0 8 C5 9 7 16 9 26 C10 32 14 35 18 29 C26 18 27 4 23 -10Z',{color:a[0],to:a[1],lift:4,rough:.2,th:2});cut(c,'M-23 -6 C-31 -18 -27 -31 -16 -31 C-8 -31 -6 -26 0 -26 C6 -26 8 -31 16 -31 C27 -31 31 -18 23 -6 C12 0 -12 0 -23 -6Z',{color:a[2],to:a[3],lift:2.4,rough:.2,th:1});line(c,[[-17,-24],[-20,-17],[-18,-11]],{color:'#ffffff',w:3,a:.8});if(red)cut(c,G.ellipse(-13,31,5.4,5),{color:'#ff8a78',to:'#d1383a',lift:1.5,rough:.1})});
  let IM=null;const teeth=S.dyn((c,t)=>{IM=IM||[[mk(0,0),mk(0,1)],[mk(1,0),mk(1,1)]];for(const p of spots){const u=ease(t,bt+.2+(p.i+p.r*.8)*.03,.34,'back');if(u>0)put(c,IM[p.s][p.red?1:0],p.x,p.y-(1-u)*70,.94*Math.min(1.12,.3+.7*u),(1-u)*.8,clamp(u*3))}},{order:40.1});
  // only the counted molars are in the light
  const dark=S.dyn((c,t)=>{const k=ease(t,sm+.1,1.4,'io'),r=lerp(1000,640,k),q=c.createRadialGradient(500,900,r*.52,520,920,r*1.12);q.addColorStop(0,'rgba(5,9,24,0)');q.addColorStop(1,`rgba(4,8,22,${lerp(.35,.86,k)})`);c.fillStyle=q;c.fillRect(-380,280,1840,1360)},{order:40.2});
  const lab=S.tag('Molars followed',{x:540,y:Y1+10*PY+34,size:58,color:'cream',order:40.3});lab.from(sm+.55,{s:.3,a:0},.45,'back');
  for(const n of[board,teeth,dark,lab]){const y=n.get('y',bt);n.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];n.t0=Math.max(n.t0,bt)}
  for(const n of[board,teeth,dark])n.to(bt-.001,{y:1100},0).to(bt,{y:0},.52,'soft');
  on(bt,t1,board,teeth,dark,lab);S.sfx(bt,'slide',.9).sfx(bt+.45,'thud',.5).sfx(sm+.55,'tap',.6);
 });

 // ================= b5  a dark reading room: the light in the films is the result =================
 beat('b5',()=>{
  const t0=B.b5.t0-.24,t1=B.b6.t0,sw=at('b5','Swedish')-.08,mi=at('b5','milder')-.06,ye=at('b5','Years')-.08,le=at('b5','leaned')-.05,ot=at('b5','other')-.06,sg=at('b5','significant')-.05;
  const F0=Y0,V=[74,64.1],XF=[232,848],FW=400,FH=100*U,room=S.group({order:41}),add=(...n)=>{room.add(...n);return n[0]};
  add(free(S,[-160,380,1240,1500],c=>{const g=c.createLinearGradient(0,380,0,1500);g.addColorStop(0,'#101b38');g.addColorStop(1,'#070d20');c.fillStyle=g;c.fillRect(-170,370,1420,1140);for(let i=0;i<9;i++)cut(c,G.rect(-160+i*160,370,154,1140),{color:i%2?'#13203f':'#15244a',to:'#0a1228',lift:5,rough:.6})},{z:-60,lift:40,res:.8}));
  // the viewer: a steel case with two bright wells
  add(free(S,[-130,574,1210,1392],c=>{cut(c,G.rrect(-110,586,1300,790,40),{color:'#53678f',to:'#1d2b4b',lift:0,th:8,rough:.6});cut(c,G.rrect(-96,600,1272,762,34),{color:'#2b3d63',to:'#141f3a',lift:4,rough:.5});for(const x of XF){hole(c,G.rrect(x-FW/2-12,F0-FH-12,FW+24,FH+24,16),{color:'#060b1a',depth:14,rough:.3})}for(let i=0;i<4;i++)dot(c,470+i*46,1340,6,i?'#3c517c':'#ffcf5a',.9)},{z:-30,lift:30,res:1}));
  // the film itself, painted once: a root-filled molar in sound bone
  let ON=null,OFF=null;const film=()=>stamp(FW,FH,1.2,c=>{const ty=F0-128-326*.88-(F0-FH/2),s=.88,Yt=v=>ty+v*s,r=rng(6);c.fillStyle='#0e1d3d';c.fillRect(-FW/2,-FH/2,FW,FH);
    const crest=x=>Yt(34)+10*Math.cos(x/46);c.save();c.beginPath();c.moveTo(-FW/2,FH/2);for(let x=-FW/2;x<=FW/2;x+=8)c.lineTo(x,crest(x));c.lineTo(FW/2,FH/2);c.closePath();c.clip();const g=c.createLinearGradient(0,Yt(20),0,FH/2);g.addColorStop(0,'#c3d9f4');g.addColorStop(1,'#8fb3e2');c.fillStyle=g;c.fillRect(-FW/2,-FH/2,FW,FH);const ce=M.cells(-FW/2-20,Yt(20),FW+40,FH/2-Yt(20)+30,27,14,{jit:.95,strut:6});c.filter=`blur(${1.1*LO}px)`;for(const q of ce){trace(c,[q.q]);c.fillStyle=`rgba(24,52,104,${.45+r()*.3})`;c.fill()}c.filter='none';for(const q of ce)if(r()>.5){trace(c,[q.q]);c.strokeStyle='rgba(240,248,255,.35)';c.lineWidth=1.4;c.stroke()}c.restore();
    line(c,[...Array(51)].map((_,i)=>[-FW/2+i*8,crest(-FW/2+i*8)]),{color:'#f3f9ff',w:5,a:.75});
    for(const[X,main]of[[-352,0],[352,0],[0,1]]){const f=(d,o=0)=>{const q=G.tf(svg(d),{x:X,y:ty,s});return o?G.offset(q,o):q},b=f(D.lowerMolar);c.save();c.beginPath();c.rect(-400,Yt(26),800,900);c.clip();trace(c,f(D.lowerMolar,15));c.fillStyle='#eaf4ff';c.fill();trace(c,f(D.lowerMolar,9));c.fillStyle='#0b1836';c.fill();c.restore();
     trace(c,b);let q=c.createLinearGradient(0,Yt(-300),0,Yt(330));q.addColorStop(0,'#f6fbff');q.addColorStop(.36,'#c9dcf5');q.addColorStop(1,'#a9c5ea');c.fillStyle=q;c.fill();trace(c,f(D.lowerMolarDentin));q=c.createLinearGradient(0,Yt(-240),0,Yt(300));q.addColorStop(0,'rgba(70,104,160,.75)');q.addColorStop(.6,'rgba(84,120,176,.45)');q.addColorStop(1,'rgba(90,126,180,.15)');c.fillStyle=q;c.fill();
     c.save();trace(c,f(D.lowerMolarPulp));c.clip();if(main){c.fillStyle='#ffffff';c.fillRect(-300,-400,600,900);c.fillStyle='rgba(190,214,244,.9)';c.fillRect(-300,Yt(-200),600,Yt(-52)-Yt(-200))}else{c.fillStyle='rgba(28,54,104,.8)';c.fillRect(-600,-400,1200,900)}c.restore();
     if(main){trace(c,G.tf(svg('M-62 -262 L74 -258 L80 -118 L-72 -118Z'),{x:0,y:ty,s}));c.fillStyle='rgba(255,255,255,.93)';c.fill()}}
    const v=c.createRadialGradient(0,0,120,0,0,430);v.addColorStop(0,'rgba(255,255,255,.12)');v.addColorStop(1,'rgba(8,20,54,.35)');c.fillStyle=v;c.fillRect(-FW/2,-FH/2,FW,FH)});
  const on5=t=>{const u=t-sw;if(u<0)return 0;if(u<.5)return[.7,.1,.9,.3,1,.6][Math.floor(u*12)]??1;return 1};
  add(S.dyn((c,t)=>{if(!ON){ON=film();OFF=stamp(FW,FH,.8,q=>{q.drawImage(ON,-FW/2,-FH/2,FW,FH);q.fillStyle='rgba(5,10,28,.80)';q.fillRect(-FW/2,-FH/2,FW,FH)})}
    const e=on5(t);XF.forEach((x,i)=>{const lv=V[i]*ease(t,ye+.15,1.75,'io'),h=lv*U,y=F0-FH/2;put(c,OFF,x,y);if(e>0){c.save();c.beginPath();c.rect(x-FW/2,F0-h-(lv?0:0),FW,h);c.clip();put(c,ON,x,y,1,0,e);c.restore();if(h>4){const s=SIDES[i];let q=c.createLinearGradient(0,F0-h-60,0,F0-h+30);q.addColorStop(0,'rgba(190,224,255,0)');q.addColorStop(.66,'rgba(214,236,255,.5)');q.addColorStop(1,'rgba(214,236,255,0)');c.fillStyle=q;c.fillRect(x-FW/2,F0-h-60,FW,90);c.fillStyle=s.c;c.fillRect(x-FW/2-10,F0-h-3,FW+20,6)}}})},{z:-20}));
  for(const x of XF)add(S.glow({x,y:1080,r:470,color:'#8fc4ff',a:0,z:-10}).to(ye+.2,{a:.32},1.6));
  // clips and glass shine
  add(free(S,[-60,596,1140,1330],c=>{for(const x of XF){for(const d of[-1,1]){cut(c,G.rrect(x+d*118-46,598,92,44,9),{color:'steel',lift:6,rough:.3,cyl:'y'});cut(c,G.rrect(x+d*118-30,608,60,9,4),{color:'#8ea1bd',lift:1,rough:.1})}c.save();c.beginPath();c.rect(x-FW/2,F0-FH,FW,FH);c.clip();c.fillStyle='rgba(255,255,255,.05)';c.beginPath();c.moveTo(x-60,F0-FH);c.lineTo(x+90,F0-FH);c.lineTo(x-130,F0);c.lineTo(x-280,F0);c.fill();c.restore()}},{z:0,lift:8,res:1}));
  // year wheel: six turns
  const wh=add(free(S,[-112,-112,112,114],c=>{const pol=(r,a)=>[Math.cos(a*R)*r,Math.sin(a*R)*r],SE=['#6d9fdf','#7ab58a','#e8b040','#cf7440'];cut(c,G.star(0,0,102,109,40),{color:'#a8701c',to:'#5b3a10',lift:0,th:3,rough:.1});cut(c,G.ellipse(0,0,102),{color:'brass',lift:2,rough:.2});for(let i=0;i<12;i++){const a=-90+i*30;cut(c,G.arc(0,0,66,97,a-13.6,a+13.6),{color:SE[[0,0,1,1,1,2,2,2,3,3,3,0][i]],to:'#22386c',lift:3,rough:.2})}cut(c,G.ellipse(0,0,60),{color:'#24407c',to:'#14234a',lift:3,rough:.2});for(let i=0;i<16;i++)cut(c,[[pol(20,i*22.5-6),pol(i%2?42:54,i*22.5),pol(20,i*22.5+6)]],{color:'#f0c14e',to:'#a8701c',lift:1.4,rough:.1});cut(c,G.ellipse(0,0,22),{color:'gold',lift:3,rough:.1})},{x:540,y:958,z:8,lift:14,res:1.8}));
  wh.to(ye,{rot:2160},2.05,'io');
  // a small Swedish flag on the case
  const fl=S.group({x:470,y:900});add(fl);fl.add(free(S,[-10,-262,10,40],c=>{cut(c,G.rrect(-4.5,-244,9,284,4),{color:'steel',cyl:'x',lift:0,rough:.1});cut(c,G.ellipse(0,-250,9),{color:'gold',lift:2,rough:0})},{lift:8}),
   S.dyn((c,t)=>{const n=18,w=168,h=104;for(let i=0;i<n;i++){const x=i*w/n,k=i/n,y=Math.sin(t*3.4-k*5)*7*k,y2=Math.sin(t*3.4-(k+1/n)*5)*7*(k+1/n),sl=(y2-y)/(w/n);c.save();c.transform(1,sl,0,1,4+x,-236+y);const inC=x+w/n>w*.3&&x<w*.42;c.fillStyle=inC?'#ffcc33':'#1f66b0';c.fillRect(0,0,w/n+.8,h);c.fillStyle='#ffcc33';c.fillRect(0,h*.42,w/n+.8,h*.17);c.fillStyle=`rgba(${sl>0?'4,10,34':'255,255,255'},${Math.min(.34,Math.abs(sl)*1.1)})`;c.fillRect(0,0,w/n+.8,h);c.restore()}},{}));
  fl.from(sw,{y:1180},.55,'back');
  // strengths flip to the ones this trial used
  const pill=(x,v,s)=>add(free(S,[-124,-56,124,60],c=>{cut(c,G.rrect(-120,-52,240,104,52),{color:'#27488c',to:'#14234a',lift:0,rough:.4,th:4});txt(c,v,0,30,84,{color:s.c,w:800})},{x,y:712,z:14,lift:16,res:1.4}));
  [['1%','0.5%'],['5%','3%']].forEach(([a,b],i)=>{const p=pill(XF[i],a,SIDES[i]),q=pill(XF[i],b,SIDES[i]),t=mi+i*.16;p.to(t,{fold:88},.2,'in').hide(t+.2);q.from(t+.2,{fold:-88},.26,'back');S.sfx(t+.1,'flip',.6)});
  // results
  [['74%',0],['64%',1]].forEach(([v,i])=>{const s=SIDES[i];add(free(S,[-142,-82,144,86],c=>{cut(c,G.rrect(-138,-79,276,158,20),{color:mix(s.c,'#ffffff',.25),to:s.m,lift:0,rough:.6,th:4});txt(c,v,0,49,142,{color:'#14213f',w:800,max:262})},{x:XF[i],y:F0-64.1*U+104,z:16,lift:18,res:1.3})).from(le-.1+i*.14,{s:1.7,a:0},.36,'back').sfx(le+.05+i*.14,'tap',.6)});
  add(S.tag('No apical\nlesion',{x:540,y:1192,size:48,color:'navy',sub:'at about 6 years',z:18})).from(ye+.35,{y:'+=240',a:0},.6,'back');
  // the gap now sits on the other side, then loosens again
  const h=(V[0]-V[1])*U,strip=S.group({x:XF[0],y:F0-V[0]*U});add(strip);
  const gl=S.glow({x:0,y:h/2,r:330,color:'#ffcf5a',a:0}),st=S.paper(G.rect(-FW/2,0,FW,h),{px:0,py:0,color:'gold',to:'#ffb52e',lift:20,thick:4,rough:.8,plies:0,paint:c=>{M.foil(c,-FW/2,0,FW,h,{a:.7,angle:-24});for(let i=1;i<10;i++)line(c,[[-FW/2+i*FW/10,0],[-FW/2+i*FW/10,i===5?h*.5:h*.28]],{color:'#7a4a0a',w:2.4,a:.5})}});strip.add(gl,st);
  strip.sway({rot:0,y:0,period:3.6});strip.t0=ot;st.set(-1,{a:0}).to(ot,{a:1},.3,'out');gl.to(ot,{a:.9},.3).to(sg,{a:0},.4);strip.to(ot,{x:XF[0]-10,y:'-=10'},.35,'back').to(sg,{x:540,y:846,rot:-4},.8,'back').to(sg+.85,{rot:3},.7,'sine');st.to(sg,{shade:.5},.5);
  add(S.dyn((c,t)=>{const a=ease(t,sg+.1,.5,'out');if(a<=0)return;const x=strip.get('x',t),y=strip.get('y',t),r=strip.get('rot',t)*R;for(const d of[-1,1]){const X=x+Math.cos(r)*d*160,Y=y+Math.sin(r)*d*160+6;c.strokeStyle=`rgba(233,198,106,${a})`;c.lineWidth=2.6;c.beginPath();c.moveTo(X,Y);c.lineTo(x+d*76,Y-900);c.stroke()}},{z:0}));
  room.set(-1,{x:1300}).to(t0,{x:0},.46,'out');on(t0,t1+.5,room);room.to(t1-.06,{y:-1000},.55,'in');
  S.cam.to(t0,{s:1,y:0,x:0},.4,'io');
  S.sfx(t0,'slide',.9).sfx(sw,'tick',.6).sfx(ye,'whoosh',.5).sfx(ot,'tick',.8).sfx(sg,'snip',.6);
 });

 // ================= b6  two patients, one molar between them: the pain changes sides with the pulp =================
 beat('b6',()=>{
  const t0=B.b6.t0-.14,t1=B.b7.t0+.36,sp=at('b6','split')-.06,we=at('b6','weaker')-.06,hu=at('b6','hurt')-.06,ne=at('b6','necrotic')-.08,bu=at('b6','but')-.1,mo=at('b6','more')-.06,ir=at('b6','irreversible')-.08,dv=B.b7.t0-.24;
  const CX=540,CY=850,BY=1520,PX=[166,914],PS=1.44;
  // an alcove of waves, deeper toward the tooth, cut along the seam
  const wall=free(S,[-140,400,1220,1460],c=>{c.fillStyle='#17142f';c.fillRect(-150,390,1380,1080);for(let k=0;k<9;k++){const r=960-k*100,n=22+(8-k)*7,f=k/8,q=G.star(CX,CY,r-9,r+7,n,k*4);
     hole(c,q,{color:mix('#273a72','#7a2f45',f),to:mix('#141c42','#3d1730',f),depth:13,rough:.4,sh:.75,paint:g=>{for(const s of SIDES){g.fillStyle=s.d<0?'rgba(247,237,194,.10)':'rgba(255,176,40,.13)';g.fillRect(s.d<0?-200:CX,380,s.d<0?740:760,1100)}const w=[];for(let i=0;i<n;i++){const a=i/n*6.283;w.push([[CX+Math.cos(a)*(r-86),CY+Math.sin(a)*(r-86)],[CX+Math.cos(a)*(r-26),CY+Math.sin(a)*(r-26)]])}M.lines(g,w,{color:mix('#0c1230','#2a0c1c',f),w:2,a:.34})}})}
     const l=c.createRadialGradient(CX,CY-60,60,CX,CY,720);l.addColorStop(0,'rgba(255,214,150,.42)');l.addColorStop(.35,'rgba(255,190,120,.10)');l.addColorStop(1,'rgba(6,6,24,.6)');c.fillStyle=l;c.fillRect(-150,390,1380,1080)},{z:-260,lift:0,shadow:0,res:.9});
  // pain runs outward along the waves on one side
  const run=[[hu,mo-.15,1],[mo,t1,-1]],waves=S.dyn((c,t)=>{for(const[a,b,d]of run){if(t<a||t>b)continue;const w=Math.min(1,(t-a)/.2)*clamp((b-t)/.25);c.save();c.beginPath();c.rect(d<0?-200:CX,380,760,1100);c.clip();for(let k=0;k<6;k++){const u=((t-a)*.62+k/6)%1,first=(t-a)*.62+k/6-1+1/6,r=190+u*760;if(first<0&&u>(t-a)*.9)continue;const A=w*Math.sin(Math.PI*clamp(u*1.05))**.8;c.beginPath();c.arc(CX,CY,r,d<0?Math.PI*.5:-Math.PI*.5,d<0?Math.PI*1.5:Math.PI*.5);c.lineWidth=34-14*u;c.strokeStyle=`rgba(255,84,58,${.34*A})`;c.stroke();c.lineWidth=7;c.strokeStyle=`rgba(255,196,120,${.62*A})`;c.stroke()}c.restore()}},{z:-250});
  // dental chairs
  const chair=(x,d)=>free(S,[-300,-760,300,40],c=>{cut(c,'M-150 -470 C-236 -440 -262 -300 -262 -60 L-262 60 L262 60 L262 -60 C262 -300 236 -440 150 -470 Q0 -500 -150 -470Z',{color:'#31518f',to:'#131f42',lift:0,th:9,rough:.8,paint:q=>{for(let i=-3;i<=3;i++)line(q,[[i*62,-500],[i*76,60]],{color:'#0c1530',w:4,a:.6});for(let i=-3;i<=3;i++)line(q,[[i*62+4,-500],[i*76+4,60]],{color:'#7fa0d6',w:2,a:.35})}});for(const u of[-1,1])cut(c,G.rrect(u*70-13,-560,26,120,6),{color:'steel',cyl:'x',lift:6,rough:.2});cut(c,G.rrect(-172,-742,344,250,74),{color:'#3f66ad',to:'#1a2c5c',lift:14,th:9,rough:.6,paint:q=>{line(q,[[-150,-616],[150,-616]],{color:'#0c1530',w:4,a:.5});line(q,[[-150,-612],[150,-612]],{color:'#8fb0e6',w:2,a:.4});for(let i=-7;i<=7;i++)line(q,[[i*20-5,-724],[i*20+5,-724]],{color:'#e9c66a',w:3,a:.75})}})},{x,y:BY-96,s:1.04,z:-90,lift:26,res:1});
  const ch=PX.map((x,i)=>chair(x,i?1:-1));
  const pe=[K.person(S,{x:PX[0],y:BY,s:PS,z:-14,skin:'brown',hair:'long',hairColor:'black',clothes:'#c9ac55',mood:'calm',pose:'rest'}),K.person(S,{x:PX[1],y:BY,s:PS,z:-14,skin:'light',hair:'short',hairColor:'grey',clothes:'#d98a16',mood:'calm',pose:'rest'})];pe[0].set(-1,{sx:-1});
  // where it hurts
  const burst=(x,y)=>{const g=S.group({x,y,z:16});g.add(S.glow({x:0,y:0,r:210,color:'#ff6a4a',a:.8}),free(S,[-96,-96,96,98],c=>{for(const[a,b,n,k,l]of[[52,92,12,'#e5402f',0],[38,68,12,'#ff8a3a',5],[22,44,12,'#ffe08a',5]])cut(c,G.star(0,0,a,b,n,k==='#ff8a3a'?15:0),{color:k,to:mix(k,'#8a1420',.3),lift:l,th:3,rough:.2})},{lift:16,res:1.4}));return g},bs=[burst(PX[0]+138,958),burst(PX[1]-138,958)];
  // the names stand on the bibs
  const plate=(i,s)=>free(S,[-142,-50,142,54],c=>{cut(c,G.rrect(-138,-46,276,92,16),{color:mix(SIDES[i].c,'#ffffff',.25),to:SIDES[i].m,lift:0,rough:.6,th:4});txt(c,s,0,22,62,{color:'#14213f',w:800,max:250})},{x:PX[i]+(i?6:-6),y:1262,z:24,lift:14,res:1.4}),pl=[plate(0,'Weaker'),plate(1,'Stronger')];
  pl[0].from(we,{s:1.6,a:0},.34,'back');pl[1].from(we+.24,{s:1.6,a:0},.34,'back');S.sfx(we+.08,'tap',.6).sfx(we+.32,'tap',.6);
  // a slice of jaw with one molar in it
  const mk=p=>K.tooth(S,{kind:'lowerMolar',x:0,y:0,s:1,pulp:p}),jaw=K.jaw(S,{x:CX,y:882,s:.98,neighbours:false,gap:1100,seed:9,pulp:'pdl'});
  jaw.parts.tooth.kids=jaw.parts.tooth.kids||[];const red=mk('red'),rp=red.parts.pulp;red.kids=[rp];jaw.add(red);
  const hot=S.glow({x:0,y:-90,r:250,color:'#ff5a3c',a:0});jaw.add(hot);
  const bx=[318,762],slice=clip(G.rect(bx[0],380,bx[1]-bx[0],1100),{z:34},jaw),edge=x=>S.paper(G.rect(-6,0,12,520),{x,y:x<540?962:962,px:0,py:0,color:'gold',to:'gold2',lift:9,thick:3,rough:.5,plies:0,rich:false}),eg=S.group({z:34});eg.add(edge(bx[0]),edge(bx[1]));
  for(const n of[rp]){n.set(-1,{wipe:0}).to(bu,{wipe:1},.75,'io')}if(rp.o)rp.o.dir='up';
  hot.to(bu+.2,{a:.8},.4,'out').to(mo+.1,{a:.35},.4).to(ir+.05,{a:.7},.3).to(ir+.5,{a:.4},.5,'sine');
  // the state of the pulp, on a board that flips
  const board=(a,b,k,k2,ink)=>free(S,[-196,-78,196,84],c=>{cut(c,G.rrect(-190,-74,380,148,20),{color:k,to:k2,lift:0,rough:.7,th:5});cut(c,G.rrect(-178,-62,356,124,13),{color:mix(k,'#ffffff',.08),to:k2,lift:0,rim:-.8,rough:.4});txt(c,a,0,-6,56,{color:ink,w:800,max:340});txt(c,b,0,48,50,{color:ink,w:700,max:340})},{x:540,y:1290,z:46,order:44.5,lift:20,res:1.4}),bn=board('Necrotic','pulp','#54402f','#2a1c12','#fff0d0'),bi=board('Irreversible','pulpitis','#e2503f','#97202a','#fff6e6');
  bn.from(hu-.2,{y:1500},.45,'back').to(ne,{s:1.08},.14,'out').to(ne+.14,{s:1},.25,'bounce').to(ir-.02,{fold:88},.17,'in').hide(ir+.15);bi.from(ir+.15,{fold:-88},.26,'back').to(ir+.5,{s:1.06},.14,'out').to(ir+.64,{s:1},.3,'io');S.sfx(hu-.05,'slide',.5).sfx(ir+.08,'flip',.8);
  // right side hurts, then left side hurts
  const ow=(p,b,t,o)=>{p.mood(t,'pain');p.pose(t-.05,'cheek',.42,'back');p.nod(t+.45,9,.3,'io').nod(t+.8,5,.4,'io');b.from(t+.06,{s:.1,a:0},.32,'back');for(let q=t+.42,i=0;q<o-.3;q+=.3,i++)b.to(q,{s:i%2?1.1:.94,rot:i%2?9:-5},.3,'sine');b.exit(o,{s:.2},.22);S.sfx(t+.05,'pop',.8)};
  ow(pe[1],bs[1],hu+.1,mo-.12);pe[1].mood(mo+.02,'calm');pe[1].pose(mo,'rest',.5);ow(pe[0],bs[0],mo+.12,t1);
  pe[0].nod(hu+.3,-4,.5,'io');
  // light goes to the calm one
  const li=PX.map(x=>S.glow({x,y:800,r:430,color:x<540?'#fff0c0':'#ffc24a',a:0,z:-60}));li[0].to(hu+.1,{a:.42},.4).to(mo,{a:0},.3);li[1].to(mo+.1,{a:.42},.4);
  // dark lamp edges in front
  on(t0,t1,wall,waves,ch,pe,pl,li,slice,eg,bn,bi);for(const b of bs)b.t1=Math.min(b.t1,t1);
  S.cam.to(t0,{s:1.05,x:0,y:-6},.02).to(t0+.1,{s:1,y:0},1.6,'io').to(hu,{x:16,s:1.03},.9,'io').to(mo,{x:-16,s:1.03},.9,'io').to(dv,{x:0,s:1,y:0},.3,'io');
  // dive into the chamber
  const Z=2.9,DX=540,DY=770;for(const n of[slice,eg]){const o={x:0,y:0};n.to(dv,{s:Z,x:DX*(1-Z)+o.x,y:DY*(1-Z)+o.y},.5,'in')}bi.exit(dv,{y:'+=260'},.3);S.sfx(dv,'whoosh',.8);
 });

 // ================= b7  inside the canal, looking down to the foramen =================
 beat('b7',()=>{
  const t0=B.b7.t0-.12,t1=B.b8.t0+.16,cu=at('b7','cut')-.06,si=at('b7','similarly')-.05,ge=at('b7','generous')-.12,fr=at('b7','frequent')-.12,ri=at('b7','rinsing')-.12,CX=540,CY=968,RA=.752,N=10;
  const rad=k=>930*Math.pow(RA,k),circ=(x,y,r,n=90)=>[...Array(n)].map((_,i)=>[x+Math.cos(i/n*6.283)*r,y+Math.sin(i/n*6.283)*r]);
  const lip=(k,o=0)=>{const r=rad(k),s=noise1(k+3);return[[...Array(150)].map((_,i)=>{const a=i/150*6.283,w=1+.018*Math.sin(a*3+k*1.3)+.012*Math.sin(a*7+k*2.1)+.008*Math.sin(a*13+k);return[CX+Math.cos(a)*(r*w+o),CY+Math.sin(a)*(r*w+o)]})]};
  const world=clip(t=>{const u=ease(t,t0,.46,'io');if(u>=1)return[[[-300,300],[1380,300],[1380,1600],[-300,1600]]];if(u<=0)return null;return[circ(540,lerp(790,CY,u),lerp(4,1240,Math.pow(u,1.7)))]},{z:0,order:42.5}),add=(...n)=>{world.put(n);return n[0]};
  // the foramen far below
  add(free(S,[CX-150,CY-150,CX+150,CY+150],c=>{c.fillStyle='#120906';c.fillRect(CX-160,CY-160,320,320);for(let k=0;k<4;k++)hole(c,G.blob(CX,CY,74-k*17,70-k*16,{seed:k+2,amp:.05}),{color:['#6b4322','#4a2a14','#2c160b','#080303'][k],to:['#3a210f','#27130a','#160905','#000000'][k],depth:9-k,rough:.3});const g=c.createRadialGradient(CX-14,CY-16,2,CX,CY,72);g.addColorStop(0,'rgba(255,176,90,.0)');g.addColorStop(1,'rgba(0,0,0,.35)');c.fillStyle=g;c.fillRect(CX-160,CY-160,320,320)},{z:-300,lift:0,shadow:0,res:1.4,tex:.1}));
  // terraces of dentin, every tubule mouth with its bright collar
  for(let k=N-1;k>=0;k--){const r0=rad(k),r1=rad(k+1),f=k/(N-1),out=k?[...lip(k,r0*.34)]:[[[-300,300],[1380,300],[1380,1600],[-300,1600]]],sh=G.add(out,lip(k+1)),R2=k?r0*1.4:900;
   const n=free(S,k?[CX-R2,CY-R2,CX+R2,CY+R2]:[-300,300,1380,1600],c=>{const p=mix('#f6e9bd','#3b2412',Math.pow(f,.72)),q=mix('#fcbf38','#4a240a',Math.pow(f,.72));
     cut(c,sh,{color:p,to:mix(p,'#2a1608',.25),lift:0,rough:0,th:0,rim:1.5,paint:g=>{for(const s of SIDES){const v=s.d<0?p:q,z=g.createRadialGradient(CX,CY,r1*.96,CX,CY,k?r0*1.06:760);z.addColorStop(0,mix(v,'#ffffff',.24*(1-f)));z.addColorStop(.35,v);z.addColorStop(1,mix(v,s.d<0?'#5b4a24':'#7a3a04',.5));g.fillStyle=z;g.fillRect(s.d<0?-400:CX,200,s.d<0?940:960,1500)}
       const r=rng(k*7+5),rows=k?3:4,A=[];
       // fine collagen weave between the tubules
       const w=[];for(let j=0;j<rows*5;j++){const rr=lerp(r1*1.03,k?r0*1.02:820,(j+.5)/(rows*5));for(let i=0;i<40;i++){const a=(i+r())/40*6.283,l=.05+r()*.07;w.push([[CX+Math.cos(a)*rr,CY+Math.sin(a)*rr],[CX+Math.cos(a+l)*(rr+r()*3),CY+Math.sin(a+l)*(rr+r()*3)]])}}M.lines(g,w,{color:'#6a3d14',w:Math.max(.8,2.2*(1-f)),a:.24});
       for(let j=0;j<rows;j++){const rr=lerp(r1*1.07,k?r0*.985:815,(j+.45)/rows),ta=rr*.0365,n=Math.floor(6.283*rr/(ta*3.55));for(let i=0;i<n;i++){const a=(i+(j%2)*.5+(r()-.5)*.36)/n*6.283,ro=rr*(1+(r()-.5)*.026),x=CX+Math.cos(a)*ro,y=CY+Math.sin(a)*ro;if(Math.abs(x-CX)<ta*1.9||r()<.05)continue;const e=ta*(.86+r()*.32),b=e*.62,right=x>CX;g.save();g.translate(x,y);g.rotate(a+Math.PI/2);
          g.fillStyle=right?`rgba(255,236,170,${.9-.62*f})`:`rgba(255,253,236,${.92-.6*f})`;g.beginPath();g.ellipse(0,0,e*1.42,b*1.5,0,0,7);g.fill();g.strokeStyle='rgba(80,40,8,.42)';g.lineWidth=Math.max(.7,e*.1);g.stroke();
          const h=g.createLinearGradient(0,-b,0,b);h.addColorStop(0,'#1b0b03');h.addColorStop(1,right?'#6d3a08':'#5b4322');g.fillStyle=h;g.beginPath();g.ellipse(0,0,e,b,0,0,7);g.fill();g.strokeStyle='rgba(255,244,206,.7)';g.lineWidth=Math.max(.6,e*.09);g.beginPath();g.ellipse(0,0,e*.98,b*.98,0,.3,2.8);g.stroke();g.restore()}}
       // wet light on the upper left of every terrace
       for(let i=0;i<7;i++){const a=(200+i*11+r()*6)*R,l=.05+r()*.1,rr=lerp(r1*1.05,k?r0:700,.2+r()*.6);line(g,[0,1,2,3,4].map(u=>[CX+Math.cos(a+l*u/4)*rr,CY+Math.sin(a+l*u/4)*rr]),{color:'#ffffff',w:Math.max(1.4,rr*.012),a:.5*(1-f*.6)})}}})},{z:-26*k+30,lift:12+10*(1-f),res:k<2?.9:1.1,tex:.25});add(n)}
  // the two solutions, kept apart by one gold plate
  add(S.paper([[[CX-15,300],[CX+15,300],[CX+1.5,CY-58],[CX-1.5,CY-58]]],{px:0,py:0,color:'gold',to:'gold2',z:26,lift:14,thick:3,rough:.3,plies:0}));add(S.paper([[[CX-1.5,CY+58],[CX+1.5,CY+58],[CX+19,1600],[CX-19,1600]]],{px:0,py:0,color:'gold',to:'gold2',z:26,lift:14,thick:3,rough:.3,plies:0}));
  // cocci in pairs and short chains, the same nine on each side
  const kinds=[[[-30,6,0],[24,-10,.2]],[[-52,16,.3],[-6,-8,0],[42,6,.2]],[[-26,-20,.4],[24,-14,0],[2,30,.1],[52,26,.3]]],germ=(q,dead)=>stamp(190,150,2,c=>{for(const[x,y,a]of q)cut(c,G.tf(G.ellipse(0,0,31,26),{x,y,rot:a*60}),{color:dead?'#d9cbe6':'#a884ff',to:dead?'#a795bd':'#4a2aa8',lift:9,th:6,rough:.5,paint:g=>{const r=rng(Math.round(x+90));for(let i=0;i<11;i++){const u=r()*6.28,v=Math.sqrt(r())*22;dot(g,x+Math.cos(u)*v,y+Math.sin(u)*v*.8,1.4+r()*2.4,dead?'#8d7aa6':'#6b45d6',.7)}g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x-10,y-11,9,5,-.5,0,7);g.fill();if(dead)line(g,[[x-14,y-20],[x-2,y-4],[x-10,y+4],[x+6,y+20]],{color:'#4b3a66',w:4,a:.8})}})});
  let KI=null;const SPOT=[[150,-262,0,cu+.05],[330,-214,2,cu+.2],[226,-104,1,cu+.35],[452,-60,1,si],[470,132,0,si+.18],[338,24,2,9e9],[196,92,1,ge+.32],[300,196,0,fr+.3],[126,236,2,ri+.3]],P=[];
  SPOT.forEach(([x,y,k,t],i)=>{for(const s of[-1,1])P.push({x:x*s+(s<0?6:0),y:y+(s<0?5:0),k,t:t+(s<0?.02:0),i,s})});
  add(S.dyn((c,t)=>{KI=KI||kinds.map(q=>[germ(q,0),germ(q,1)]);for(const p of P){const u=clamp((t-p.t)/.95),h=Math.hypot(p.x,p.y)/390,w=1+.022*Math.sin(t*2.6+p.i*1.7),e=Math.pow(clamp((u-.24)/.76),2),m=1+e*2.1,a=1-clamp((u-.66)/.34),x=CX+p.x*m,y=CY+p.y*m,r=(p.i*37%60-30)*R*p.s+e*1.4*p.s;if(a<=0)continue;const d=clamp(u/.22);
     c.save();c.globalAlpha*=.3*a;c.fillStyle='#1c0c04';c.beginPath();c.ellipse(x+9*h,y+14*h,64*h*m,40*h*m,r,0,7);c.fill();c.restore();put(c,KI[p.k][0],x,y,h*m*w*.98,r,a*(1-d));if(d>0)put(c,KI[p.k][1],x,y,h*m*(1+.1*Math.sin(d*3.14)),r,a*d)}},{z:34}));
  // each rinse comes back up toward us as rings of fresh solution and foam
  const RN=[[ge,2],[fr,3],[ri,4]],FO=[...Array(26)].map((_,i)=>{const r=rng(i+60);return{a:r()*6.283,d:r()*.5,s:.12+r()*.34,w:r()}});
  add(S.dyn((c,t)=>{for(const[te,n]of RN){for(let j=0;j<n;j++){const v=(t-te-.12-j*.17)/1.05;if(v<=0||v>=1)continue;const r=58*Math.exp(v*3.05),a=Math.sin(Math.PI*Math.min(1,v*1.02))**.6;for(const s of SIDES){c.beginPath();c.arc(CX,CY,r,s.d<0?Math.PI/2+.02:-Math.PI/2+.02,s.d<0?Math.PI*1.5-.02:Math.PI/2-.02);c.lineWidth=r*.17;c.strokeStyle=s.d<0?`rgba(255,252,226,${.4*a})`:`rgba(255,214,96,${.44*a})`;c.stroke();c.lineWidth=r*.035;c.strokeStyle=`rgba(255,255,255,${.78*a})`;c.stroke()}}
     for(const f of FO){const v=(t-te-.16-f.d)/1.1;if(v<=0||v>=1)continue;const r=52*Math.exp(v*3.1),k=f.s*r/210;put(c,bub(),CX+Math.cos(f.a+v*.5)*r,CY+Math.sin(f.a+v*.5)*r,k,0,Math.min(1,v*5)*(1-v*v*v))}}},{z:44}));
  // two side-vented needles reach past us into the canal
  const W0=126,W1=42,LL=560,tube=()=>free(S,[-90,-LL-60,90,8],c=>{const sh=svg(`M${-W0/2} ${-LL-60} L${-W1/2} -20 Q${-W1/2} 4 0 4 Q${W1/2} 4 ${W1/2} -20 L${W0/2} ${-LL-60}Z`);cut(c,sh,{color:'steel',lift:0,th:0,rough:0,rim:0,paint:q=>{for(let y=-LL-60;y<6;y+=4){const f=clamp(-y/LL),w=lerp(W1,W0,f)*1.02,g=q.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,'#46536b');g.addColorStop(.16,'#aebccd');g.addColorStop(.32,'#ffffff');g.addColorStop(.5,'#c6d1de');g.addColorStop(.78,'#6d7d96');g.addColorStop(1,'#27324a');q.fillStyle=g;q.fillRect(-w/2-2,y,w+4,5)}const d=q.createLinearGradient(0,-LL,0,0);d.addColorStop(0,'rgba(8,12,34,.62)');d.addColorStop(.6,'rgba(8,12,34,.06)');d.addColorStop(1,'rgba(90,50,10,.2)');q.fillStyle=d;q.fillRect(-100,-LL-70,200,LL+90)}});hole(c,G.rrect(-9,-78,18,52,9),{color:'#141c30',depth:5,rough:0})},{lift:44,res:1.1});
  const nd=[-1,1].map(s=>{const n=tube(),x=CX+s*122,y=CY-128;n.k.x=[{t:-1e9,d:0,a:x,b:x,e:E.lin}];n.k.y=[{t:-1e9,d:0,a:y,b:y,e:E.lin}];n.set(-1,{rot:s*41,z:70});n.from(ge-.34,{x:x+s*330,y:y-380},.46,'soft');for(const q of[ge+.3,fr,ri])n.to(q,{x:x-s*13,y:y+15},.16,'out').to(q+.2,{x,y},.3,'io');return add(n)});
  // what is in them
  const tag=add(S.tag('LAB',{x:540,y:664,size:44,color:'navy',z:50}));tag.from(t0+.34,{y:560},.4,'back').sway({rot:1.2,period:5});
  const num=(s,x,k)=>add(S.text(s,{x,y:1268,size:122,color:'navy',to:'#0d1730',lift:12,thick:6,z:40,res:1.4}));num('1%',150).from(t0+.36,{y:1460},.42,'back');num('5.25%',884).from(t0+.46,{y:1460},.42,'back');
  on(t0,t1,world);S.cam.to(t0+.05,{x:-8,y:0,s:1},.4,'io').to(t0+.6,{x:12,s:1.05},6.4,'sine');
  S.sfx(cu,'pop',.7).sfx(si,'pop',.7).sfx(ge-.2,'slide',.6).sfx(ge+.05,'whoosh',.6).sfx(fr+.05,'whoosh',.6).sfx(ri+.05,'whoosh',.7);
 });

 // ================= b8  the guideline opens like a pop-up book: nine flasks from pale to deep gold, one molar =================
 beat('b8',()=>{
  const t0=B.b8.t0-.26,t1=B.b9.t0+.36,ac=at('b8','accepts')-.16,one=at('b8','1%')-.1,five=at('b8','5%')+.12,fa=at('b8','favors')-.08,no=at('b8','no')-.05,sg=at('b8','single')-.04,HX=540,HY=1296,AN=50,NF=9;
  const set=S.group({order:43}),add=(...n)=>{set.add(...n);return n[0]};
  // a library at night
  add(free(S,[-140,420,1220,1480],c=>{const r=rng(17);c.fillStyle='#0c1124';c.fillRect(-150,410,1380,1080);for(let j=0;j<4;j++){const y=690+j*232;let x=-140;while(x<1220){const w=34+r()*44,h=148+r()*52,k=['#26407a','#1b3266','#5b2f44','#214f56','#6a4a22','#38507f','#3a2a52'][Math.floor(r()*7)],tl=r()<.12?(r()-.5)*.16:0;c.save();c.translate(x+w/2,y);c.rotate(tl);cut(c,G.rrect(-w/2,-h,w-3,h,4),{color:mix(k,'#0c1124',.18),to:mix(k,'#060a18',.62),cyl:'x',lift:4,rough:.4});c.fillStyle='rgba(233,188,90,.5)';c.fillRect(-w/2+3,-h+18,w-9,3);c.fillRect(-w/2+3,-h+25,w-9,2);c.fillRect(-w/2+3,-30,w-9,3);if(r()>.45)c.fillRect(-w/2+w*.3,-h*.62,w*.35,h*.2);c.restore();x+=w}cut(c,G.rect(-150,y,1380,26),{color:'#5a3c20',to:'#2a1a0c',lift:9,rough:.7})}
    const l=c.createRadialGradient(540,1000,80,540,980,760);l.addColorStop(0,'rgba(255,206,120,.5)');l.addColorStop(.4,'rgba(255,190,100,.12)');l.addColorStop(1,'rgba(4,6,18,.62)');c.fillStyle=l;c.fillRect(-150,410,1380,1080)},{z:-240,lift:0,shadow:0,res:.8}));
  // the pop-up fan, pleat by pleat
  const cur=t=>lerp(-AN-9,AN+9,ease(t,one-.1,five-one+.2,'io')),pp=(r,a)=>[HX+Math.sin(a*R)*r,HY-Math.cos(a*R)*r];
  const pleats=free(S,[-190,560,1270,1330],c=>{const n=30,st=(2*AN+18)/n;for(let i=0;i<n;i++){const a=-AN-9+i*st,o=i%2?704:690;cut(c,[[pp(150,a),pp(o,a),pp(o+13,a+st/2),pp(o,a+st),pp(150,a+st)]],{color:i%2?'#33589f':'#1d3468',to:i%2?'#1b3266':'#101d40',lift:4,rough:.4,rim:1})}for(const q of[668,652])line(c,[...Array(61)].map((_,i)=>pp(q,-AN-9+i*(2*AN+18)/60)),{color:'#e9bc5a',w:q>660?5:2.4,a:.85});for(let i=0;i<n;i++)dot(c,...pp(636,-AN-9+(i+.5)*st),3.4,'#f2cf72',.8)},{lift:22,res:1,z:-60});
  const wedge=t=>{const a1=cur(t),a0=-AN-10,p=[[HX,HY]];if(a1<=a0+1.2)return null;for(let i=0;i<=24;i++)p.push(pp(900,lerp(a0,a1,i/24)));return[p]};add(clip(wedge,{z:-60},pleats));
  // nine flasks, every one lit the same
  const flask=u=>{const a=mix(L.c,'#f6ae1c',u),m=mix(L.m,'#cf7d0c',u),k=mix(L.k,'#87480a',u);return free(S,[-70,-690,70,-300],c=>{const o='M-19 -330 L19 -330 L19 -456 C24 -492 62 -520 62 -584 C62 -640 34 -668 0 -668 C-34 -668 -62 -640 -62 -584 C-62 -520 -24 -492 -19 -456Z';
     cut(c,o,{color:'#e6f0fc',to:'#8aabdc',lift:0,th:5,rough:.2,paint:q=>{const s=svg('M-13 -336 L13 -336 L13 -454 C18 -494 55 -522 55 -584 L55 -630 C30 -642 -30 -642 -55 -630 L-55 -584 C-55 -522 -18 -494 -13 -454Z');q.save();trace(q,s);q.clip();const g=q.createRadialGradient(-18,-606,6,0,-570,120);g.addColorStop(0,mix(a,'#ffffff',.55));g.addColorStop(.4,a);g.addColorStop(1,m);q.fillStyle=g;q.fillRect(-70,-700,140,400);q.fillStyle=mix(k,m,.5);q.globalAlpha=.5;q.fillRect(4,-460,12,130);q.globalAlpha=1;q.restore();cut(q,G.ellipse(0,-634,46,8),{color:mix(a,'#ffffff',.5),to:a,lift:0,rough:0});q.strokeStyle='rgba(255,255,255,.85)';q.lineWidth=7;q.lineCap='round';q.beginPath();q.arc(0,-584,46,3.35,4.35);q.stroke();q.lineWidth=4;q.beginPath();q.moveTo(-10,-452);q.lineTo(-10,-352);q.stroke();q.strokeStyle='rgba(20,34,80,.5)';q.lineWidth=2.6;for(let i=0;i<4;i++){q.beginPath();q.moveTo(24,-540-i*22);q.lineTo(24+(i%2?14:22),-540-i*22);q.stroke()}}});
     cut(c,G.rrect(-27,-338,54,15,7),{color:'#f4f9ff',to:'#9fbbe4',lift:5,rough:.2})},{x:HX,y:HY,lift:20,res:1.5})};
  const fl=[...Array(NF)].map((_,i)=>{const n=add(flask(i/(NF-1))),a=-AN+i*2*AN/(NF-1),T=one-.1+(five-one+.2)*((a+AN)/(2*AN))*.86;n.set(-1,{rot:-AN-4,a:0}).to(one-.16+i*.012,{a:1},.06).to(one-.1,{rot:a},Math.max(.34,T-one+.22),'io').to(Math.max(.34,T-one+.22)+one-.1,{rot:a+2.4},.12,'out').to('+=0',{rot:a},.3,'io');n.sway({rot:.45,period:4.6,phase:i*.11});return n});
  // one light passes over all nine, none stays brighter
  add(S.dyn((c,t)=>{const u=(t-five-.2)/.9;if(u<=0||u>=1)return;const a=lerp(-AN-12,AN+12,E.io(u));c.globalCompositeOperation='lighter';const p=pp(560,a),g=c.createRadialGradient(p[0],p[1],10,p[0],p[1],190);g.addColorStop(0,`rgba(255,232,170,${.6*Math.sin(Math.PI*u)})`);g.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=g;c.fillRect(p[0]-200,p[1]-200,400,400);c.globalCompositeOperation='source-over'},{z:20}));
  // the same drop from each
  const DR=stamp(40,56,2.4,c=>{cut(c,'M0 -24 C10 -8 15 2 15 10 C15 20 8 25 0 25 C-8 25 -15 20 -15 10 C-15 2 -10 -8 0 -24Z',{color:'#ffd873',to:'#d98d14',lift:3,th:1,rough:0});dot(c,-5,8,4,'#fffbe0',.9)});
  add(S.dyn((c,t)=>{for(let w=0;w<2;w++)for(let i=0;i<NF;i++){const u=(t-sg+.12-w*.62)/.62;if(u<=0||u>=1)continue;const a=-AN+i*2*AN/(NF-1),h=clamp(u/.3),v=clamp((u-.3)/.7),[x0,y0]=pp(318,a),x=lerp(x0,HX+(i-4)*4,v),y=lerp(y0+14*h,1046,v*v);put(c,DR,x,y,.35+.45*h,0,1)}},{z:8}));
  // one molar, standing in the fold
  const tooth=add(K.tooth(S,{kind:'openMolar',x:HX,y:1206,s:.6,pulp:'#efc048'}));tooth.from(ac+.3,{y:1480},.6,'back');
  // the open pages
  const pages=free(S,[-160,1250,1240,1500],c=>{for(const d of[-1,1]){const X=x=>540+d*x,P=(o,y)=>`M${X(0)} ${1356+y} C${X(60)} ${1312+y} ${X(180+o)} ${1290+y} ${X(380+o)} ${1296+y} C${X(480+o)} ${1300+y} ${X(580+o)} ${1312+y} ${X(640+o)} ${1322+y} L${X(640+o)} 1520 L${X(0)} 1520Z`;cut(c,P(40,26),{color:'#2a4a8c',to:'#14234a',lift:10,th:5,rough:.6});for(let i=5;i>=0;i--)cut(c,P(i*4,i*4.4),{color:mix('#fff6e0','#cdb58a',i/6),to:'#a98f62',lift:1.6,rough:.6,rim:.7});c.save();trace(c,svg(P(0,0)));c.clip();const g=c.createLinearGradient(0,1290,0,1400);g.addColorStop(0,'rgba(40,24,10,0)');g.addColorStop(.42,'rgba(30,20,20,.55)');g.addColorStop(1,'rgba(12,16,38,.94)');c.fillStyle=g;c.fillRect(-200,1250,1500,270);const s=c.createLinearGradient(X(0),0,X(120),0);s.addColorStop(0,'rgba(40,20,0,.6)');s.addColorStop(1,'rgba(40,20,0,0)');c.fillStyle=s;c.fillRect(Math.min(X(0),X(120)),1280,120,240);for(let i=0;i<4;i++)line(c,[[X(150),1310+i*13],[X(330),1306+i*13],[X(520),1318+i*13]],{color:'#3c2c1c',w:3.4,a:.4});c.restore()}},{lift:26,res:1,z:30});add(pages);
  // the two ends of the range
  const pl=(s,x,k,w)=>add(free(S,[-w/2-6,-76,w/2+6,82],c=>{cut(c,G.rrect(-w/2,-70,w,140,22),{color:mix(k.c,'#ffffff',.25),to:k.m,lift:0,rough:.6,th:5});txt(c,s,0,42,118,{color:'#14213f',w:800,max:w-30})},{x,y:1186,z:36,lift:20,res:1.4}));
  const p1=pl('1%',146,L,226),p5=pl('5.25%',902,Q,330);p1.from(one,{s:.2,a:0,rot:-14},.42,'back');p5.from(five-.16,{s:.2,a:0,rot:14},.42,'back');S.sfx(one+.05,'tap',.7).sfx(five-.1,'tap',.7).sfx(one,'flip',.4).sfx((one+five)/2,'flip',.4);
  // the rosette looks for a winner and leaves
  const ros=rosette({z:60});add(ros);{const s=1.5,q=a=>{const p=pp(560,a);return{x:p[0],y:p[1]+6}},a=q(AN-12.5),b=q(-AN+12.5);ros.set(-1,{s,x:1240,y:620,rot:40}).to(five+.12,{...a,rot:8},.42,'back').to(Math.max(five+.62,fa-.1),{...b,rot:-12},.62,'io').to(Math.max(five+1.26,no+.02),{x:470,y:640,rot:0},.3,'io').to(Math.max(five+1.56,sg+.06),{y:260,rot:60},.42,'in').hide(Math.max(five+2.0,sg+.5));ros.t0=five+.1}
  // the cover
  const cover=free(S,[0,430,1290,1470],c=>{const W=1270;cut(c,G.rrect(0,440,W,1000,26),{color:'#27488c',to:'#101d42',lift:0,th:8,rough:.6,paint:q=>{const r=rng(3);for(let i=0;i<260;i++)line(q,[[0,440+i*4],[W,440+i*4+r()*2]],{color:i%2?'#0c1838':'#5b83c8',w:1.2,a:.13});for(let i=0;i<320;i++)line(q,[[i*4,440],[i*4,1440]],{color:i%2?'#0c1838':'#5b83c8',w:1.2,a:.10});const l=q.createRadialGradient(560,880,60,620,900,760);l.addColorStop(0,'rgba(255,214,130,.26)');l.addColorStop(1,'rgba(4,8,24,.6)');q.fillStyle=l;q.fillRect(0,440,W,1000)}});
     hole(c,G.rect(78,440,10,1000),{color:'#0c1530',depth:6,rough:.2});const gold={color:'gold',to:'#a86f18',lift:4,rough:.3,th:1.4},ring=(x,y,w,h,q)=>G.add(G.rrect(x,y,w,h,20),G.rrect(x+q,y+q,w-2*q,h-2*q,16));cut(c,ring(140,646,982,690,9),gold);cut(c,ring(158,664,946,654,3.4),gold);
     for(const[x,y]of[[186,692],[1076,692],[186,1290],[1076,1290]]){cut(c,G.star(x,y,10,24,8),gold);cut(c,G.ellipse(x,y,7),{color:'#14234a',lift:0,rough:0})}
     const mx=360,my=990;for(let i=0;i<28;i++){const a=i/28*6.283;cut(c,[[[mx+Math.cos(a-.03)*168,my+Math.sin(a-.03)*168],[mx+Math.cos(a)*(i%2?196:214),my+Math.sin(a)*(i%2?196:214)],[mx+Math.cos(a+.03)*168,my+Math.sin(a+.03)*168]]],{...gold,lift:2})}cut(c,G.add(G.ellipse(mx,my,158),G.ellipse(mx,my,150)),gold);cut(c,G.tf(svg(D.lowerMolar),{x:mx,y:my-4,s:.36}),gold);cut(c,G.tf(svg(D.lowerMolarPulp),{x:mx,y:my-4,s:.36}),{color:'#1b3266',lift:0,rim:-.8,rough:0,th:0});
     const T=(s,y,z,w)=>txt(c,s,826,y,z,{color:'#f4c65c',w:w||800,max:470});T('ESE',966,190);T('S3 guideline',1052,72,700);T('2023',1160,100)},{x:-96,y:0,z:80,lift:40,res:1});
  add(cover);cover.set(-1,{y:-1060}).to(t0,{y:0},.42,'out').to(t0+.42,{y:-14},.1,'out').to(t0+.52,{y:0},.16,'in').to(ac-.06,{flip:16},.14,'out').to(ac+.08,{flip:89},.44,'in').hide(ac+.53);
  for(const n of set.kids)if(n!==cover)n.t0=Math.max(n.t0,t0+.4);
  on(t0,t1,set);S.cam.to(t0+.1,{x:0,y:0,s:1.04},.4,'io').to(ac,{s:1},1.8,'io').to(five+.2,{s:1.035,y:8},2.6,'sine');
  S.sfx(t0+.3,'thud',.9).sfx(ac+.05,'whoosh',.6).sfx(sg,'whoosh',.5).sfx(sg+.4,'drop',.6);
 });

 // ================= b9  the seam closes: one molar, any strength in the range, plenty of it, always fresh =================
 beat('b9',()=>{
  const t0=B.b9.t0-.2,JY=906,JS=1.04,CX=540,rg=at('b9','range')-.1,us=at('b9','Use')-.16,pl=at('b9','plenty')-.08,ke=at('b9','keep')-.12,fr=at('b9','fresh')-.08,jn=t0+.46;
  D.prepMolar=D.openMolar;D.prepMolarDentin=D.openMolarDentin;
  D.prepMolarPulp='M-84 -74 L-80 -112 L-69 -232 L77 -232 L87 -112 L86 -72 C86 -50 96 -26 106 6 C119 58 130 110 131 164 C131 220 126 266 121 300 C118 305 115 305 113 300 C109 260 107 216 100 166 C94 112 82 62 66 14 C60 -10 50 -28 36 -34 C14 -42 -14 -42 -36 -34 C-50 -28 -60 -10 -66 14 C-82 62 -94 112 -97 166 C-99 220 -101 262 -103 300 C-105 305 -108 305 -110 300 C-116 266 -124 220 -125 164 C-124 110 -116 58 -104 6 C-94 -26 -84 -50 -84 -74Z';
  const c0=['#f8efc6','#e2d194','#bfac6c','#8c855f','#4f5c6a'],c1=['#ffc22e','#f0a81c','#c97d12','#8d5418','#4d4048'],W=[S.paper(G.rect(-90,430,1260,600),{color:'#22345f',to:'#0d1630',z:-80,rough:0,plies:0,grainy:false,lift:0,shadow:0})];
  // one lake now, pale running into gold without an edge
  for(let k=4;k>=0;k--){const rx=(204+(4-k)*21)*JS,ry=(214+(4-k)*20)*JS,cy=JY-138*JS,hol=G.blob(CX,cy,rx,ry,{seed:5+k,amp:.035+.004*k,lobes:9}),sh=[],r=rng(31+k);if(k<4)for(let q=0;q<(k?4:9);q++){const a=r()*360,e=rx+(k?14+r()*10:36+r()*200),x=CX+Math.cos(a*R)*e,y=cy+Math.sin(a*R)*ry*(k?1.02:.95),u=k?4+r()*5:6+r()*11;if(Math.abs(y-690)<90&&(x<290||x>740))continue;sh.push(...G.ellipse(x,y,u))}
   W.push(S.paper(G.add(G.rect(-90,430,1260,600),hol,sh),{color:c0[k],z:-60+(4-k)*12,lift:13,thick:4,rough:.8,plies:0,grainy:false,mottle:.8,res:1,seed:40+k,paint:c=>{const g=c.createLinearGradient(110,0,970,0);g.addColorStop(0,c0[k]);g.addColorStop(.5,mix(c0[k],c1[k],.55));g.addColorStop(1,c1[k]);c.fillStyle=g;c.fillRect(-100,420,1290,640);const s=c.createLinearGradient(0,540,0,960);s.addColorStop(0,'rgba(90,50,0,0)');s.addColorStop(1,'rgba(90,50,0,.28)');c.fillStyle=s;c.fillRect(-100,420,1290,640);if(!k){const w=[];for(let y=470;y<1030;y+=26){const p=[];for(let x=-90;x<=1170;x+=14)p.push([x,y+Math.sin(x/47+y*.05)*7+Math.sin(x/19+y)*2]);w.push(p)}M.lines(c,w,{color:'#a87a1c',w:1.6,a:.4,emboss:.6})}}}))}
  const jaw=K.jaw(S,{x:CX,y:JY,s:JS,neighbours:false,gap:1100,seed:4,pulp:'pdl'});jaw.kids=jaw.kids.filter(k=>k!==jaw.parts.tooth);const tooth=K.tooth(S,{kind:'prepMolar',x:0,y:0,s:1,pulp:'#dd9a2a'});jaw.add(tooth);W.push(jaw);
  const half=d=>clip(G.rect(d<0?-240:CX,300,d<0?CX+240.5:780,1300),{z:4,order:44},W),h=[half(-1),half(1)];
  h.forEach((n,i)=>{const d=i?1:-1;n.set(-1,{x:d*760}).to(t0,{x:0},.46,'in').to(jn,{x:d*9},.09,'out').to(jn+.09,{x:0},.16,'in');n.t0=t0});
  const eg=[-1,1].map(d=>{const n=S.paper(G.rect(-5,300,10,1200),{x:CX+d*6,y:0,px:0,py:0,color:'gold',to:'gold2',z:6,order:44.1,lift:5,thick:1,rough:.5,plies:0,rich:false});n.set(-1,{x:CX+d*766}).to(t0,{x:CX+d*6},.46,'in').to(jn+.1,{sx:.02,a:0},.35,'io');n.t0=t0;n.t1=jn+.5;return n});
  // light runs along the closed seam
  const fl=S.glow({x:CX,y:900,r:620,color:'#ffe6a0',a:0,order:44.2}).to(jn-.02,{a:.9},.08,'out').to(jn+.08,{a:0},.5,'out');fl.t0=t0;S.sfx(t0,'slide',.8).sfx(jn-.02,'thud',.9);
  // inside the canals: fresh solution goes down, spent solution comes back up and out
  const J=(x,y)=>[x*JS+CX,y*JS+JY],LC=[[-70,-70],[-82,0],[-100,80],[-110,160],[-111,220],[-107,292]],RC=[[74,-70],[84,0],[104,80],[116,160],[118,220],[117,292]],wd=[24,18,15,14,10,3],along=(P,u)=>{const f=clamp(u)*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),k=f-i;return[lerp(P[i][0],P[i+1][0],k),lerp(P[i][1],P[i+1][1],k),lerp(wd[i],wd[i+1],k)]};
  const pulp=svg(D.prepMolarPulp),FN=46,seedR=i=>{const r=rng(i*13+5);return[r(),r(),r()]},SR=[...Array(FN)].map((_,i)=>seedR(i));
  const flow=S.dyn((c,t)=>{c.save();c.translate(CX,JY);c.scale(JS,JS);trace(c,pulp);c.clip();
    // each exchange: a bright front runs from the crown to just inside the tips
    const T=t-us-.3;if(T>0){const per=1.5,n=Math.floor(T/per);for(let j=Math.max(0,n-1);j<=n;j++){const u=(T-j*per)/per,y=lerp(-240,316,Math.min(1,E.out(clamp(u/.95)))),old=T-j*per-per*.55,al=1-clamp(old/(per*.9));if(u<0||al<=0)continue;const g=c.createLinearGradient(0,-240,0,y+34);g.addColorStop(0,`rgba(255,236,150,${.92*al})`);g.addColorStop(.86,`rgba(255,220,104,${.86*al})`);g.addColorStop(1,'rgba(255,246,196,0)');c.fillStyle=g;c.fillRect(-200,-250,400,Math.min(306,y+34)+250)}
     const sp=.55+.35*ease(t,ke,.4,'out');for(const P of[LC,RC])for(let i=0;i<FN;i++){const[q,v,w]=SR[i],u=(T*sp*(.7+.6*q)+v)%1,up=i%3!==0,[x,y,b]=along(P,up?1-u:u),a=Math.sin(Math.PI*u)*ease(T,0,.4,'out');if(up)put(c,bub(),x+(i%2?1:-1)*b*(.55+.4*w),y,.05+.11*w*(b/14),0,a);else line(c,[[x+(w-.5)*b*.5,y-16],[x+(w-.5)*b*.5,y+4]],{color:'#ffffff',w:2.6,a:.75*a})}
     // the chamber: everything drifts to the suction tip
     for(let i=0;i<26;i++){const[q,v,w]=SR[i],u=(T*.75*(.8+.4*q)+w)%1,x=lerp(lerp(-74,78,q),44,u*u),y=lerp(-66-v*30,-214,u),a=Math.sin(Math.PI*clamp(u*1.02))*ease(t,ke,.35,'out');put(c,bub(),x,y,.08+.14*v,0,a);if(i%4===0)dot(c,x+9,y+5,2.6,'#8a5a26',.8*a)}}
    c.restore()},{z:4,order:44.3});
  // the needle stops short of the tips and sits loose
  const nd=K.needle(S,{x:J(-109,212)[0],y:J(-109,212)[1],s:.92,rot:6.7,len:690,stop:586,z:12,color:'yellow',jet:'#fff3b8'});nd.o.order=44.4;nd.from(us,{x:J(-109,212)[0]+74,y:J(-109,212)[1]-640},.55,'soft');nd.flow(us+.5,1e4>S.dur?S.dur:60);
  for(let t=pl+.2,i=0;t<(S.dur||60)-.2;t+=.62,i++)nd.to(t,{y:J(-109,212)[1]-(i%2?0:26),x:J(-109,212)[0]+(i%2?0:3)},.55,'sine');
  const vt=K.vacuumTip(S,{x:J(46,-214)[0],y:J(46,-214)[1],s:1.05,rot:8,z:14,color:'blue2'});vt.o.order=44.5;vt.from(ke,{x:J(46,-214)[0]+170,y:J(46,-214)[1]-420},.45,'soft');
  // the range stands where the two numbers stood
  const num=(s,x,sz)=>S.text(s,{x,y:694,size:sz,color:'navy',to:'#0d1730',lift:10,thick:6,z:8,res:1.4,order:44.35}),n1=num('1%',150,150),n5=num('5.25%',906,124);n1.from(jn+.1,{s:.3,a:0},.4,'back');n5.from(rg-.1,{s:.3,a:0},.4,'back');S.sfx(rg-.05,'tap',.6);
  // two short rules, set into the bone
  const rule=(a,b,x)=>free(S,[-170,-86,170,92],c=>{cut(c,G.rrect(-162,-80,324,160,24),{color:'#27488c',to:'#101d42',lift:0,rough:.7,th:6});cut(c,G.add(G.rrect(-150,-68,300,136,17),G.rrect(-146,-64,292,128,14)),{color:'gold',to:'gold2',lift:1.5,rough:.2,th:0});txt(c,a,0,-8,56,{color:'#fff3cf',w:800,max:276});txt(c,b,0,50,56,{color:'#ffd35c',w:800,max:276})},{x,y:1226,z:18,order:44.6,lift:22,res:1.4}),r1=rule('Large','volume',178),r2=rule('Exchange','often',902);
  r1.from(pl,{y:1520},.5,'back').sfx(pl+.25,'thud',.6);r2.from(fr-.1,{y:1520},.5,'back').sfx(fr+.15,'thud',.6);
  for(const n of[flow,nd,vt,n1,n5,r1,r2])n.t0=Math.max(n.t0,jn);
  S.cam.to(jn,{s:1.04,x:0,y:0},.5,'out').to(us,{s:1.0},1.2,'io').to(fr+.6,{s:1.02,y:4},2.4,'sine');
 });

 S.coverAt=B.b1.t1-.4;S.coverCam={s:1.08,x:0,y:60};
};
