// Hero: a paper staircase where one step is one file size, and one file that climbs it and gets thicker as it goes.
// Step HEIGHT = healing. The disc on each face is a root tip seen end-on: the hole is the apical preparation.
// COLOUR RULE: gold = trial, steel blue = cohort, cream = counting only, tracing paper = not shown to help.
// Heights: 3.8 px per percent in b1, 4.4 px per percent in b2-b4, one baseline (BL). b8 macro: 420 px = 1 mm.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
const B=S.B,at=(b,w,n)=>S.at(b,w,n),BL=1276,DX=22,DY=-17,R=Math.PI/180;
const track=(n,o)=>{for(const p in o)n.k[p]=[{t:-1e9,d:0,a:o[p],b:o[p],e:E.lin}];return n};
const path=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
const settle=t=>t>=1?1:1-Math.exp(-4.6*t)*Math.cos(15*t);
const sym=(cx,h)=>{const q=G.smooth(h,false)[0];return[[...q.map(([y,w])=>[cx+w,y]),...q.slice().reverse().map(([y,w])=>[cx-w,y])]]}; // half profile [y,halfWidth] -> closed shape

// ---------- paper parts ----------
const GOLD={f:'#f6c750',t:'#dda136',tr:'#ffe39b',sd:'#9c6a1c'},GOLDX={f:'#ffd45c',t:'#f0b02e',tr:'#fff0b6',sd:'#a8741c'},STEEL={f:'#b3c8e2',t:'#7f9dc6',tr:'#e0ebf8',sd:'#46628e'},CREAM={f:'#f8f1e0',t:'#ddceac',tr:'#fffdf4',sd:'#9b8963'};
const bonePaint=(x0,y0,w,h,n,seed,k=1)=>c=>{const r=rng(seed);for(let i=0;i<n;i++){const X=x0+r()*w,Y=y0+r()*h,q=(5+r()*13)*k,u=r();c.fillStyle=u>.5?'rgba(176,132,74,.85)':'rgba(196,154,94,.75)';c.beginPath();c.ellipse(X,Y,q*(.8+u*.7),q*(1.1-u*.4),u*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.35)';c.beginPath();c.ellipse(X-q*.12,Y-q*.2,q*(.6+u*.5),q*.45,u*3,0,7);c.fill()}};
// root tip seen end-on, as a small sheet: r = root, hole = canal opening
function apex(x,y,r,hole,o={}){const sd=o.seed||3;return S.paper(G.blob(0,0,r,r*.97,{seed:sd,amp:.022,lobes:3}),{x,y,color:'#f0d6a2',to:'#d3a866',lift:5,thick:3,res:o.res||1.6,rough:.5,px:0,py:0,...o,paint:c=>{
  c.strokeStyle='#b98a4a';c.lineWidth=r*.16;path(c,G.blob(0,0,r,r*.97,{seed:sd,amp:.022,lobes:3}));c.stroke();
  c.strokeStyle='rgba(140,96,42,.34)';c.lineWidth=1.3;for(let i=0;i<44;i++){const a=i/44*6.283;c.beginPath();c.moveTo(Math.cos(a)*hole*1.15,Math.sin(a)*hole*1.15);c.lineTo(Math.cos(a+.05)*r*.86,Math.sin(a+.05)*r*.86);c.stroke()}
  c.fillStyle='#fbe9c4';c.beginPath();c.ellipse(0,0,hole*1.12+2.5,hole*1.04+2.5,0,0,7);c.fill();
  const g=c.createRadialGradient(hole*.2,hole*.25,0,0,0,hole*1.1);g.addColorStop(0,'#5a3324');g.addColorStop(.7,'#2c1613');g.addColorStop(1,'#1b0c0b');c.fillStyle=g;c.beginPath();c.ellipse(0,0,hole,hole*.93,0,0,7);c.fill()}})}
// one extruded step. Front face height is the data; tread and side only give depth.
function step({x,w,h,pal=GOLD,num='',disc,dr,dy,order=20,res=1.3,numSize=50}){const g=S.group({x,y:BL,order});g.w=w;g.h=h;
 const side=S.paper([[[w-1,-h],[w+DX,-h+DY],[w+DX,DY],[w-1,2]]],{color:pal.sd,to:mix(pal.sd,'night',.35),lift:13,thick:0,rim:0,rough:.3,res});
 const tread=S.paper([[[0,-h+2],[w+1,-h+2],[w+DX,-h+DY],[DX,-h+DY]]],{color:pal.tr,to:mix(pal.tr,pal.f,.35),lift:0,thick:0,rim:.6,rough:.3,res});
 const front=S.paper(G.rect(0,-h,w,h+4),{color:pal.f,to:pal.t,lift:0,thick:0,rim:.8,rough:.4,res,paint:c=>{
  c.fillStyle='rgba(255,255,255,.34)';c.fillRect(0,-h,w,7);c.fillStyle='rgba(30,20,10,.10)';c.fillRect(0,-h+7,w,4);
  c.strokeStyle='rgba(30,22,14,.13)';c.lineWidth=2.5;c.beginPath();c.roundRect(11,-h+22,w-22,h-34,9);c.stroke();c.strokeStyle='rgba(255,255,255,.30)';c.beginPath();c.roundRect(13,-h+24.5,w-22,h-34,9);c.stroke();
  if(num){c.fillStyle='#141b2c';c.textBaseline='alphabetic';let z=numSize;while(measure(num,z,700)>w-26)z--;c.font=font(z,700);c.textAlign='center';c.fillText(num,w/2,-h+30+z*.80)}}});
 g.add(side,tread,front);if(disc){const a=apex(w/2,dy??(-h+(num?46+numSize*.8:22)+dr+8),dr,disc,{seed:3+(x%7)});g.add(a);g.disc=a}
 g.top=[x+w/2+DX/2,BL-h+DY*.45];return g}
// tracing-paper step: translucent, dashed, never locks in
function ghost({x,w,h,order=19,disc,dr=36}){const g=S.group({x,y:BL,order,px:w/2,py:0});g.w=w;g.h=h;g.top=[x+w/2+DX/2,BL-h+DY*.45];
 const f=S.paper(G.rect(0,-h,w,h+4),{color:'#dbe7f7',to:'#aebfda',a:.30,lift:0,shadow:0,thick:0,rough:.4,res:1.2}),tr=S.paper([[[0,-h],[w,-h],[w+DX,-h+DY],[DX,-h+DY]]],{color:'#f4f8ff',a:.42,lift:0,shadow:0,thick:0,rough:.3});
 const ln=S.dyn((c,t)=>{c.setLineDash([13,10]);c.lineCap='round';c.lineWidth=3.6;c.strokeStyle='rgba(236,243,255,.92)';c.beginPath();c.moveTo(1,0);c.lineTo(1,-h);c.lineTo(w,-h);c.lineTo(w,0);c.moveTo(1,-h);c.lineTo(DX,-h+DY);c.lineTo(w+DX,-h+DY);c.lineTo(w,-h);c.moveTo(w+DX,-h+DY);c.lineTo(w+DX,0);c.stroke();
  if(disc){c.setLineDash([9,8]);c.beginPath();c.arc(w/2,-h+30+dr,dr,0,7);c.stroke();c.setLineDash([]);c.fillStyle='rgba(12,18,38,.42)';c.beginPath();c.arc(w/2,-h+30+dr,disc,0,7);c.fill();c.lineWidth=2.6;c.stroke()}c.setLineDash([])});
 g.add(f,tr,ln);return g}

// ---------- the file ----------
const shaftShape=(L,h0,h1,n,cone=1.7,sk=0)=>{const a=[],b=[],N=n*12,c0=h0*cone;for(let i=0;i<=N;i++){const u=i/N,y=-c0-u*(L-c0),w=lerp(h0,h1,u)*(1-.17*Math.pow(Math.abs(Math.sin(u*n*Math.PI)),.8));a.push([-w,y]);b.unshift([w,y])}if(sk){a.push([-h1*.86,-L-2],[-h1*.86,-L-sk]);b.unshift([h1*.86,-L-sk],[h1*.86,-L-2])}return[[[0,0],...a,...b]]};
const shaftPaint=(L,h0,h1,n,cone=1.7)=>c=>{const W0=h1*1.25,c0=h0*cone;let g=c.createLinearGradient(-W0,0,W0,0);g.addColorStop(0,'#8093b2');g.addColorStop(.28,'#eef4fc');g.addColorStop(.5,'#ffffff');g.addColorStop(.76,'#b4c4dc');g.addColorStop(1,'#62748f');c.fillStyle=g;c.fillRect(-W0*2,-L-80,W0*4,L+120);
 for(let k=-1;k<n;k++){const u0=(k+.02)/n,u1=(k+.98)/n,Y=u=>-c0-u*(L-c0),y0=Y(u0),y1=Y(u1),d=y0-y1,w0=lerp(h0,h1,Math.max(0,u0))*1.08,w1=lerp(h0,h1,u1)*1.08;
  const q=c.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'rgba(38,56,92,.80)');q.addColorStop(1,'rgba(84,108,150,.42)');c.fillStyle=q;c.beginPath();c.moveTo(-w0,y0);c.bezierCurveTo(-w0*.3,y0-d*.02,w1*.35,y0-d*.38,w1,y1);c.bezierCurveTo(w1*.35,y1+d*.02,-w0*.45,y0-d*.66,-w0,y0);c.fill();
  c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=Math.max(1,h1*.09);c.lineCap='round';c.beginPath();c.moveTo(-w0,y0+1);c.bezierCurveTo(-w0*.3,y0-d*.02+1,w1*.35,y0-d*.38+1,w1,y1+1);c.stroke()}};
// long file for close-ups. tip at 0,0
const longFile=(o,{L=760,h0=14,h1=44,n=7}={})=>S.paper(shaftShape(L,h0,h1,n),{lift:10,thick:3,rough:.12,px:0,py:0,color:'pale',res:1.2,...o,paint:shaftPaint(L,h0,h1,n)});
const HC='#1f9a93',HC2='#13706f',FH=252;
function mkFile({x,y,s=1,n=0,lab=1,order=28,rot=0}){const g=S.group({x,y,s,order,rot});track(g,{n,lab});const L=140,sh=S.paper(shaftShape(114,3,7.6,6,2.4,30),{lift:9,thick:2,rough:.08,res:2.6,px:0,py:0,color:'pale',paint:shaftPaint(114,3,7.6,6,2.4)});
 const g0=Object.getPrototypeOf(sh).get;sh.get=(p,t)=>p==='sx'?1+.2*Math.max(-1.6,g.get('n',t)):g0.call(sh,p,t);
 const stop=S.paper(G.rrect(-27,-L-12,54,17,8),{color:'#ef6a55',to:'#c2473c',lift:7,thick:3,res:1.8,rough:.2}),y1=-L-12;
 const hd=S.paper(G.tf(G.svg('M-27 0 L27 0 C36 0 38 -8 37 -18 C33 -36 33 -64 37 -82 C38 -94 36 -100 26 -100 L-26 -100 C-36 -100 -38 -94 -37 -82 C-33 -64 -33 -36 -37 -18 C-38 -8 -36 0 -27 0Z'),{y:y1}),{color:HC,to:HC2,lift:14,thick:5,res:2,rough:.2,paint:c=>{for(const y of[7,15,23,77,85,93]){c.fillStyle='rgba(6,40,46,.45)';c.fillRect(-40,y1-y,80,3.6);c.fillStyle='rgba(210,255,246,.36)';c.fillRect(-40,y1-y+3.6,80,1.8)}const q=c.createLinearGradient(-37,0,37,0);q.addColorStop(0,'rgba(255,255,255,.05)');q.addColorStop(.25,'rgba(255,255,255,.26)');q.addColorStop(.5,'rgba(255,255,255,.04)');q.addColorStop(1,'rgba(0,20,30,.36)');c.fillStyle=q;c.fillRect(-40,y1-100,80,100)}});
 const tx=S.dyn((c,t)=>{const v=g.get('n',t),i=Math.round(v),a=g.get('lab',t);if(a<=.01)return;const st=i<=0?'0':'+'+i;c.globalAlpha*=a;c.font=font(46,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(4,30,36,.6)';c.fillText(st,0,y1-34+3);c.fillStyle='#fffdf6';c.fillText(st,-1,y1-34)});
 g.add(sh,stop,hd,tx);
 // hop in an arc and land at x,y
 g.hop=(t,x,y,{d=.36,h=80,n,snd=.45,lean=7}={})=>{const y0=g.get('y',t),dir=Math.sign(x-g.get('x',t))||1;g.to(t,{x},d,'sine');g.to(t,{y:Math.min(y0,y)-h},d*.52,'out');g.to(t+d*.52,{y},d*.48,'in');g.to(t,{rot:lean*dir},d*.45,'out');g.to(t+d*.45,{rot:-lean*.4*dir},d*.5,'sine');g.to(t+d,{rot:0},.4,'back');if(n!==undefined)g.to(t+d*.4,{n},.16,'out');if(snd)S.sfx(t+d-.02,'tap',snd);return g};
 return g}

// ================= stage =================
S.world('house',{gx:900,gy:430});S.dust({n:12});
S.paper(G.rect(-260,0,1600,60),{y:BL-34,px:0,py:0,order:8,color:'#31456d',to:'#2a3b60',lift:0,shadow:0,thick:0,rough:.6});
const floor=S.paper(G.rect(-260,0,1600,420),{y:BL,px:0,py:0,order:30,color:'#22304f',to:'#1a2540',lift:10,thick:0,rough:.7,paint:c=>{c.fillStyle='rgba(150,185,235,.42)';c.fillRect(-300,-6,1700,11)}});
// size labels printed on the floor edge, like an axis
const labels=(t0,t1,list,size=40)=>S.dyn((c,t)=>{list.forEach(([x,s,o={}],i)=>{const a=Math.min(clamp((t-(o.t??t0+i*.05))/.25),clamp((t1-t)/.2));if(a<=0)return;c.globalAlpha=a*(o.a??1);c.font=font(size,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(6,10,24,.6)';c.fillText(s,x+1,BL+43+3+(1-E.out(a))*14);c.fillStyle=o.color||PAL.enamel;c.fillText(s,x,BL+43+(1-E.out(a))*14)})},{order:31});
const veil=(t0,t1,a=.5,order=29.2)=>S.dyn((c,t)=>{c.globalAlpha=a*Math.min(clamp((t-t0)/.3),clamp((t1-t)/.25));c.fillStyle='#0d1428';c.fillRect(-300,540,1700,BL-540)},{order}).show(t0).hide(t1);

// ---------- b1: the same question, two staircases ----------
S.headline('b1',{sub:'Why trials and cohorts disagree'});
const H1=3.6,g1=S.group({order:20}),s1=S.group({order:20.2}),gs=[],ss=[];
[48,71.43,80,84.61,92].forEach((p,i)=>{const q=step({x:56+i*94,w:94,h:p*H1,pal:GOLD,disc:6+i*5.2,dr:37});g1.add(q);gs.push(q)});
[91.1,53.8].forEach((p,i)=>{const q=step({x:576+i*219,w:219,h:p*H1,pal:STEEL,disc:[12,34][i],dr:52,dy:-p*H1+[92,70][i]});s1.add(q);ss.push(q)});
gs.forEach((q,i)=>q.from(-.75+i*.1,{y:'+='+(q.h+40)},.8,'soft'));ss.forEach((q,i)=>q.from(-.45+i*.12,{y:'+='+(q.h+40)},.8,'soft'));
const F=mkFile({x:gs[0].top[0],y:gs[0].top[1],s:1.18,n:0,lab:0,order:28});F.set(-1e8,{y:gs[0].top[1]});
F.set(-.5,{y:gs[0].top[1]-250}).to(-.25,{y:gs[0].top[1]},.38,'in');
{const w=[at('b1','Bigger'),at('b1','apex'),at('b1','better'),at('b1','healing')];w.forEach((t,i)=>{const nx=w[i+1]??at('b1','A'),d=clamp(nx-t-.03,.2,.36);F.hop(t-.04,...gs[i+1].top,{d,h:[56,46,34,26][i],n:i+1.2})});
 const tt=at('b1','trial')-.12,ty=at('b1','yes')-.1,tc=at('b1','cohorts')-.12,tn=at('b1','no')-.12,ch=(s,x,t,col)=>{const q=S.paper(G.tf(G.svg(D[s]),{s:.25}),{x,y:1230,color:col,lift:10,thick:4,px:0,py:0});q.from(t,{s:.1,rot:-50},.4,'back');S.sfx(t,'pop',.55);return q};
 const a=S.tag('TRIAL',{x:250,y:1230,size:46,color:'navy',ink:'yellow',lift:14}).from(tt,{y:'-=520',rot:-14},.42,'in');S.sfx(tt+.4,'thud',.55);g1.add(a);a.to(ty,{x:226},.3,'soft');g1.add(ch('check',372,ty,'#fffdf6'));
 const b=S.tag('COHORTS',{x:795,y:1230,size:46,color:'navy',ink:'steel',lift:14}).from(tc,{y:'-=520',rot:14},.42,'in');S.sfx(tc+.4,'thud',.55);s1.add(b);b.to(tn,{x:756},.3,'soft');s1.add(ch('cross',944,tn,'#fffdf6'));
 gs.forEach((q,i)=>q.to(ty+i*.05,{y:'-=16'},.16,'out').to(ty+i*.05+.16,{y:BL},.4,'back'));S.glow({x:300,y:1030,r:420,color:'gold',a:.0,order:19}).to(ty,{a:.55},.3).to(ty+.8,{a:0},.6);
 ss.forEach((q,i)=>q.to(tc+.4,{y:'+=9'},.08,'out').to(tc+.48,{y:BL},.35,'back'));
 // over the top, into the gap, tipping downhill
 const px=561,py=BL-92*H1+4;F.hop(tn-.12,px,py,{d:.32,h:54,snd:0,lean:4}).to(tn+.2,{rot:19},.34,'out').to(tn+.54,{rot:-7},.42,'sine').to(tn+.96,{rot:15},.44,'sine').to(tn+1.4,{rot:4},.42,'sine');S.sfx(tn+.18,'thud',.6);
 S.cam.to(tn-.2,{s:1.035,y:10},1.0,'io').to(B.b2.t0-.3,{s:1,x:0,y:0},.6,'io');
 S.coverAt=tn+.50;S.coverCam={s:1.0,x:0,y:86}}

// ---------- b2: what "binds" means, then the count starts ----------
S.headline('b2',{sub:'Mandibular first molars at 1 year'});
const X0=40,SW=136,sx=k=>X0+k*SW,cx=k=>sx(k)+SW/2,HP=4.4;
const card=S.group({order:26,px:540,py:943}),FX=540,WL=1138;
const PCT={2:48,3:71.43,4:80,5:84.61,6:92},st={};
const dataG=S.group({order:20,px:540,py:BL});
for(const k of[2,3,4,5,6]){st[k]=step({x:sx(k),w:SW,h:PCT[k]*HP,pal:k===3?GOLDX:GOLD,num:Math.round(PCT[k])+'%',disc:8+k*5,dr:46});dataG.add(st[k])}
{const t0=B.b2.t0,e=t0-.28;
 s1.exit(e,{x:'+=640'},.42,'in');g1.exit(e+.06,{y:'+=440'},.42,'in');F.exit(e,{y:'-=620',rot:-10},.36,'in');S.sfx(e,'whoosh',.5);
 // macro: root tip in long section, in bone
 const outer=[[560,352],[760,300],[920,226],[1060,146],[1140,92],[1176,50],[1188,14],[1190,0]],canal=[[560,122],[760,90],[900,62],[1000,42],[1080,29],[1118,23],[1150,21],[1174,26],[1196,35]];
 const bone=S.paper(G.rect(-60,590,1200,706),{color:'bone',to:mix('bone','marrow',.4),lift:20,thick:4,res:1,rough:1,paint:bonePaint(-60,590,1200,706,170,5,1.9)});
 const sock=S.paper(G.offset(sym(FX,outer),13),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.5});
 const root=S.paper(sym(FX,outer),{color:'#d8ab68',to:'#c1925006'.slice(0,7),lift:5,thick:2,rough:.6});
 const tub=(o,cn)=>c=>{const r=rng(4),W=(a,y)=>{for(let i=1;i<a.length;i++)if(a[i][0]>=y)return lerp(a[i-1][1],a[i][1],(y-a[i-1][0])/(a[i][0]-a[i-1][0]));return 0};c.lineCap='round';for(let y=600;y<1180;y+=7)for(const q of[-1,1]){const a=W(cn,y)+3,b=W(o,y+18)-16;if(b-a<8)continue;c.strokeStyle=r()>.5?'rgba(138,92,34,.28)':'rgba(255,246,218,.42)';c.lineWidth=1.4+r()*1.3;c.beginPath();c.moveTo(FX+q*a,y);c.bezierCurveTo(FX+q*lerp(a,b,.35),y+4,FX+q*lerp(a,b,.6),y+4,FX+q*b,y+18);c.stroke()}};
 const den=S.paper(sym(FX,outer.map(([y,w])=>[Math.min(y,1178),Math.max(0,w-13)])),{color:'#f1d7a4',to:'#ddb676',lift:0,thick:0,rim:-.6,rough:.5,paint:tub(outer,canal)});
 const can=S.paper(sym(FX,canal),{color:'#2a1512',to:'#472821',lift:0,thick:0,rim:-1.4,rough:.4});
 const thin=longFile({x:FX,y:WL+16},{h0:9,h1:34}),bind=longFile({x:FX,y:WL},{h0:25,h1:62});
 const spark=S.dyn((c,t)=>{const p=clamp((t-tb)/.5);if(t<tb)return;c.lineCap='round';for(const q of[-1,1])for(const a of[-58,-24,10]){const u=E.out(p),X=FX+q*27,Y=1112,r0=lerp(6,30,u),r1=lerp(20,66,u);c.globalAlpha=Math.min(1,(1-p)*2+.0);c.strokeStyle='#ffd45c';c.lineWidth=8;const A=a*R;c.beginPath();c.moveTo(X+q*Math.cos(A)*r0,Y+Math.sin(A)*r0);c.lineTo(X+q*Math.cos(A)*r1,Y+Math.sin(A)*r1);c.stroke()}
  const k=clamp((t-tb)/.2);c.globalAlpha=k;c.strokeStyle='#ffd45c';c.lineWidth=9;for(const q of[-1,1]){c.beginPath();c.moveTo(FX+q*24.5,1086);c.lineTo(FX+q*22.5,1138);c.stroke()}});
 const tb=at('b2','binds')-.06,tf=at('b2','first')-.12,tc=at('b2','counted'),tS=at('b2','Two');
 card.add(bone,sock,root,den,can,thin,bind,spark);card.from(e+.06,{y:'+=740'},.62,'soft');S.sfx(e+.1,'slide',.6);
 // a thinner file slips in without touching, and comes out
 const a0=t0+.55,a1=Math.max(a0+.75,tc-.05);thin.show(a0-.02).set(-1,{y:WL-760}).to(a0,{y:WL+10},.42,'out').to(a0+.42,{x:FX-9,rot:-.6},.16,'sine').to(a0+.58,{x:FX+9,rot:.6},.2,'sine').to(a0+.78,{x:FX-7,rot:-.5},.2,'sine').to(a0+.98,{x:FX,rot:0},.16,'sine');thin.exit(Math.min(tf-.1,a1+.35),{y:WL-780},.36,'in');S.sfx(a0+.3,'tick',.5);
 // the first one that touches both walls
 bind.show(tf-.02).set(-1,{y:WL-780}).to(tf,{y:WL-46},.5,'out').to(tb-.16,{y:WL},.18,'in');S.sfx(tb,'thud',.8);S.sfx(tf+.1,'slide',.5);
 card.to(tb,{y:'+=10',rot:.35},.06,'out').to(tb+.06,{y:'-=10',rot:0},.4,'back');
 S.cam.to(tf,{s:1.16,x:0,y:36},.9,'io').to(tS-.35,{s:1.15,x:-150,y:41},.7,'io').to(at('b3','three')-.35,{s:1,x:0,y:0},.7,'io');
 const zero=S.paper(G.ellipse(0,0,88),{x:838,y:1040,color:'navy',to:'#0f1933',order:31.5,lift:18,thick:5,res:1.4,paint:c=>{c.strokeStyle='#f4c14e';c.lineWidth=6;c.beginPath();c.arc(0,0,74,0,7);c.stroke();c.fillStyle='#f4c14e';c.font=font(118,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('0',0,42)}}).from(tb+.05,{s:.2,a:0},.4,'back');S.sfx(tb+.12,'pop',.5);
 // the close-up shrinks into tile 0 of the axis
 const ts=tS-.28;card.to(ts,{s:.114,x:cx(0)-540,y:BL-40-943},.6,'io');zero.to(ts,{x:cx(0),y:BL+30,s:.24},.6,'io').to(ts+.5,{a:0},.14);zero.t1=ts+.66;S.sfx(ts,'whoosh',.5);
 labels(ts+.35,B.b4.t0-.1,[[cx(0),'0',{t:ts+.58}],[cx(1),'+1'],[cx(2),'+2'],[cx(3),'+3'],[cx(4),'+4'],[cx(5),'+5'],[cx(6),'+6']]);
}
const F2=mkFile({x:cx(0),y:BL-84,n:0,s:.97,order:28});
const cnt=S.counter({x:276,y:722,size:182,suffix:'%',color:'yellow',order:27,hud:true,from:0}),hl=S.text('healed',{x:172,y:836,size:50,weight:600,color:'cream',lift:5,order:27,hud:true});
{const tS=at('b2','Two'),t1=at('b2','sizes'),t2=at('b2','past'),t48=at('b2','48%');
 F2.from(tS+.22,{s:.12,y:'+=30'},.32,'back');
 F2.hop(Math.max(t1+.02,tS+.5),cx(1)+6,BL-9,{d:.34,h:70,n:1});
 const th=Math.max(t2+.12,t48-.62);st[2].from(th-.1,{y:'+='+(st[2].h+36)},.55,'soft').sfx(th-.1,'slide',.6);F2.hop(th,...st[2].top,{d:.46,h:70,n:2});
 cnt.from(t48-.14,{s:.6,a:0},.35,'back').to(t48-.14,{v:48},.45,'out');hl.from(t48+.12,{a:0,y:'+=22'},.35,'out')}

// ---------- b3: it keeps rising, but past three the steps are loose ----------
S.headline('b3',{sub:'Mandibular first molars at 1 year'});
{const t3=at('b3','three'),t71=at('b3','71%'),t6=at('b3','six'),t92=at('b3','92%'),tg=at('b3','gains')-.1,ts=at('b3','significant')-.15;
 st[3].from(t3-.15,{y:'+='+(st[3].h+36)},.55,'soft').sfx(t3-.15,'slide',.6);F2.hop(t71-.42,...st[3].top,{d:.42,h:64,n:3,snd:0});S.sfx(t71,'thud',.7);
 cnt.to(t71-.1,{v:71},.4,'out').to(t92-.1,{v:92},.45,'out');for(const t of[t71-.1,t92-.1])cnt.to(t,{s:1.1},.14,'out').to(t+.14,{s:1},.3,'back');
 [4,5,6].forEach((k,i)=>st[k].from(t6-.28+i*.13,{y:'+='+(st[k].h+36)},.5,'soft').sfx(t6-.28+i*.13,'slide',.4));
 const h0=t6-.02,hd=clamp((t92+.12-h0)/3,.2,.3);[4,5,6].forEach((k,i)=>F2.hop(h0+i*hd,...st[k].top,{d:hd-.02,h:44,n:k}));
 // loose sheets: translucent and dashed, same height
 [4,5,6].forEach((k,i)=>{const q=st[k],u=tg+i*.09,gh=S.dyn(c=>{const h=q.h,w=SW;c.setLineDash([13,10]);c.lineCap='round';c.lineWidth=4;c.strokeStyle='rgba(255,240,196,.95)';c.beginPath();c.moveTo(1,0);c.lineTo(1,-h);c.lineTo(w,-h);c.lineTo(w,0);c.moveTo(1,-h);c.lineTo(DX,-h+DY);c.lineTo(w+DX,-h+DY);c.lineTo(w,-h);if(k===6){c.moveTo(w+DX,-h+DY);c.lineTo(w+DX,0)}c.stroke();c.setLineDash([])});
  gh.from(u,{a:0},.4,'out');q.add(gh);q.px=SW/2;q.x0=1;q.to(u,{y:BL-15},.25,'out').to(u+.25,{y:BL},.4,'back');q.kids.slice(0,3).forEach(z=>z.to(ts-.1+i*.05,{a:.46,lift:0},.5,'out'));q.disc.to(ts-.1+i*.05,{a:.6},.5);
  const wob=[1.5,-1.5,1.6][i];q.to(ts+i*.05,{rot:wob},.35,'sine').to(ts+i*.05+.35,{rot:-wob},.55,'sine').to(ts+i*.05+.9,{rot:wob*.8},.55,'sine').to(ts+i*.05+1.45,{rot:-wob*.6},.6,'sine')});
 S.sfx(tg,'flip',.5);F2.to(ts+.1,{rot:-7},.38,'sine').to(ts+.48,{rot:7},.55,'sine').to(ts+1.03,{rot:-5},.55,'sine').to(ts+1.58,{rot:2},.5,'sine');
 S.tag('not significant',{x:cx(5)+4,y:1226,size:44,color:'navy',ink:'yellow',order:27,lift:14}).from(ts,{s:.5,a:0},.4,'back').exit(B.b4.t0-.2,{a:0,y:'+=40'},.2);S.sfx(ts,'pop',.5);
 S.glow({x:cx(3),y:1080,r:260,color:'gold',a:0,order:19.5}).to(ts,{a:.5},.4).to(B.b4.t0-.3,{a:0},.25)}

// ---------- b4: the page turns, and the cohorts run downhill ----------
S.headline('b4',{sub:'Unadjusted success, by final size'});
const LW=215,lon=S.group({order:20,px:0,py:0}),hiro=S.group({order:20.1,px:800,py:BL});
const lo=[step({x:60,w:LW,h:85.7*HP,pal:STEEL,disc:15,dr:60,dy:-85.7*HP+182,res:2.9}),step({x:60+LW,w:LW,h:76.3*HP,pal:STEEL,res:2.9})],hi=[step({x:566,w:LW,h:91.1*HP,pal:STEEL,disc:18,dr:74,dy:-91.1*HP+150}),step({x:566+LW,w:LW,h:53.8*HP,pal:STEEL,disc:44,dr:62,dy:-53.8*HP+88})];
lon.add(...lo);hiro.add(...hi);
// London's low step has a front that opens later (b5): everything on its face lives on the door
const lowTop=BL-76.3*HP,lx=60+LW,door=S.group({order:22}),dsheet=S.group({});
const n86=S.text('86%',{x:60+LW/2,y:BL-85.7*HP+72,size:92,color:'night',lift:1,sh:.2,thick:1,res:3});lon.add(n86);
{const h=76.3*HP;dsheet.add(S.paper(G.rect(lx,lowTop,LW,h+4),{color:STEEL.f,to:STEEL.t,lift:0,thick:0,rim:.8,rough:.4,res:2.9,paint:c=>{c.save();c.translate(lx,BL);c.fillStyle='rgba(255,255,255,.34)';c.fillRect(0,-h,LW,7);c.fillStyle='rgba(30,20,10,.10)';c.fillRect(0,-h+7,LW,4);c.strokeStyle='rgba(30,22,14,.13)';c.lineWidth=2.5;c.beginPath();c.roundRect(11,-h+22,LW-22,h-34,9);c.stroke();c.strokeStyle='rgba(255,255,255,.30)';c.beginPath();c.roundRect(13,-h+24.5,LW-22,h-34,9);c.stroke();c.restore();c.fillStyle='#141b2c';c.textAlign='center';c.textBaseline='alphabetic';c.font=font(88,700);c.fillText('76%',lx+LW/2,lowTop+104)}}),apex(lx+LW/2,lowTop+182,60,42,{res:2.9}));door.add(dsheet)}
const lip=S.group({order:22.1});lip.add(S.paper(G.add(G.rect(lx,lowTop,LW,12)),{color:'#c4d5ec',to:'#a9c0de',lift:4,thick:0,rough:.3,res:2.9}),S.paper([[[lx,lowTop+1],[lx+LW,lowTop+1],[lx+LW+DX*.5,lowTop+DY*.5],[lx+DX*.5,lowTop+DY*.5]]],{color:'#e0ebf8',to:'#cbdbf0',lift:0,thick:0,rim:.5,rough:.3,res:2.9}));
const fA=mkFile({x:lo[0].top[0],y:lo[0].top[1],n:0,lab:0,order:28}),fB=mkFile({x:hi[0].top[0],y:hi[0].top[1],n:0,lab:0,order:28});
{const t0=B.b4.t0,e=t0-.16,tl=at('b4','London')-.12,th=at('b4','Hiroshima')-.14,tg=at('b4','larger')-.08,tw=at('b4','worse')-.34;
 cnt.exit(e,{a:0,y:'-=60'},.25);hl.exit(e,{a:0,y:'-=60'},.25);F2.exit(e,{y:'-=520'},.32,'in');card.exit(e,{y:'+=130'},.3,'in');
 dataG.exit(e+.04,{flip:90},.34,'in');for(const q of[lon,door,lip]){q.px=300;q.from(e+.38,{flip:-90},.45,'soft')}S.sfx(e+.1,'flip',.8);
 hiro.from(th,{flip:-90},.42,'soft').sfx(th,'flip',.6);
 fA.from(Math.max(tl,e+.6),{y:'-=420'},.34,'in');S.sfx(Math.max(tl,e+.6)+.33,'tap',.5);fB.from(th+.26,{y:'-=420'},.34,'in');S.sfx(th+.58,'tap',.5);
 const cT=(s,x,t,g)=>{const q=S.tag(s,{x,y:1230,size:46,color:'navy',ink:'enamel',lift:14,order:23}).from(t,{s:.4,a:0},.4,'back');return q};
 const c1=cT('London',60+LW,tl,lon),c2=cT('Hiroshima',566+LW,th+.12,hiro);
 labels(tl+.05,B.b5.t0+.1,[[60+LW/2,'≤30'],[60+LW*1.5,'>30']]);labels(th+.2,B.b5.t0-.1,[[566+LW/2,'≤50'],[566+LW*1.5,'≥55']]);
 for(const f of[fA,fB]){f.to(tg,{n:5},.45,'back').to(tg,{sy:1.08},.16,'out').to(tg+.16,{sy:1},.3,'back')}S.sfx(tg,'pop',.6);
 fA.hop(tw,lo[1].top[0],lo[1].top[1],{d:.4,h:46,snd:0});fB.hop(tw,hi[1].top[0],hi[1].top[1],{d:.44,h:46,snd:0});S.sfx(tw+.4,'thud',.9);
 lo[1].to(tw+.4,{y:'+=8'},.07,'out').to(tw+.47,{y:BL},.4,'back');hi[1].to(tw+.44,{y:'+=10'},.07,'out').to(tw+.51,{y:BL},.4,'back');dsheet.to(tw+.4,{y:'+=8'},.07,'out').to(tw+.47,{y:0},.4,'back');
 const x=B.b5.t0-.18;hiro.exit(x,{x:'+=600'},.4,'in');c2.exit(x,{x:'+=600'},.4,'in');fB.exit(x,{x:'+=600'},.4,'in');c1.exit(at('b5','In')-.1,{a:0,y:'+=50'},.25)}

// ---------- b5: chance picks in a trial, the canal picks in a cohort ----------
S.headline('b5',{sub:'Plausible, not a tested result'});
{const t0=B.b5.t0,ta=at('b5','assign'),tz=at('b5','size'),ti=at('b5','In')-.12,tc=at('b5','cohorts'),tw=at('b5','wide')-.1,td=at('b5','damaged')-.1,tb=at('b5','bigger')-.1,tp=at('b5','part')-.12,tg=at('b5','gap')-.1,te=B.b6.t0;
 // the coin: a thin file on one side, a thick one on the other
 const coin=S.group({x:795,y:930,order:27}),ck=[S.group({}),S.group({})];
 ck.forEach((q,i)=>{q.add(S.paper(G.ellipse(0,0,196),{color:'#d99a1f',to:'#a8701f',lift:24,thick:8,rough:.5}),S.paper(G.ellipse(0,0,168),{color:'#f8cd58',to:'#e3a93a',lift:2,thick:1,rough:.5,paint:c=>{c.strokeStyle='rgba(120,74,14,.35)';c.lineWidth=5;c.beginPath();c.arc(0,0,146,0,7);c.stroke()}}));const f=mkFile({x:0,y:116,s:.92,n:i?5:0,lab:0});q.add(f);const g0=Object.getPrototypeOf(q).get;q.get=(p,t)=>p==='a'?((Math.cos(coin.get('flip',t)*R)>0)===(i===1)?1:0):g0.call(q,p,t);coin.add(q)});
 // both sides are always present: mirror the back so its file reads the right way round
 coin.from(t0-.02,{y:'+=620',flip:-1080},Math.max(.9,tz+.1-t0),'out');S.sfx(t0+.05,'whoosh',.5);S.sfx(tz+.05,'tick',.7);
 const tr=S.tag('TRIAL',{x:795,y:1222,size:46,color:'navy',ink:'yellow',order:28,lift:14}).from(ta-.1,{s:.4,a:0},.35,'back');
 coin.exit(ti,{x:'+=520',rot:60},.36,'in');tr.exit(ti,{a:0,x:'+=300'},.3,'in');
 fA.exit(ti-.1,{y:'-=700'},.34,'in');
 // push in on London's low step
 const k=2.9,zx=330-lx*k+300*(k-1),zy=762-lowTop*k;n86.to(ti,{x:(170-zx-300)/2.9+300,s:.5,y:BL-85.7*HP+62},.75,'io');lo[0].disc.to(ti,{x:(166-zx-300)/2.9+300-60,s:.66,y:-85.7*HP+122},.75,'io');for(const q of[lon,door,lip])q.to(ti,{s:k,x:zx,y:zy},.75,'io');S.sfx(ti,'whoosh',.5);
 const to=Math.max(ti+.62,tc+.02);
 // recess behind the door, at screen scale
 const RX=641.5,ry=794,rec=S.group({order:21}),inside=G.rect(330+30,ry,LW*k-60,BL-ry+20);
 rec.add(S.paper(inside,{color:'bone',to:mix('bone','marrow',.5),lift:0,thick:0,shadow:0,rough:.3,rim:0,paint:c=>{bonePaint(340,780,620,520,120,9,1.7)(c);let g=c.createLinearGradient(0,ry,0,ry+90);g.addColorStop(0,'rgba(20,10,8,.55)');g.addColorStop(1,'rgba(20,10,8,0)');c.fillStyle=g;c.fillRect(300,ry,700,90);g=c.createLinearGradient(360,0,430,0);g.addColorStop(0,'rgba(20,10,8,.5)');g.addColorStop(1,'rgba(20,10,8,0)');c.fillStyle=g;c.fillRect(360,ry,70,520)}}));
 rec.show(to-.03);rec.hide(te+.3);
 const O=[[770,206],[880,202],[1000,184],[1090,158],[1140,132],[1164,104],[1172,60],[1174,0]],CN=[[770,58],[880,46],[1000,31],[1080,20],[1130,15],[1160,16],[1186,22]],CW=[[770,86],[880,80],[1000,72],[1080,66],[1130,64],[1160,68],[1186,76]];
 const r=rng(17),side=()=>{const L=[];for(let y=770;y<=1010;y+=24)L.push([y,lerp(86,72,(y-770)/240)]);let y=1026,o=1;while(y<1182){L.push([y,70+(o?10+r()*30:-4+r()*6)*clamp((y-1000)/90,.35,1)]);y+=9+r()*15;o=!o}return L},jag=(()=>{const L=side(),Q=side();return[[...Q.map(([y,w])=>[RX+w,y]),[RX+58,1196],[RX+34,1184],[RX+8,1199],[RX-22,1186],[RX-52,1198],...L.reverse().map(([y,w])=>[RX-w,y])]]})();
 const rootG=S.group({order:21.2,px:RX,py:980});
 const les=S.paper(G.blob(RX,1186,214,82,{seed:5,amp:.1}),{color:'red',to:'#9b2f34',lift:3,thick:1,rim:.4}).sway({rot:.7,period:3});
 const ro=S.paper(sym(RX,O),{color:'#d8ab68',to:'#c1924f',lift:6,thick:2,rough:.6}),soc=S.paper(G.offset(sym(RX,O),11),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.5}),rd=S.paper(sym(RX,O.map(([y,w])=>[Math.min(y,1163),Math.max(0,w-13)])),{color:'#f1d7a4',to:'#ddb676',lift:0,thick:0,rim:-.6,paint:c=>{const q=rng(4);c.lineCap='round';for(let y=790;y<1160;y+=7)for(const s of[-1,1]){c.strokeStyle=q()>.5?'rgba(138,92,34,.28)':'rgba(255,246,218,.42)';c.lineWidth=1.5+q();c.beginPath();c.moveTo(RX+s*20,y);c.quadraticCurveTo(RX+s*100,y+4,RX+s*220,y+18);c.stroke()}}});
 const co={color:'#2a1512',to:'#40231d',lift:0,thick:0,rim:-1.4,rough:.3,steps:18},c1=S.morph(sym(RX,CN),sym(RX,CW),{...co}),c2=S.morph(sym(RX,CW),jag,{...co,steps:14});
 rootG.add(soc,les,ro,rd,c1,c2);rootG.show(to-.03);
 c1.to(tw,{m:1},.4,'back');c1.t1=td+.01;c2.show(td).to(td,{m:1},.32,'back');S.sfx(tw,'slide',.6);S.sfx(td,'tear',.8);les.to(td,{s:1.1},.4,'back');
 dsheet.to(to,{y:'+=150'},.55,'io');S.sfx(to,'slide',.7);
 // snug thin file, then the canal widens round it and it rattles
 const t1=longFile({x:RX,y:1142,order:21.5},{L:560,h0:13,h1:36,n:6}).show(to-.03);
 t1.to(tw+.12,{rot:4.2,x:RX+20},.16,'out').to(tw+.28,{rot:-4.2,x:RX-22},.2,'sine').to(tw+.48,{rot:3.6,x:RX+20},.2,'sine').to(tw+.68,{rot:-3,x:RX-16},.2,'sine').to(tw+.88,{rot:2.4,x:RX+12},.2,'sine');S.sfx(tw+.28,'tick',.5);S.sfx(tw+.48,'tick',.45);S.sfx(tw+.68,'tick',.4);
 t1.exit(Math.max(tw+.75,tb-.46),{y:'-=700',rot:0},.36,'in');
 const t2=longFile({x:RX,y:1146,order:21.5},{L:560,h0:65,h1:88,n:4});t2.from(tb-.06,{y:'-=640'},.46,'in');S.sfx(tb+.38,'thud',.9);
 lip.show(to-.03);for(const q of[lon,door,lip,rec,rootG])q.to(tb+.4,{y:'+=9'},.06,'out').to(tb+.46,{y:'-=9'},.36,'back');
 // the gap between the two treads: the canal fills part of it, the rest stays open
 const gy=762-(85.7-76.3)*HP*k,gx0=331,gx1=330+LW*k,tear=(()=>{const q=rng(5),p=[];for(let y=gy;y<=762;y+=11)p.push([gx0+196+(q()-.5)*30,y]);return p})();
 const fill=S.paper([[[gx0,gy],...tear,[gx0,762]]],{color:'#f1d7a4',to:'#d9ae6b',lift:12,thick:4,rough:1,order:20.8,paint:c=>{const q=rng(3);c.lineCap='round';for(let i=0;i<34;i++){c.strokeStyle='rgba(138,92,34,.26)';c.lineWidth=2;const y=gy+q()*120;c.beginPath();c.moveTo(gx0-10,y);c.lineTo(gx0+260,y+14);c.stroke()}}});
 const box=S.dyn((c,t)=>{const p=E.out(clamp((t-tp+.25)/.5));if(p<=0)return;c.setLineDash([16,12]);c.lineCap='round';c.lineWidth=5;c.strokeStyle='rgba(224,235,248,.95)';c.beginPath();c.moveTo(gx0,gy);c.lineTo(lerp(gx0,gx1,p),gy);if(p>=1)c.lineTo(gx1,762);c.stroke();c.setLineDash([])},{order:20.7}).show(tp-.25);
 fill.from(tp,{x:'-=240'},.5,'soft').sfx(tp,'slide',.7);
 const qm=S.text('?',{x:846,y:700,size:112,color:'cream',order:24,lift:9}).from(tg,{s:.2,rot:-40},.45,'back').sfx(tg,'pop',.6);qm.sway({rot:6,period:2.2});
 // ---- leave
 const x=te-.26;for(const q of[lon,door,lip])q.exit(x,{y:'+=760'},.42,'in');rec.exit(x,{y:'+=760'},.42,'in');fill.exit(x,{a:0,y:'+=300'},.25,'in');box.exit(x,{a:0},.15);qm.exit(x,{a:0,s:.4},.2,'in');t2.exit(x-.08,{y:'-=760'},.34,'in');
 rootG.to(x,{x:795-RX,y:-30},.36,'io');for(const q of[soc,les])q.to(x,{a:0},.2);rootG.exit(x+.02,{fold:90},.38,'in');
 S.sfx(x,'whoosh',.5)}

// ---------- b6: two root tips face us; one plug cannot fit both ----------
S.headline('b6',{sub:'Expert consensus, white paper'});
const bigDisc=(X,Y,o)=>{const g=S.group({x:X,y:Y,order:21}),out=G.blob(0,0,o.rx,o.ry,{seed:o.seed,amp:.035,lobes:3}),ring=G.blob(0,0,o.rx-15,o.ry-15,{seed:o.seed,amp:.035,lobes:3}),H=o.hole;
 g.add(S.paper(out,{color:'#c99a58',to:'#a87638',lift:26,thick:12,rough:.8,px:0,py:0}),S.paper(ring,{color:'#f3dbab',to:'#ddb473',lift:1,thick:0,rim:.8,rough:.6,px:0,py:0,paint:c=>{const r=rng(o.seed+3);c.lineCap='round';for(let i=0;i<230;i++){const a=i/230*6.283+r()*.02,h=G.bbox(H),rr=lerp((h.w+h.h)/4*1.25,o.rx*.62,Math.pow(r(),1.4));c.strokeStyle=r()>.5?'rgba(138,92,34,.17)':'rgba(255,247,222,.34)';c.lineWidth=1.3+r()*1.2;const e=lerp(.72,.96,r());c.beginPath();c.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);c.quadraticCurveTo(Math.cos(a+.04)*o.rx*.6,Math.sin(a+.04)*o.ry*.6,Math.cos(a+.09)*o.rx*e,Math.sin(a+.09)*o.ry*e);c.stroke()}
  for(const q of[.52,.74]){c.strokeStyle='rgba(150,104,48,.16)';c.lineWidth=9;path(c,G.blob(0,0,o.rx*q,o.ry*q,{seed:o.seed,amp:.035,lobes:3}));c.stroke()}}}),
  S.paper(G.tf(H,{s:o.lip}),{color:'#fbeccb',to:'#ecd09a',lift:0,thick:0,rim:0,shadow:0,px:0,py:0}));
 g.hole=S.paper(H,{color:'#221010',to:'#3f221b',lift:0,thick:0,rim:-1.8,shadow:0,rough:.4,px:0,py:0,paint:c=>{const b=G.bbox(H);for(let i=0;i<5;i++){c.strokeStyle=`rgba(${120-i*18},${70-i*10},${48-i*7},${.5-i*.07})`;c.lineWidth=b.w*.035;path(c,G.tf(H,{s:.93-i*.11,x:b.w*.012*i,y:b.w*.018*i}));c.stroke()}}});g.add(g.hole);return g};
const HL=G.blob(0,0,38,33,{seed:2,amp:.05,lobes:3}),HR=G.blob(0,0,112,92,{seed:9,amp:.085,lobes:5});
const dL=bigDisc(282,946,{rx:232,ry:244,seed:4,hole:HL,lip:1.24}),dR=bigDisc(797,948,{rx:238,ry:232,seed:7,hole:HR,lip:1.09});
{const t0=B.b6.t0,ts=at('b6','standard'),tz=at('b6','size'),tc=at('b6','canal')-.1,ti=at('b6','irrigation')-.08,to=at('b6','obturation')-.1;
 dR.from(t0+.12,{fold:-90},.42,'soft');dL.from(t0+.02,{x:'-=560',rot:-120},.62,'soft');S.sfx(t0+.1,'slide',.6);
 // one gold plug on a thread
 const PX=540,PY=330,pl=S.group({x:PX,y:PY,order:27}),len=(x,y)=>Math.hypot(x-PX,y-PY),ang=(x,y)=>-Math.atan2(x-PX,y-PY)/R,A1=ang(282,946),L1=len(282,946),A2=ang(797,948),L2=len(797,948);
 const plug=S.group({x:0,y:L1});plug.add(S.paper(G.ellipse(0,0,58),{color:'#d99a1f',to:'#a8701f',lift:22,thick:7,rough:.4}),S.paper(G.ellipse(0,0,45),{color:'#ffd45c',to:'#e6ac38',lift:1,thick:0,rough:.4,paint:c=>{c.strokeStyle='rgba(120,74,14,.4)';c.lineWidth=4;c.beginPath();c.arc(0,0,31,0,7);c.stroke()}}));
 const thr=S.dyn((c,t)=>{c.strokeStyle='#ffe39b';c.lineWidth=4.5;c.beginPath();c.moveTo(0,0);c.lineTo(0,plug.get('y',t)-56);c.stroke()});pl.add(thr,plug);
 const h1=Math.max(t0+.62,ts-.5);pl.set(-1,{rot:-34}).from(t0+.18,{y:'-=420'},.4,'out').to(t0+.3,{rot:A1},h1+.1-t0-.3,'io');S.sfx(h1+.1,'tap',.8);
 // it bumps twice on the small opening
 pl.to(h1+.1,{rot:A1-3},.12,'out').to(h1+.22,{rot:A1},.12,'in');plug.to(h1+.1,{s:1.10},.1,'out').to(h1+.2,{s:1},.14,'in').to(h1+.36,{s:1.06},.09,'out').to(h1+.45,{s:1},.1,'in');dL.to(h1+.1,{s:.975},.08,'out').to(h1+.18,{s:1},.3,'back');S.sfx(h1+.44,'tick',.5);
 const g1=Math.max(h1+.58,tz-.3);pl.to(g1,{rot:A2},.42,'io');plug.to(g1,{y:L2},.42,'io');
 const g2=g1+.42;thr.exit(g2,{a:0},.12);plug.to(g2,{s:.22,shade:.8},.5,'in');plug.kids.forEach(q=>q.to(g2,{shade:.8,lift:2},.45,'in'));plug.exit(g2+.34,{a:0},.18);S.sfx(g2,'snip',.6);S.sfx(g2+.35,'drop',.7);
 // canal: each opening has its own outline
 [[dL,HL,1.05,7],[dR,HR,1.02,9]].forEach(([g,H,q,w],i)=>{const p=G.tf(H,{s:q})[0],cl=[...p,p[0]];const L=S.dyn((c,t)=>{const u=E.io(clamp((t-tc-i*.08)/.5));if(u<=0)return;c.strokeStyle='#ffcf4a';c.lineWidth=w;c.lineCap=c.lineJoin='round';c.shadowColor='rgba(255,190,50,.8)';c.shadowBlur=14;c.beginPath();const n=Math.max(1,Math.round(u*(cl.length-1)));cl.slice(0,n+1).forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.shadowBlur=0});g.add(L)});S.sfx(tc,'tick',.7);
 // irrigation: blue washing round inside
 [[dL,HL,38],[dR,HR,104]].forEach(([g,H,q],i)=>{g.add(S.dyn((c,t)=>{const a=Math.min(clamp((t-ti-i*.06)/.35),clamp((to+.45-t)/.25));if(a<=0)return;c.save();path(c,G.tf(H,{s:.96}));c.clip();c.globalAlpha*=a;c.fillStyle='#3f8fd6';c.fillRect(-150,-150,300,300);const s=(t-ti)*3.6;c.lineCap='round';for(let k=0;k<4;k++){c.strokeStyle=['#bfe2ff','#7fbcf0','#e8f6ff','#5aa3e0'][k];c.lineWidth=q*(.17-.02*k);c.beginPath();for(let j=0;j<=26;j++){const u=j/26,A=s+k*1.57+u*3.1,rr=q*(1.05-u*.92);j?c.lineTo(Math.cos(A)*rr,Math.sin(A)*rr*.86):c.moveTo(Math.cos(A)*rr,Math.sin(A)*rr*.86)}c.stroke()}c.restore()}))});S.sfx(ti,'slide',.6);
 // obturation: gutta-percha cut to each canal
 [[dL,HL,3,.05],[dR,HR,6,.14]].forEach(([g,H,th,dl])=>{const p=S.paper(H,{color:'#f7a665',to:'#dd7a33',lift:9,thick:th,rough:.4,px:0,py:0,paint:c=>{const b=G.bbox(H);c.strokeStyle='rgba(255,226,190,.55)';c.lineWidth=b.w*.03;path(c,G.tf(H,{s:.72}));c.stroke()}});g.add(p);p.from(to+dl,{s:2.1,a:0,lift:60},.36,'in');S.sfx(to+dl+.34,'tap',.8);g.to(to+dl+.34,{s:.98},.07,'out').to(to+dl+.41,{s:1},.3,'back')});
}

// ---------- b7: about three sizes up ----------
S.headline('b7',{sub:'past the first file that binds'});
const CH=k=>92+k*74,cs=[],gh=[];
for(let k=0;k<4;k++)cs.push(step({x:sx(k),w:SW,h:CH(k),pal:k===3?GOLDX:CREAM,disc:k?9+k*6:undefined,dr:35,order:20}));
const cs3=step({x:sx(3),w:SW,h:CH(3),pal:CREAM,disc:27,dr:35,order:20.01}); // step three before it turns gold
for(let k=4;k<7;k++)gh.push(ghost({x:sx(k),w:SW,h:CH(k),disc:9+k*6,dr:35,order:19-k*.1}));
const F3=mkFile({x:cs[0].top[0],y:cs[0].top[1],n:0,order:28}),flag=S.group({x:sx(3)+SW-4,y:BL-CH(3)-9,order:24});
const big=S.dyn((c,t)=>{const v=Math.round(F3.get('n',t));if(v<1)return;let u=1;for(const h of big.hits||[])if(t>=h)u=clamp((t-h)/.3);const s=lerp(1.18,1,E.out(u));c.scale(s,s);c.font=font(210,700);c.textAlign='center';c.textBaseline='alphabetic';const z='+'+v;c.fillStyle='rgba(10,8,14,.45)';c.fillText(z,3,80);c.fillStyle='#b97f1c';c.fillText(z,2,75);c.fillStyle=PAL.yellow;c.fillText(z,0,71)},{x:196,y:742,order:18});
{const t0=B.b7.t0,x=t0-.24,tf=at('b7','infected')-.1,t3=at('b7','three'),tb=at('b7','binds')-.06,te=B.b8.t0;
 // the small-opening root tip shrinks on to the zero block
 dR.exit(x,{x:'+=560',rot:90},.4,'in');dL.to(x,{x:cx(0),y:BL-CH(0)+46,s:.163,rot:0},.55,'io');dL.exit(te+2,{a:0},.1);S.sfx(x,'whoosh',.5);dL.o.order=20.5;dL.to(te-.2,{},0);
 cs.forEach((q,i)=>q.from(x+.1+i*.1,{y:'+='+(q.h+30)},.55,'soft'));cs3.from(x+.4,{y:'+='+(cs3.h+30)},.55,'soft');S.sfx(x+.2,'slide',.6);
 labels(x+.4,at('b8','molars')+.5,[[cx(0),'0'],[cx(1),'+1'],[cx(2),'+2'],[cx(3),'+3']]);
 F3.from(x+.55,{y:'-=460'},.36,'in');S.sfx(x+.9,'tap',.5);
 // the molar in its bone, right half
 const mo=S.group({x:852,y:924,s:.92,order:21}),bn=(()=>{const p=[];for(let X=-232;X<=300;X+=14){const u=clamp((Math.abs(X)-150)/90);p.push([X,30-16*Math.sin(Math.min(1,u)*Math.PI/2)])}return[[...p,[300,392],[-232,392]]]})(),gm=(()=>{const p=[];for(let X=-232;X<=300;X+=12){const u=clamp((Math.abs(X)-110)/110);p.push([X,-36-46*Math.pow(u,1.6)])}for(let X=300;X>=-232;X-=12)p.push([X,62+6*Math.sin(X/40)]);return[p]})();
 const bone=S.paper(bn,{color:'bone',to:mix('bone','marrow',.4),lift:18,thick:5,paint:bonePaint(-240,20,560,390,120,8)}),so=S.paper(G.offset(G.svg(D.lowerMolar),9).map(p=>p.map(([a,b])=>[a,Math.max(b,28)])),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.5});
 const l1=S.paper(G.blob(-104,328,62,50,{seed:3}),{color:'red',to:'#9b2f34',lift:2,rim:0,thick:0}),l2=S.paper(G.blob(117,328,62,50,{seed:6}),{color:'red',to:'#9b2f34',lift:2,rim:0,thick:0}),gum=S.paper(gm,{color:'gum',to:mix('gum','pulp',.22),lift:10,thick:4});
 const tt=K.tooth(S,{x:0,y:0,s:1,pulp:'pdl'});mo.add(bone,l1,l2,so,gum,tt);
 l1.from(tf,{s:0},.8,'spring').sway({rot:4,period:3});l2.from(tf+.1,{s:0},.8,'spring').sway({rot:-4,period:3.4});S.sfx(tf,'pop',.7);
 mo.from(x+.14,{x:'+=640'},.7,'soft');
 // three hops, three layers of canal
 const ms=[[-97,-20],[-108,60],[-112,160],[-107,250],[-105,309]],ds=[[99,-20],[115,80],[122,164],[121,240],[118,307]],gap=clamp((at('b7','sizes')+.35-t3)/3,.3,.4),h0=t3-.3;big.hits=[];
 for(let k=1;k<4;k++){const t=h0+(k-1)*gap;F3.hop(t,...cs[k].top,{d:gap-.04,h:56,n:k,snd:.6});big.hits.push(t+gap*.5);S.sfx(t+gap-.04,'tick',.5);
  for(const p of[ms,ds]){const e=S.paper(G.strip(p,[20+8*k,8+7*k]),{color:'#ffd45c',lift:0,thick:0,rim:0,shadow:0,rough:.3,along:p,alongW:120}),q=S.paper(G.strip(p,[14+8*k,4+7*k]),{color:'#2a1512',to:'#40231d',lift:0,thick:0,rim:0,shadow:0,rough:.3,along:p,alongW:120});tt.add(e,q);for(const z of[e,q]){z.set(-1,{reveal:0}).to(t+gap*.5,{reveal:1},.26,'out');z.show(t+gap*.5)}e.to(t+gap*.5+.35,{a:k===3?1:0},.3)}}
 const tg=h0+3*gap+.02;cs3.exit(tg,{a:0},.25);S.sfx(tg,'thud',.6);
 flag.add(S.paper(G.rrect(-5,-168,10,172,4),{color:'#e8d9b4',to:'#a08a5a',lift:8,thick:2,rough:.2}),(()=>{const q=S.group({x:4,y:-164});q.add(S.dyn((c,t)=>{const n=12,W0=92,Y=i=>6*Math.sin(t*4.2-i*.55)*(i/n);c.beginPath();for(let i=0;i<=n;i++)c.lineTo(i/n*W0,Y(i)+i/n*16);for(let i=n;i>=0;i--)c.lineTo(i/n*W0,62-i/n*18+Y(i));c.closePath();c.shadowColor='rgba(3,9,32,.5)';c.shadowBlur=12;c.shadowOffsetY=7;const g=c.createLinearGradient(0,0,W0,40);g.addColorStop(0,'#ffd45c');g.addColorStop(.45,'#f0ad2e');g.addColorStop(.7,'#ffd765');g.addColorStop(1,'#eaa62c');c.fillStyle=g;c.fill();c.shadowColor='transparent'}));return q})());
 flag.from(tg+.05,{sy:0},.45,'back').sfx(tg+.05,'pop',.6);
 // where the count started
 for(const q of[cs[0],dL])q.to(tb,{y:'+=9'},.07,'out').to(tb+.07,{y:'-=9'},.4,'back');S.sfx(tb,'thud',.6);
 const ring=S.dyn((c,t)=>{const p=clamp((t-tb)/.6);c.strokeStyle='#ffd45c';c.lineWidth=8;c.globalAlpha=1-p*.0;const q=lerp(1.6,1,E.out(clamp((t-tb)/.35)));c.beginPath();c.roundRect(-SW/2*q+4,-46*q+2,(SW-8)*q,90*q-4,12);c.stroke()},{x:cx(0),y:BL-46,order:22}).from(tb,{a:0},.12).exit(te-.2,{a:0},.2);
 S.cam.to(tf-.1,{s:1.05,x:24,y:16},.9,'io').to(t3-.7,{s:1,x:0,y:0},.7,'io');
 mo.exit(te-.18,{x:'+=620'},.42,'in');big.exit(te-.18,{a:0,y:'-=40'},.25)}

// ---------- b8: tracing-paper steps, then what each size costs ----------
S.headline('b8',{sub:'Lab: thinnest wall, files up to size 40'});
const mac=S.group({order:29.5,px:540,py:943});
{const t0=B.b8.t0,tp=at('b8','three')-.2,tu=at('b8','unproven')-.12,tx=at('b8','extracted')-.14,tm=at('b8','molars')+.12,tb=at('b8','bigger')-.1,tt=at('b8','thinned')-.1,tf=at('b8','furcation'),te=B.b9.t0;
 gh.forEach((q,i)=>{const t=tp+i*.16;q.from(t,{sy:0},.5,'back');S.sfx(t,'flip',.4);const w=[1.6,-1.8,1.6][i];q.to(tu,{rot:w},.3,'sine').to(tu+.3,{rot:-w},.5,'sine').to(tu+.8,{rot:w*.7},.5,'sine').to(tu+1.3,{rot:-w*.4},.5,'sine').to(tu+1.8,{rot:0},.5,'sine');q.sway({y:4,period:3.4,phase:i*.2})});
 labels(tp+.1,tm+.4,[[cx(4),'+4',{a:.62}],[cx(5),'+5',{a:.62}],[cx(6),'+6',{a:.62}]]);labels(te+.02,1e6,[[cx(0),'0'],[cx(1),'+1'],[cx(2),'+2'],[cx(3),'+3'],[cx(4),'+4',{a:.62}],[cx(5),'+5',{a:.62}],[cx(6),'+6',{a:.62}]]);
 const qm=S.text('?',{x:cx(5)+12,y:BL-CH(5)-118,size:190,color:'cream',lift:14,order:23}).from(tu,{s:.2,rot:-50},.5,'back').sway({rot:7,period:2}).exit(tx+.2,{a:0},.2);S.sfx(tu,'pop',.6);
 F3.to(tu,{rot:9},.3,'out').to(tu+.3,{rot:0},.6,'back');
 // the extracted molar, then in to its furcation
 veil(tx,te+.1,.62);const ex=K.tooth(S,{x:540,y:946,s:.98,pulp:'pdl'});ex.o.order=29.4;ex.from(tx,{y:'-=760',rot:-16},.5,'soft');S.sfx(tx,'whoosh',.6);
 const lt=S.tag('LAB',{x:810,y:716,size:48,color:'cream',order:29.45,lift:12}).from(tx+.3,{s:.3,a:0},.35,'back');
 const FXX=540-74*.98,FYY=946+112*.98,ring=S.dyn((c,t)=>{const p=E.out(clamp((t-tm+.3)/.3));c.strokeStyle='#ffd45c';c.lineWidth=7;c.beginPath();c.arc(FXX,FYY,lerp(70,40,p),0,7);c.stroke()},{order:29.45}).from(tm-.3,{a:0},.12);
 // macro. 420 px = 1 mm. Canal wall x 260 -> 428 against the furcation wall x 680, measured 1 mm below the roof
 const MY=1118,wall=y=>{const u=(y-690)/(MY-690);return u<=0?1e4:680+ (y<MY?150*Math.pow(1-u,2.6):(y-MY)*.12)},arch=[];arch.push([1240,672]);for(let x=1140;x>=860;x-=40)arch.push([x,684-10*Math.sin((x-860)/90)]);arch.push([838,694]);for(let y=708;y<=1310;y+=14)arch.push([wall(y),y]);arch.push([1240,1310]);
 const base=S.paper(G.rect(-80,560,1240,740),{color:'#f1d7a4',to:'#dcb574',lift:0,thick:0,rough:.4,res:1,paint:c=>{const r=rng(6);c.lineCap='round';for(let y=560;y<1330;y+=8){c.strokeStyle=r()>.5?'rgba(138,92,34,.24)':'rgba(255,247,222,.42)';c.lineWidth=2+r()*1.6;c.beginPath();c.moveTo(-90,y+30);c.quadraticCurveTo(60,y+8,190,y);c.stroke();c.beginPath();c.moveTo(250,y);c.bezierCurveTo(420,y+6,560,y+16,1200,y+60);c.stroke()}}});
 const pdl=S.paper(G.offset([arch],14),{color:'pdl',lift:0,thick:0,rim:0,shadow:0,rough:.5}),bon=S.paper([arch],{color:'bone',to:mix('bone','marrow',.45),lift:0,shadow:0,thick:0,rim:0,rough:1.2,paint:bonePaint(690,670,520,660,120,4,2)});
 const canal=S.paper(G.rect(178,540,252,790),{color:'#241110',to:'#3d211b',lift:0,thick:0,rim:-1.6,rough:.6});
 mac.add(base,pdl,bon,canal);const cut=i=>{const p=rng(20+i),L=[];for(let y=540;y<=1330;y+=30)L.push([260+56*i+(p()-.5)*5,y]);return L},C=[0,1,2,3].map(cut),strips=[];
 for(let i=2;i>=0;i--){const q=S.paper([[...C[i],...C[i+1].slice().reverse()]],{color:'#f6dfb0',to:'#e2bc7c',lift:3,thick:3,rough:.4,px:260+56*i+28,py:640,paint:c=>{const r=rng(9+i);for(let y=540;y<1330;y+=8){c.strokeStyle=r()>.5?'rgba(138,92,34,.24)':'rgba(255,247,222,.42)';c.lineWidth=2+r()*1.4;c.beginPath();c.moveTo(255+56*i,y);c.lineTo(320+56*i,y+5);c.stroke()}}});strips[i]=q;mac.add(q)}
 const tv=[tb,lerp(tb,tt+.12,.5),tt+.12],prev=null,files=[];
 for(let i=0;i<3;i++){const w=82+56*(i+1),q=longFile({x:178+w/2,y:1330},{L:860,h0:w/2*.86,h1:w/2*.93,n:4-i*.6});q.from(tv[i]-.06,{y:'-=900'},.34,'in');files.push(q);mac.add(q);S.sfx(tv[i]+.2,i===2?'tear':'slide',.7);
  strips[i].to(tv[i]+.2,{rot:-5-i,x:'-=30'},.18,'out').to(tv[i]+.36,{y:'+=860',rot:-24},.5,'in');strips[i].t1=tv[i]+.88;
  q.exit(i<2?tv[i+1]-.06:tv[2]+.46,{y:'-=980'},.32,'in')}
 const edge=S.dyn((c,t)=>{const l=mac.get('gl',t),r=wall(MY),y=MY;c.strokeStyle='#141b2c';c.fillStyle='#141b2c';c.lineCap='round';c.lineWidth=9;c.beginPath();c.moveTo(l+6,y-46);c.lineTo(l+6,y+46);c.moveTo(r-6,y-46);c.lineTo(r-6,y+46);c.moveTo(l+30,y);c.lineTo(r-30,y);c.stroke();for(const[q,d]of[[l+12,1],[r-12,-1]]){c.beginPath();c.moveTo(q,y);c.lineTo(q+d*28,y-17);c.lineTo(q+d*28,y+17);c.fill()}});
 track(mac,{gl:260});tv.forEach((t,i)=>mac.to(t+.26,{gl:260+56*(i+1)},.24,'back'));mac.add(edge);
 const n1=S.text('1 mm',{x:866,y:MY,size:104,color:'night',lift:2,sh:.2,thick:1}),n2=S.text('0.6 mm',{x:866,y:MY,size:104,color:'night',lift:2,sh:.2,thick:1});mac.add(n1,n2);const tn=tv[2]+.28;n1.exit(tn,{a:0,s:.7},.16,'in');n2.from(tn+.1,{s:.4,a:0},.4,'back');S.sfx(tn+.1,'pop',.7);
 mac.from(tm,{s:.05,x:FXX-540,y:FYY-943},.5,'io');S.sfx(tm,'whoosh',.6);for(const q of[ex,lt,ring])q.hide(tm+.5);
 mac.exit(te-.24,{y:'+=780'},.42,'in');S.sfx(te-.2,'slide',.6)}

// ---------- b9: name the reason ----------
S.headline('b9',{sub:'Infected lower molars: about three past binding'});
{const t0=B.b9.t0,tb=at('b9','bigger')-.1,tr=at('b9','reason')-.3;
 F3.to(tb,{rot:17,x:'+=16'},.4,'out').to(tb+.45,{rot:-6,x:'-=16'},.4,'sine').to(tb+.85,{rot:0},.45,'back');gh[0].to(tb+.05,{rot:-3},.25,'out').to(tb+.3,{rot:0},.7,'spring');S.sfx(tb+.1,'tick',.5);
 // luggage tag hooks on step four
 const hx=sx(4)+SW/2+8,hy=BL-CH(4)-12,tg=S.group({x:hx,y:hy,order:25}),bd=S.paper(G.add(G.svg('M-52 58 L52 58 L104 108 L104 296 C104 306 98 312 88 312 L-88 312 C-98 312 -104 306 -104 296 L-104 108Z'),G.ellipse(0,96,15)),{color:'#ffd45c',to:'#e6a930',lift:22,thick:6,rough:.6,paint:c=>{c.strokeStyle='rgba(120,74,14,.35)';c.lineWidth=4;c.beginPath();c.moveTo(-46,72);c.lineTo(46,72);c.lineTo(90,114);c.lineTo(90,298);c.lineTo(-90,298);c.lineTo(-90,114);c.closePath();c.stroke();c.strokeStyle='#fff6d8';c.lineWidth=7;c.beginPath();c.arc(0,96,20,0,7);c.stroke();c.fillStyle='#141b2c';c.font=font(80,700);c.textAlign='center';c.textBaseline='alphabetic';c.fillText('Why?',0,204);c.fillStyle='rgba(20,27,44,.55)';c.fillRect(-70,250,140,6)}});
 const str=S.dyn(c=>{c.strokeStyle='#f6efdd';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,-4);c.quadraticCurveTo(-16,46,0,96);c.moveTo(0,-4);c.quadraticCurveTo(16,46,0,96);c.stroke();c.fillStyle='#f6efdd';c.beginPath();c.arc(0,-4,8,0,7);c.fill()});
 tg.add(str,bd);tg.set(-1,{rot:-60}).from(tr,{x:'+=620',y:'-=300'},.5,'out').to(tr+.05,{rot:26},.45,'sine').to(tr+.5,{rot:-15},.5,'sine').to(tr+1.0,{rot:9},.5,'sine').to(tr+1.5,{rot:-5},.5,'sine').to(tr+2,{rot:2},.5,'sine').to(tr+2.5,{rot:0},.5,'sine');S.sfx(tr,'whoosh',.6);S.sfx(tr+.46,'tap',.8);
 gh[0].kids[0].to(tr+.5,{a:.62},.5);gh[0].kids[1].to(tr+.5,{a:.8},.5);
 const b2=S.text('+3',{x:196,y:742,size:210,color:'yellow',order:18,lift:10}).from(t0+.25,{y:'+=40',a:0},.45,'soft');
}
};
