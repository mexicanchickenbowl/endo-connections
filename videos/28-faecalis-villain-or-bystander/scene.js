// Hero: a root end drawn as a paper theater (dentin wings, dark canal, light from the access) and a domino mask that means "this is the cause".
// The gold pair of round cells is always E. faecalis (b6: the genus). Blue bead chains and sky rods are the other bacteria. Light = what a test could see.
// Root coordinates: cut face at y -400, foramen at y 286, canal floor (old gutta-percha) at y 150; at s 1 and y 900 the tip sits at screen y 1186.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng,font})=>{
 const B=S.B,at=(b,w,n)=>S.at(b,w,n),cache={};
 const world=S.world('house');
 {const n0=S.nodes.length;S.dust({n:9});S.nodes.slice(n0).forEach(q=>{q.o.order=-60})}
 // many copies of one baked sheet
 const inst=(key,shape,o={},ov={})=>{const n=S.paper(shape,{px:0,py:0,...o,...ov}),b=n.bake;n.bake=()=>cache[key]||(cache[key]=b());return n};
 const tr=(c,p,close=false)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()};
 const label=(t,o)=>S.text(t,{size:38,weight:600,color:'enamel',ls:-.012,lift:4,thick:1,...o});

 // ---------- profiles ----------
 const RS=[[405,-400],[394,-290],[360,-110],[304,40],[248,130],[188,196],[126,240],[68,268],[19,284]],
  CS=[[262,-400],[252,-290],[226,-110],[192,40],[154,130],[106,194],[54,236],[23,260],[17,292]];
 const bend=y=>30*Math.pow(Math.max(0,(y+420)/690),2)-8,
  sm=P=>P._s||(P._s=G.smooth(P,false)[0]),side=(P,k=1)=>sm(P).map(([x,y])=>[x*k,y]),bd=p=>p.map(([x,y])=>[x+bend(y),y]),neg=p=>p.map(([x,y])=>[-x,y]),
  strips=(A,C)=>{const p=[...A,...[...C].reverse()];return[bd(p),bd(neg(p))]},full=A=>[bd([...A,...neg([...A].reverse())])],
  hw=(P,y)=>{const s=sm(P);for(let i=1;i<s.length;i++)if(s[i][1]>=y){const a=s[i-1],b=s[i];return lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1))}return s[s.length-1][0]};
 const AX=bend(286);

 // ---------- bone ----------
 const spongy=(n,x0,x1,y0,y1,seed,big)=>{const r=rng(seed),L=[];for(let k=0;k<n*30&&L.length<n;k++){const R=big*(.45+r()*.75),x=lerp(x0,x1,r()),y=lerp(y0,y1,r());if(L.some(q=>Math.hypot(q.x-x,q.y-y)<(q.R+R)*.98))continue;L.push({x,y,R,g:G.blob(x,y,R*(.8+r()*.35),R*(.7+r()*.35),{seed:1+Math.floor(r()*900),amp:.2,lobes:4})[0]})}
  return c=>{for(const q of L){c.save();c.translate(-2,-3);tr(c,q.g,true);c.fillStyle='rgba(104,66,32,.55)';c.fill();c.restore();tr(c,q.g,true);c.fillStyle='#a87443';c.fill();c.save();c.clip();const g=c.createLinearGradient(q.x,q.y-q.R,q.x,q.y+q.R);g.addColorStop(0,'rgba(66,36,18,.62)');g.addColorStop(.65,'rgba(120,74,38,.1)');g.addColorStop(1,'rgba(238,196,132,.35)');c.fillStyle=g;c.fillRect(q.x-q.R*2,q.y-q.R*2,q.R*4,q.R*4);c.restore()}}};
 const bonePaint=spongy(330,-180,1260,430,1500,28,34);
 const boneSh=[[...[...Array(72)].map((_,i)=>[-170+i*20,440+16*Math.sin(i*.55)+9*Math.sin(i*1.7+1)]),[1250,1510],[-170,1510]]];
 const BN=S.paper(boneSh,{color:'#e8ca94',to:'#d6ae74',z:-40,lift:0,shadow:0,thick:0,rim:0,res:1,paint:bonePaint});

 // ---------- root ----------
 const facePaint=c=>{c.lineCap='round';for(const m of[-1,1]){for(let y=-394,i=0;y<264;y+=11,i++){const a=hw(CS,y),b=hw(RS,y-8),j=Math.sin(i*2.3)*3;c.strokeStyle=i%3?'rgba(150,102,48,.17)':'rgba(150,102,48,.30)';c.lineWidth=2.2;c.beginPath();c.moveTo(m*a+bend(y),y);c.bezierCurveTo(m*lerp(a,b,.35)+bend(y),y+7+j,m*lerp(a,b,.65)+bend(y),y-12+j,m*b+bend(y),y-8);c.stroke()}
   const o=bd(side(RS).map(([x,y])=>[m*x,y]));tr(c,o);c.lineWidth=52;c.strokeStyle='rgba(172,124,66,.42)';c.stroke();c.lineWidth=5;tr(c,bd(side(RS).map(([x,y])=>[m*(x-27),y-3])));c.strokeStyle='rgba(112,72,34,.42)';c.stroke();
   tr(c,bd(side(CS).map(([x,y])=>[m*x,y])));c.lineWidth=30;c.strokeStyle='rgba(255,240,206,.5)';c.stroke()}};
 const flr=[[-1,150],[-.72,143],[-.5,150],[-.2,141],[.08,149],[.4,142],[.7,151],[1,146]];
 const stubShape=[bd([...flr.map(([u,y])=>[u*hw(CS,y)*.95,y]),...side(CS,.95).filter(p=>p[1]>153&&p[1]<262),...neg(side(CS,.95).filter(p=>p[1]>153&&p[1]<262).reverse())])];
 const gpPaint=c=>{c.lineCap='round';c.strokeStyle='rgba(255,226,190,.42)';c.lineWidth=16;tr(c,bd(side(CS,.95).map(([x,y])=>[-x*.62,y])));c.stroke();c.strokeStyle='rgba(120,52,14,.28)';c.lineWidth=26;tr(c,bd(side(CS,.95).map(([x,y])=>[x*.9,y])));c.stroke()};
 const lesPaint=(c)=>{const r=rng(5);for(let i=0;i<120;i++){const a=r()*6.28,k=Math.sqrt(r());c.fillStyle=r()>.5?'rgba(255,196,180,.16)':'rgba(80,10,14,.16)';c.beginPath();c.ellipse(Math.cos(a)*190*k,Math.sin(a)*118*k,4+r()*12,3+r()*8,r()*3,0,7);c.fill()}};
 const lesG=()=>{const g=S.group({x:AX,y:292});g.add(inst('les1',G.blob(0,6,192,120,{seed:4,amp:.07,lobes:5}),{color:'#ec6266',to:'#c23a42',lift:0,shadow:0,rim:-1,thick:0,rough:3,paint:lesPaint}),inst('les2',G.blob(4,14,142,88,{seed:7,amp:.09,lobes:5}),{color:'#b0343a',to:'#8d2329',lift:0,shadow:0,rim:-1,thick:0,rough:3,paint:lesPaint}),inst('les3',G.blob(0,20,92,58,{seed:9,amp:.1,lobes:5}),{color:'#7a1f24',to:'#54141a',lift:0,shadow:0,rim:-1,thick:0,rough:3}));g.sway({rot:.6,y:1.5,period:4});return g};
 const newBone=()=>inst('nb',G.blob(0,6,196,123,{seed:4,amp:.07,lobes:5}),{color:'#f6e9c9',to:'#e9d2a1',lift:0,shadow:0,rim:-1,thick:0,rough:3,paint:c=>{const r=rng(3);for(let i=0;i<46;i++){const a=r()*6.28,k=Math.sqrt(r());c.fillStyle='rgba(190,146,84,.42)';c.beginPath();c.ellipse(Math.cos(a)*176*k,Math.sin(a)*108*k,4+r()*9,3+r()*6,r()*3,0,7);c.fill()}}},{x:AX,y:292});
 // light: m 0 = spotlight, 1 = the whole canal lit; negative = tighter
 const beamG=(bot=146,sd=2)=>{const r=rng(sd),mo=[...Array(16)].map(()=>[r()*2-1,r(),1.6+r()*2.6,r()*6.28,.04+r()*.05]);return S.dyn((c,t,n)=>{const m=n.get('m',t),v=n.get('v',t)??1,k=Math.max(0,m),cone=y=>lerp(70+m*20,158+m*46*(m<0?1:0),clamp((y+420)/(bot+420))),w=y=>lerp(cone(y),hw(CS,y)*1.02,k),y1=lerp(-420,bot,v);if(v<=0)return;
   const A=c.globalAlpha;for(let j=0;j<18;j++){const q=1.22-j*.043,a=.031+j*.0024,g=c.createLinearGradient(0,-420,0,bot);g.addColorStop(0,`rgba(255,206,104,${a*1.9})`);g.addColorStop(.55,`rgba(255,188,84,${a*1.2})`);g.addColorStop(1,`rgba(255,182,78,${a*1.1})`);c.fillStyle=g;c.beginPath();for(let y=-420;y<=y1;y+=20)c.lineTo(w(y)*q+bend(y),y);c.lineTo(w(y1)*q+bend(y1),y1);for(let y=y1;y>=-420;y-=20)c.lineTo(-w(y)*q+bend(y),y);c.closePath();c.fill()}
   c.globalCompositeOperation='screen';
   for(const[u,p,R,ph,sp]of mo){const y=lerp(bot-6,-400,(p+t*sp)%1);if(y>y1)continue;c.fillStyle=`rgba(255,240,200,${.35+.3*Math.sin(t*2+ph)})`;c.beginPath();c.arc(u*w(y)*.86+bend(y)+Math.sin(t+ph)*8,y,R,0,7);c.fill()}
   c.globalAlpha=A;c.globalCompositeOperation='source-over'})};
 const wingPaint=c=>{c.fillStyle='rgba(30,14,8,.14)';for(let y=-396;y<270;y+=17){c.fillRect(-300,y,620,3)}};
 const root=({x=540,y=900,s=1,z=0,lesion=true,stub=true,beam=true,bot,sd}={})=>{const g=S.group({x,y,s,z}),p={};
  p.lam=inst('lam',G.offset(full(side(RS)),30),{color:'#f3e2bb',to:'#e4c790',lift:0,shadow:0,rim:0,thick:0,rough:2.2});g.add(p.lam);
  if(lesion){p.les=lesG();g.add(p.les)}
  p.pdl=inst('pdl',G.offset(full(side(RS)),13),{color:'pdl',lift:0,shadow:0,rim:0,thick:0,rough:1.2});
  p.back=inst('back',full(side(CS,1.04)),{color:'#0d152b',to:'#182444',lift:0,shadow:0,rim:0,thick:0,rough:.6});g.add(p.pdl,p.back);
  p.mid=S.group();                                                                             // whatever plays inside the canal goes here
  if(beam){p.beam=beamG(bot??(stub?146:262),sd);p.beam.k.v=[{t:-1e9,d:0,a:1,b:1,e:E.lin}];g.add(p.beam)}
  if(stub){p.stub=inst('stub',stubShape,{color:'#f09a52',to:'#c9682a',lift:8,thick:3,rough:1.6,paint:gpPaint});g.add(p.stub)}
  g.add(p.mid);
  p.w2=inst('w2',strips(side(CS,1.06),side(CS,.86)),{color:'#7a5230',to:'#5d3a20',lift:10,thick:2,rough:1.6,paint:wingPaint});
  p.w1=inst('w1',strips(side(CS,1.06),side(CS,.93)),{color:'#a97a45',to:'#8a5d31',lift:9,thick:2,rough:1.6,paint:wingPaint});
  p.face=inst('face',strips(side(RS),side(CS)),{color:'#f0d6a0',to:'#d9ae6d',lift:15,thick:5,rough:1.3,res:1.1,paint:facePaint});
  g.add(p.w2,p.w1,p.face);g.parts=p;return g};

 // ---------- the pair of cells, drawn at r = 100 ----------
 const cellR=[[...Array(90)].map((_,i)=>{const a=i/90*2*Math.PI;let x=106*Math.cos(a),y=99*Math.sin(a)*(1+.03*Math.cos(a));if(x<-80)x=-80+(x+80)*.22;return[x,y]})],cellL=[neg(cellR[0])];
 const inner=sh=>[G.tf(sh,{s:.86})[0]],innPaint=(m,dk)=>c=>{const r=rng(m>0?4:9),g=c.createRadialGradient(-26,-34,8,0,6,104);g.addColorStop(0,dk?'rgba(240,244,250,.75)':'rgba(255,244,190,.85)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,dk?'rgba(50,60,84,.45)':'rgba(176,94,10,.5)');c.fillStyle=g;c.fillRect(-130,-130,260,260);
   for(const[bx,by,R,sd]of[[m*8,14,40,3],[m*34,-14,19,5]]){tr(c,G.blob(bx,by,R*1.15,R*.72,{seed:sd+(m>0?1:4),amp:.3,lobes:6})[0],true);c.fillStyle=dk?'rgba(70,82,106,.36)':'rgba(196,104,18,.34)';c.fill()}
   for(let i=0;i<34;i++){const a=r()*6.28,k=.35+r()*.5;c.fillStyle=dk?'rgba(40,50,70,.26)':'rgba(150,80,8,.30)';c.beginPath();c.arc(Math.cos(a)*88*k,Math.sin(a)*84*k,2+r()*2.6,0,7);c.fill()}
   c.strokeStyle='rgba(255,253,238,.82)';c.lineWidth=11;c.lineCap='round';c.beginPath();c.ellipse(0,2,68,64,0,Math.PI*1.14,Math.PI*1.40);c.stroke();c.beginPath();c.ellipse(0,2,68,64,0,Math.PI*1.47,Math.PI*1.50);c.stroke()};
 const cells=(tone='gold')=>{const g=S.group(),dk=tone!=='gold',C=dk?['#98a3b4','#6d788b','#b9c2ce','#97a2b3']:['#e2a32c','#b8740f','#fccf5c','#f0b43a'];
  for(const m of[-1,1]){const sh=m>0?cellR:cellL;g.add(inst('co'+tone+m,sh,{color:C[0],to:C[1],lift:15,thick:7,rough:1.2},{x:m*81}),inst('ci'+tone+m,inner(sh),{color:C[2],to:C[3],lift:2,thick:0,rough:1.2,rim:.8,paint:innPaint(m,dk)},{x:m*83}))}return g};
 const pair=(o={})=>{const g=S.group(o),p={cells:cells()};g.add(p.cells);g.parts=p;return g};
 // one flat sheet version for crowds and icons (about 146 wide at s 1)
 const tiny=(o={},key='tiny',col=['#f6c654','#d9951f'])=>inst(key,[G.ellipse(-36.5,0,36,40)[0],G.ellipse(36.5,0,36,40)[0]],{color:col[0],to:col[1],lift:9,thick:3,rough:1,paint:c=>{for(const m of[-1,1]){c.fillStyle='rgba(255,236,170,.55)';c.beginPath();c.ellipse(m*36.5-3,-4,22,25,0,0,7);c.fill();c.strokeStyle='rgba(255,252,235,.85)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.ellipse(m*36.5,0,25,29,0,Math.PI*1.08,Math.PI*1.45);c.stroke()}}},o);
 const beads=(o={},n=4,key='beads'+n)=>{const p=[];for(let i=0;i<n;i++){const X=(i-(n-1)/2)*41.5;p.push(G.ellipse(X,9*Math.sin(i*1.5+.6),20,20)[0])}return inst(key,p,{color:'#5f94e0',to:'#2f62b4',lift:9,thick:3,rough:.8,paint:c=>{c.strokeStyle='rgba(222,236,255,.8)';c.lineWidth=4;c.lineCap='round';for(let i=0;i<n;i++){c.beginPath();c.arc((i-(n-1)/2)*41.5,9*Math.sin(i*1.5+.6),12,Math.PI*1.05,Math.PI*1.5);c.stroke()}}},o)};
 const rod=(o={})=>inst('rod',G.rrect(-46,-17,92,34,17),{color:'#a9c8f0',to:'#6f9bd6',lift:9,thick:3,rough:.8,paint:c=>{c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(-28,-7);c.lineTo(22,-7);c.stroke();c.fillStyle='rgba(30,70,130,.28)';for(const x of[-22,0,22]){c.beginPath();c.arc(x,5,4,0,7);c.fill()}}},o);

 // ---------- the mask, fitted to a pair at r = 100 ----------
 const MK=1.1,mOut=G.tf(G.svg('M0 -20 C20 -42 60 -54 92 -50 C108 -52 122 -62 134 -66 C130 -40 128 -22 120 0 C110 32 86 47 57 43 C34 40 15 29 0 12 C-15 29 -34 40 -57 43 C-86 47 -110 32 -120 0 C-128 -22 -130 -40 -134 -66 C-122 -62 -108 -52 -92 -50 C-60 -54 -20 -42 0 -20Z'),{s:MK}),
  mEye=k=>[1,-1].map(m=>G.tf(G.svg('M-34 6 C-22 -20 14 -26 36 -12 C32 14 6 26 -14 22 C-24 20 -30 14 -34 6Z'),{sx:m*MK*k,sy:MK*k,x:m*62*MK,y:-2*MK})[0]);
 const RB=[[[[150,-26],[196,-52],[236,-26],[290,-58]],[30,20]],[[[148,-14],[186,8],[216,44],[262,40]],[28,18]]];
 const mask=(o={})=>{const g=S.group(o),p={rib:[]};g.tie=(t,k,d=.3)=>{p.rib.forEach(q=>q.to(t,{s:k},d,'io'));return g};for(const m of[-1,1])RB.forEach(([pts,w],i)=>{const P=pts.map(([x,y])=>[x*m,y]),a=P[P.length-1],q=inst('rib'+m+i,G.strip(P,w),{color:'#3d5da0',to:'#2a4278',lift:8,thick:2,rough:.8},{px:m*150,py:-20}).sway({rot:4,period:2.3+i*.5,phase:i*.3+(m>0?.2:0)});p.rib.push(q);g.add(q)});
  p.trim=inst('mtrim',[...G.offset([mOut[0]],7),...mEye(.9)],{color:'#dfe6f0',to:'#a9b7cd',lift:12,thick:4,rough:.6});p.face=inst('mface',[mOut[0],...mEye(1.06)],{color:'#1c2645',to:'#111a33',lift:3,thick:2,rough:.6,paint:c=>{c.strokeStyle='rgba(150,176,224,.34)';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-150,-62);c.bezierCurveTo(-96,-60,-44,-56,-6,-18);c.stroke();c.beginPath();c.moveTo(150,-62);c.bezierCurveTo(96,-60,44,-56,6,-18);c.stroke()}});
  g.add(p.trim,p.face);g.parts=p;return g};
 // small label with a leader line
 const tagLine=(txt,{x,y,tx,ty,t0,t1,size=40,color='gold',z=40})=>{const ln=S.dyn((c,t)=>{const p=E.out(clamp((t-t0-.1)/.35));c.strokeStyle=PAL[color]||color;c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(lerp(x,tx,p),lerp(y,ty,p));c.stroke();c.fillStyle=PAL[color]||color;c.beginPath();c.arc(lerp(x,tx,p),lerp(y,ty,p),7,0,7);c.fill()},{z}),tg=S.tag(txt,{x,y,size,color,z:z+1});ln.show(t0);tg.from(t0,{s:.6,a:0},.35,'back');if(t1!==undefined){ln.exit(t1,{a:0},.18);tg.exit(t1,{flip:88},.24,'in')}return[ln,tg]};

 // =============== b1: masked in the light, then gone ===============
 S.headline('b1',{sub:'E. faecalis in failed root canals'});
 const TH=root({});const t1v=at('b1','canals')-.02,t1d=at('b1','often')+.05;
 const bm=TH.parts.beam;bm.set(-2,{m:.12}).to(at('b1','blamed')-.1,{m:-.7},.35,'back').to(t1v+.1,{m:.05},.8,'io');
 const A=pair({x:544,y:958,s:.84,z:20}).sway({rot:2,y:3,period:2.6}),FM=mask({x:544,y:936,s:.84,z:40}).sway({rot:2,y:3,period:2.6});
 for(const q of[A,FM])q.from(-.38,{y:'-=250'},.85,'bounce').to(at('b1','blamed')-.08,{rot:-9,s:.91},.3,'back').to(at('b1','failed')+.12,{rot:0,s:.84},.45,'io');
 S.sfx(.1,'thud',.5).sfx(at('b1','blamed')-.08,'tap',.6);
 tagLine('E. faecalis',{x:872,y:756,tx:640,ty:900,t0:-1,t1:t1v});
 TH.parts.les.to(at('b1','root')-.1,{s:1.07},.25,'out').to(at('b1','root')+.15,{s:1},.5,'io');
 A.to(t1v,{flip:89},.24,'in').hide(t1v+.24);S.sfx(t1v,'whoosh',.7);
 // puff and the chalk outline of what should be there
 S.dyn((c,t)=>{const p=clamp((t-t1v-.2)/.5);if(p<=0||p>=1)return;c.strokeStyle=`rgba(255,214,120,${.9*(1-p)})`;c.lineWidth=9*(1-p)+1;c.lineCap='round';for(let i=0;i<14;i++){const a=i/14*6.283+.2,r0=lerp(30,130,E.out(p)),r1=lerp(60,178,E.out(p));c.beginPath();c.moveTo(Math.cos(a)*r0*1.25,Math.sin(a)*r0*.8);c.lineTo(Math.cos(a)*r1*1.25,Math.sin(a)*r1*.8);c.stroke()}},{x:544,y:962,z:21});
 const chalk=(c,s,a,dash=15)=>{const half=[];for(let d=-140;d<=140;d+=5){const q=d*Math.PI/180;half.push([Math.max(0,106*Math.cos(q)+80),99*Math.sin(q)])}c.strokeStyle=`rgba(255,250,232,${a})`;c.lineWidth=6;c.lineCap='round';c.setLineDash([dash,14]);const o=[...half,...neg(half).reverse()].map(([x,y])=>[x*s,y*s]);tr(c,o,true);c.stroke();c.setLineDash([])};
 const CH=S.dyn(c=>{chalk(c,.84,.95)},{x:544,y:958,z:21});CH.from(at('b1',"isn't")-.1,{a:0,s:1.15},.3,'out').exit(B.b2.t0-.25,{a:0},.2);
 FM.to(t1v+.2,{y:'-=16',rot:5},.25,'out').to(t1d,{y:1010},.62,'bounce').to(t1d+.02,{rot:-16},.55,'out').to(t1d+.6,{rot:-11},.5,'spring');S.sfx(t1d+.24,'tap',.8).sfx(t1d+.46,'tap',.35);
 TH.parts.les.to(at('b1','there')-.05,{s:1.1},.22,'out').to(at('b1','there')+.18,{s:1},.6,'spring');S.sfx(at('b1','there')-.05,'thud',.4);
 S.cam.set(-1,{s:1.07,y:14}).to(0,{s:1,y:0},1.6,'out').to(at('b1','often'),{s:1.07,y:22},1.5,'io').to(B.b2.t0-.2,{s:1,y:0},.7,'io');

 // =============== b2: sampled, cultured, and the mask goes on ===============
 const t2=B.b2.t0;
 BN.to(t2-.2,{y:1010},.6,'in').hide(t2+.45);S.sfx(t2-.15,'whoosh',.7);
 TH.to(t2-.15,{x:196,y:776,s:.38},.55,'io');
 FM.to(t2-.1,{x:900,y:694,s:.6,rot:12},.75,'io');
 // the small root stays as "the failed tooth"; a paper point carries a sample from its canal to the plate
 const DX=668,DY=968,DI=S.group({x:DX,y:DY,z:5});
 const agarPaint=c=>{const r=rng(12);c.fillStyle='rgba(255,170,140,.07)';c.beginPath();c.ellipse(-90,-120,190,120,-.5,0,7);c.fill();c.strokeStyle='rgba(20,4,6,.35)';c.lineWidth=14;c.beginPath();c.arc(0,0,292,0,7);c.stroke();c.strokeStyle='rgba(255,214,196,.28)';c.lineWidth=7;c.beginPath();c.arc(0,0,276,Math.PI*1.08,Math.PI*1.42);c.stroke();c.beginPath();c.arc(0,0,276,Math.PI*.2,Math.PI*.34);c.stroke();for(let i=0;i<70;i++){const a=r()*6.28,k=Math.sqrt(r())*270;c.fillStyle='rgba(255,190,170,.10)';c.beginPath();c.arc(Math.cos(a)*k,Math.sin(a)*k,1.5+r()*3,0,7);c.fill()}};
 DI.add(S.paper(G.ellipse(0,0,328),{color:'#d6e2f2',to:'#8fa9cc',lift:30,thick:9,rough:.4,px:0,py:0}),S.paper(G.ellipse(0,0,306),{color:'#8ba4c6',to:'#c4d3e8',lift:0,shadow:0,thick:0,rim:-1,rough:.3,px:0,py:0}),S.paper(G.ellipse(0,0,292),{color:'#8f322f',to:'#62201f',lift:0,shadow:0,thick:0,rim:-1.4,rough:.3,px:0,py:0,paint:agarPaint}));
 DI.from(t2+.02,{x:'+=820',rot:60},.75,'soft');S.sfx(t2+.1,'slide',.8);
 // streak path in dish coordinates, and the colonies that grow along it
 const ST=[[-205,-120],[-60,-236],[-226,-36],[20,-232],[-240,50],[110,-216],[-150,120],[190,-150],[-60,190],[238,-60],[60,226],[226,70],[150,176]],
  strk=S.paper(G.strip(ST.map(p=>p),9),{color:'#b5524a',lift:0,shadow:0,thick:0,rim:0,rough:1,along:G.smooth(ST,false)[0],alongW:40,px:0,py:0});DI.add(strk);
 const tE=at('b2','Enterococcus'),tF=at('b2','faecalis'),tTop=at('b2','top'),t0s=t2+.84,dS=Math.max(.6,tF-t0s-.36);
 strk.set(-1,{reveal:0}).to(t0s,{reveal:1},dS,'lin');
 const PP=S.group({x:206,y:640,z:36,rot:0}),ppS=S.paper(G.strip([[0,0],[0,-250]],[5,24]),{color:'#fbf4e2',to:'#e4d5b4',lift:16,thick:3,rough:.6,px:0,py:0}),ppW=S.paper(G.strip([[0,2],[0,-66]],[6,11]),{color:'gold',lift:0,shadow:0,thick:0,rim:0,rough:.4,px:0,py:0});PP.add(ppS,ppW);
 PP.from(t2+.2,{y:'-=80',a:0},.15,'out').to(t2+.3,{y:822},.2,'io').to(t2+.52,{y:690},.14,'in').to(t2+.62,{x:DX+ST[0][0],rot:28},.22,'io').to(t2+.62,{y:DY+ST[0][1]},.22,'back');
 {const P=G.smooth(ST,false)[0],n=26;for(let i=1;i<=n;i++){const q=P[Math.round(i/n*(P.length-1))];PP.to(t0s+(i-1)/n*dS,{x:DX+q[0],y:DY+q[1]},dS/n,'lin')}}PP.exit(t0s+dS,{y:'-=260',a:0},.3,'in');S.sfx(t0s,'slide',.5);
 const colony=(col,k,o)=>inst('col'+k,G.blob(0,0,20,19,{seed:3+k%4,amp:.07}),{color:col[0],to:col[1],lift:7,thick:3,rough:.8,paint:c=>{c.fillStyle='rgba(255,255,240,.62)';c.beginPath();c.ellipse(-6,-7,6,4.5,-.6,0,7);c.fill()}},o);
 {const P=G.smooth(ST,false)[0],r=rng(31),got=[],N=58;for(let i=0,tries=0;i<N&&tries<4000;tries++){const u=r(),q=P[Math.floor(u*(P.length-1))],x=q[0]+(r()-.5)*46,y=q[1]+(r()-.5)*46,R=.62+r()*.62;if(Math.hypot(x,y)>258||got.some(g=>Math.hypot(g[0]-x,g[1]-y)<21*(g[2]+R)+3))continue;got.push([x,y,R]);const kind=[7,19,33,46].includes(i)?1:[12,27,41].includes(i)?2:0,early=i%3===0,q0=colony([['#f7cb5c','#d79a22'],['#5f94e0','#2f62b4'],['#b4d0f3','#7ba4da']][kind],kind*4+i%4,{x,y,s:R});DI.add(q0);q0.from(early?t0s+u*dS+.1:tTop-.08+u*.75,{s:0},.45,'spring');i++}}
 S.sfx(tTop-.05,'pop',.7).sfx(tTop+.25,'pop',.45).sfx(tTop+.5,'pop',.4);
 // the lens: one gold colony is made of pairs of round cells
 const LX=702,LY=944,LN=S.group({x:LX,y:LY,z:30});
 LN.add(S.paper(G.rrect(-23,176,46,250,22),{color:'#3f73c4',to:'#27508f',lift:22,thick:6,rot:-38,px:0,py:0}),S.paper(G.ellipse(0,0,166),{color:'#3b1216',to:'#250a0d',lift:0,shadow:0,thick:0,rim:0,rough:.3,px:0,py:0}),S.paper(G.add(G.ellipse(0,0,192),G.ellipse(0,0,160)),{color:'#e6edf7',to:'#9db3d1',lift:26,thick:7,rough:.3,px:0,py:0}));
 LN.from(tF-.24,{x:'+=460',y:'+=420',rot:26},.5,'soft');S.sfx(tF-.25,'slide',.6);
 const P=S.group({x:LX,y:LY,s:.74,z:34}),P1=pair(),PM=mask({y:-26});P.add(P1,PM);P.sway({rot:2.5,y:3,period:3.1});P.from(tF-.02,{s:.05},.6,'spring');S.sfx(tF,'pop',.8);
 const tS=at('b2','1998')+.05;PM.show(tS+.24);
 FM.to(tS-.16,{x:LX+30,y:LY-190,rot:-14,s:.95},.24,'io').to(tS+.08,{x:LX,y:LY-19,rot:0,s:.74},.17,'in').hide(tS+.24);P.to(tS+.24,{s:.68},.08,'out').to(tS+.32,{s:.74},.45,'spring');S.sfx(tS+.22,'thud',.9);
 const tN=at('b2','failed')-.06,n54=[S.text('54',{x:196,y:1040,size:168,color:'enamel',z:20}),label('failed teeth,',{x:196,y:1156,z:20}),label('all with lesions',{x:196,y:1202,size:36,z:20})];
 n54[0].from(tN,{s:.3,a:0},.45,'back');n54[1].from(tN+.14,{y:'+=24',a:0},.35,'soft');n54[2].from(tN+.24,{y:'+=24',a:0},.35,'soft');S.sfx(tN,'tap',.7);
 TH.to(tN,{s:.41},.2,'out').to(tN+.2,{s:.38},.4,'io');

 // =============== b3: two beakers of calcium hydroxide ===============
 const t3=B.b3.t0;
 TH.exit(t3-.2,{x:'-=420'},.4,'in');n54.forEach((q,i)=>q.exit(t3-.22+i*.03,{x:'-=420'},.4,'in'));DI.exit(t3-.12,{y:'+=900',rot:-20},.5,'in');LN.exit(t3-.2,{x:'+=620',y:'+=300',rot:30},.45,'in');S.sfx(t3-.15,'whoosh',.7);
 const IN=G.svg('M-242 -300 L242 -300 L242 226 C242 262 224 280 188 280 L-188 280 C-224 280 -242 262 -242 226Z'),SURF=-214,liqTop=(a,ph)=>{const p=[];for(let x=-238;x<=238;x+=14)p.push([x,SURF+a*Math.sin(x/52+ph)]);return p},
  LIQ=ph=>[[...liqTop(6,ph),[238,226],[236,246],[222,268],[188,276],[-188,276],[-222,268],[-236,246],[-238,226]]],
  WALL=[G.svg('M-278 -312 C-262 -312 -260 -300 -260 -284 L-260 230 C-260 276 -236 300 -190 300 L190 300 C236 300 260 276 260 230 L260 -284 C260 -300 262 -312 278 -312 L278 -326 L236 -326 L236 226 C236 260 222 274 188 274 L-188 274 C-222 274 -236 260 -236 226 L-236 -326 L-300 -326 C-306 -316 -292 -312 -278 -312Z')[0]];
 const sed=(h,sd)=>{const r=rng(sd),p=[];for(let x=-234;x<=234;x+=18)p.push([x,268-h*(.55+.45*Math.cos(x/234*1.35))-r()*9]);return[[...p,[232,246],[218,264],[188,272],[-188,272],[-218,264],[-232,246]]]};
 const chipP=c=>{c.fillStyle='rgba(150,140,110,.25)';c.beginPath();c.arc(4,4,5,0,7);c.fill()},chip=(k,o)=>inst('chip'+k,G.blob(0,0,17,12,{seed:20+k,amp:.32,lobes:6}),{color:'#fffaf0',to:'#dfd8c4',lift:7,thick:2,rough:1.4,paint:chipP},o);
 const beaker=(o,milk,h,sd)=>{const bk=S.group({...o,z:28}),ft=S.group({...o,z:44});
  bk.add(S.paper(IN,{color:'#27375c',to:'#1b2947',a:.75,lift:20,thick:0,rough:.4,px:0,py:0}),S.paper(LIQ(sd),{color:mix('#4f86c9','#eef3f7',milk),to:mix('#2f5c9d','#c3d2e4',milk),lift:0,shadow:0,thick:0,rough:.8,rim:1.4,px:0,py:0}));
  bk.add(S.dyn(c=>{c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=6;c.lineCap='round';for(let i=0;i<5;i++){c.beginPath();c.moveTo(222,150-i*76);c.lineTo(i%2?192:172,150-i*76);c.stroke()}},{}));
  const sd1=S.paper(sed(h,sd),{color:'#fbf5e6',to:'#ddd3ba',lift:6,thick:2,rough:2,px:0,py:0});
  ft.add(sd1,S.paper(WALL,{color:'#e3ecf8',to:'#a5bad8',a:.92,lift:12,thick:4,rough:.3,px:0,py:0}),S.dyn(c=>{const g=c.createLinearGradient(-214,0,-160,0);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.roundRect(-214,-190,40,400,20);c.fill()},{}));
  const mv=(m,t,p,d,e)=>{bk[m](t,p,d,e);ft[m](t,p,d,e);return q},q={bk,ft,sd1,mv};return q};
 const b1=beaker({x:540,y:906,s:.96,sx:1.24},.1,34,2),b2=beaker({x:796,y:894,s:.8},.62,96,5);
 b1.mv('from',t3-.12,{y:'+=900'},.75,'soft');S.sfx(t3+.1,'slide',.6);
 PM.tie(t3-.1,.42,.5);P.to(t3-.2,{x:528,y:560,rot:-14},.38,'out').to(t3+.18,{y:930,rot:0},.5,'in').to(t3-.2,{s:1.12},.6,'io').to(t3+.68,{y:902},.5,'out').to(t3+1.18,{y:920},.6,'sine');S.sfx(t3+.6,'drop',.8);
 // splash
 S.dyn((c,t)=>{const p=clamp((t-t3-.55)/.5);if(p<=0||p>=1)return;for(let i=0;i<12;i++){const a=-Math.PI*(.12+.76*i/11),d=(120+60*Math.sin(i*2.7))*E.out(p);c.fillStyle=`rgba(196,220,248,${1-p})`;c.beginPath();c.arc(540+Math.cos(a)*d*1.5,720+Math.sin(a)*d+190*p*p,10*(1-p*.6),0,7);c.fill()}},{z:45});
 // the proton pump: a revolving door set in the wall of the right cell. Which way the protons go is not in the abstract, so nothing passes through it.
 const pump=()=>{const g=S.group({x:176,y:66,rot:22}),seat=inst('pseat',G.ellipse(0,0,56),{color:'#2b4a86',to:'#1d3566',lift:8,thick:3,rough:.5}),hole=inst('phole',G.ellipse(0,0,44),{color:'#0e1830',to:'#16244a',lift:0,shadow:0,thick:0,rim:-1,rough:.4}),cap=[-1,1].map(m=>inst('pcap'+m,G.arc(0,0,40,64,m>0?-42:138,m>0?42:222),{color:'#cfe0f8',to:'#8fb0e0',lift:7,thick:3,rough:.5})),
   rt=S.group(),bl=[];for(let i=0;i<4;i++)bl.push(inst('pbl',G.svg('M-6 -4 L6 -4 C16 -20 14 -34 2 -41 C-8 -36 -10 -20 -6 -4Z'),{color:'#dce9fb',to:'#8fb3e6',lift:5,thick:2,rough:.4},{rot:i*90}));rt.add(...bl,inst('phub',G.ellipse(0,0,11),{color:'#f6efdd',lift:5,thick:2,rough:.3}));g.add(seat,hole,rt,...cap);g.rt=rt;return g};
 const tP=at('b3','proton')-.08,tH=at('b3','high')-.06,tU=at('b3','until')-.05;
 const pu=pump();P1.add(pu);pu.from(tP,{s:0,rot:-120},.6,'spring').hide(B.b4.t0+.4);S.sfx(tP,'pop',.7);pu.rt.to(tP+.1,{rot:'+=2600'},B.b4.t0-tP,'lin');
 S.cam.to(tP-.35,{s:1.2,x:44,y:-6},.9,'io').to(at('b3','helped')+.05,{s:1,x:0,y:0},.7,'io');
 // calcium hydroxide falls, slides off, settles
 const tC=at('b3','calcium')-.15;b1.sd1.set(-1,{s:.02,a:0}).to(tC+.55,{s:1,a:1},1.1,'out');b1.sd1.px=0;b1.sd1.py=272;b2.sd1.px=0;b2.sd1.py=272;
 {const r=rng(17),FL=S.group({x:540,y:906,s:.96,sx:1.2,z:40});for(let i=0;i<26;i++){const x0=(r()-.5)*420,t=tC+i*.045,hit=Math.abs(x0)<175,q=chip(i%5,{x:x0,y:-420,s:.9+r()*.8,rot:r()*180});FL.add(q);q.show(t);const top=-104+Math.abs(x0)*.18;if(hit){const x1=Math.sign(x0||1)*(205+r()*22);q.to(t,{y:top},.42,'in').to(t+.42,{x:x1,rot:'+=140'},.34,'out').to(t+.44,{y:top+60},.32,'in').to(t+.76,{y:232+r()*20},.5,'in').exit(t+1.3,{a:0},.3)}else q.to(t,{y:232+r()*20,rot:'+=200'},1.05,'in').exit(t+1.1,{a:0},.3)}
  P.to(tC+.38,{y:'+=12'},.14,'out').to(tC+.52,{y:'-=12'},.4,'spring').to(tC+.86,{y:'+=8',rot:3},.14,'out').to(tC+1,{y:'-=8',rot:0},.4,'spring');S.sfx(tC+.3,'tick',.6).sfx(tC+.55,'tick',.5).sfx(tC+.8,'tick',.4);FL.hide(tU)}
 const phT=(t,x,y)=>S.text(t,{x,y,size:104,color:'enamel',z:43}),ph1=phT('pH 11.1',540,1244),lb1=label('survived',{x:284,y:1296,size:40,z:43}),ph2=phT('pH 11.5',796,1222),lb2=label("didn't survive",{x:796,y:1296,size:40,z:43});
 ph1.from(at('b3','survive')-.02,{s:.4,a:0},.45,'back').to(tU,{x:284,y:1222,s:.92},.7,'io');ph2.set(-1,{s:.92});S.sfx(at('b3','survive')-.08,'tap',.6);
 b1.mv('to',tU,{x:284,y:894,s:.8,sx:1},.7,'io');P.to(tU,{x:277,y:908,s:.79},.7,'io');
 b2.mv('from',tU+.02,{x:'+=640'},.75,'soft');S.sfx(tU,'slide',.8);
 const Q=S.group({x:789,y:900,s:.79,z:34}),Q1=S.group(),QG=cells('gray'),Qc=cells(),QM=mask({y:-26}).tie(-2,.42,0),Qp=pump();Q1.add(Qc,QG,Qp);Q.add(Q1,QM);Qp.rt.to(tU,{rot:900},tH-tU+.1,'out');QG.set(-1,{a:0}).to(tH,{a:1},.4,'io');
 Q.from(tU+.02,{x:'+=640'},.75,'soft').sway({rot:1.4,y:2,period:3.4,phase:.4}).to(tH,{rot:12,s:.82},.16,'out').to(tH+.16,{rot:-152,s:.79},.75,'io').to(tH+.3,{y:1016},.75,'bounce');QM.to(tH+.3,{y:10,x:14,rot:-7},.5,'out');S.sfx(tH,'pop',.5).sfx(tH+.62,'thud',.7);
 ph2.from(at('b3','pH')-.1,{s:.4,a:0},.45,'back');S.sfx(at('b3','pH')-.1,'tap',.6);lb2.from(tH+.3,{y:'+=22',a:0},.35,'soft');lb1.from(tH+.1,{y:'+=22',a:0},.35,'soft');

 // =============== b4: 29 failed teeth, 11 with the species, one dominated ===============
 const t4=B.b4.t0;
 b1.mv('exit',t4-.24,{y:'+=760',rot:-10},.42,'in');b2.mv('exit',t4-.18,{y:'+=760',rot:10},.42,'in');P.exit(t4-.24,{y:'+=760'},.42,'in');Q.exit(t4-.18,{y:'+=760'},.42,'in');[ph1,lb1,ph2,lb2].forEach((q,i)=>q.exit(t4-.24+(i>1?.05:0),{y:'+=60',a:0},.25,'in'));S.sfx(t4-.2,'whoosh',.7);
 const MS=G.tf(full(side(RS)),{sx:.112,sy:.172}),lit=(on)=>c=>{c.save();c.scale(.112,.172);
   tr(c,full(side(CS,1))[0],true);c.fillStyle='#0f182f';c.fill();
   const st=stubShape[0];
   if(on){for(const[q,a]of[[1.02,.42],[.8,.4],[.55,.4]]){tr(c,full(side(CS,q))[0],true);c.fillStyle=`rgba(255,212,110,${a})`;c.fill()}}
   tr(c,st,true);c.fillStyle='#ee9650';c.fill();
   for(const p of strips(side(CS,1.04),side(CS,.86))){tr(c,p,true);c.fillStyle=on?'rgba(148,98,48,.9)':'rgba(110,72,40,.9)';c.fill()}
   c.restore();c.strokeStyle='rgba(120,78,36,.35)';c.lineWidth=2;for(const m of[-1,1]){tr(c,side(RS).map(([x,y])=>[m*(x-34)*.112+bend(y)*.112,y*.172]));c.stroke()}};
 const GX=i=>96+(i%6)*105,GY=i=>684+Math.floor(i/6)*138,FOUND=[1,4,8,9,13,15,18,20,23,26,28],DOM=15,isF=i=>FOUND.includes(i),MI=[];
 for(let i=0;i<29;i++){const g=S.group({x:GX(i),y:GY(i),z:4}),le=inst('mles',G.blob(0,0,19,15,{seed:4,amp:.07}),{color:'#ea5a5f',to:'#a92d35',lift:3,thick:1,rough:1},{x:2.5,y:55}),of=inst('mroot',MS,{color:'#f0d6a0',to:'#d9ae6d',lift:8,thick:3,rough:.8,res:1.6,paint:lit(false)});g.add(le,of);g.of=of;g.le=le;MI.push(g);
  const u=t4-.08+i*.02;g.from(u,{x:540,y:940,s:.1,rot:(i%2?-1:1)*50},.6,'soft').sway({rot:1.2,period:3+i%4*.4,phase:i*.13})}
 S.sfx(t4,'flip',.7).sfx(t4+.25,'flip',.5);
 const tPC=at('b4','PCR')-.1,t11=at('b4','11')-.08;
 S.cam.to(t4-.2,{x:-182},.45,'io').to(t11-.42,{x:0},.6,'io');                                  // the rows fill the stage first, then make room for the count
 // one thin test beam per canal
 S.dyn((c,t)=>{if(t<tPC||t>B.b5.t0)return;const k=1.0/.98;for(let i=0;i<29;i++){const u=tPC+(i%6)*.05+Math.floor(i/6)*.07,p=clamp((t-u)/.35),off=isF(i)?1:clamp(1-(t-t11-(i%7)*.04)/.35);if(p<=0||off<=0||isF(i)&&t>t11+.3+FOUND.indexOf(i)*.05)continue;const X=GX(i),Y=GY(i),y0=Y-80,y1=lerp(y0,Y+24,E.out(p));c.save();c.beginPath();const cl=full(side(CS,.86))[0];cl.forEach(([x,y],j)=>j?c.lineTo(X+x*.112,Y+y*.172):c.moveTo(X+x*.112,Y+y*.172));c.closePath();c.clip();for(const[w,a]of[[1,.3],[.7,.3],[.4,.35]]){c.fillStyle=`rgba(255,220,130,${a*off})`;c.beginPath();c.moveTo(X-9*w,y0);c.lineTo(X+9*w,y0);c.lineTo(X+18*w,y1);c.lineTo(X-18*w,y1);c.fill()}c.restore()}},{z:9});
 S.sfx(tPC,'slide',.6);
 FOUND.forEach((i,k)=>{const u=t11+k*.05,on=inst('mrootOn',MS,{color:'#fbe6b8',to:'#eec27c',lift:12,thick:3,rough:.8,res:1.6,paint:lit(true)}),gp=tiny({s:.235,x:.5,y:12});MI[i].add(on,gp);on.from(u,{s:.7,a:0},.3,'back');gp.from(u+.05,{s:0},.4,'spring');MI[i].to(u,{s:1.1},.14,'out').to(u+.14,{s:1},.4,'spring')});S.sfx(t11,'pop',.8).sfx(t11+.2,'pop',.5).sfx(t11+.4,'pop',.4);
 for(let i=0;i<29;i++)if(!isF(i)){const u=t11+.05+(i%7)*.04;MI[i].of.to(u,{shade:.56},.4,'io');MI[i].le.to(u,{shade:.34},.4,'io');MI[i].to(u,{s:.94},.4,'io')}
 const n11=S.text('11',{x:880,y:694,size:230,color:'yellow',z:20}),of29=S.text('of 29',{x:880,y:818,size:84,color:'enamel',z:20});n11.from(t11,{s:.3,a:0},.5,'back');of29.from(at('b4','29')-.2,{y:'+=40',a:0},.4,'soft');S.sfx(at('b4','29')-.2,'tap',.5);
 // the one it dominated comes forward and turns out to be packed
 const tD=at('b4','dominated')-.12,tO=at('b4','only'),DM=root({x:GX(DOM),y:GY(DOM),s:.115,z:24,sd:6});DM.show(tD).to(tD,{x:880,y:1066,s:.42},.7,'soft').sway({rot:.7,y:2,period:3.6});DM.parts.beam.set(-2,{m:1});S.sfx(tD,'whoosh',.6);MI[DOM].to(tD,{s:1.16},.3,'back');
 const crowd=(g,{y0=-372,y1=118,r=30,sd=5,others=0,edge=.80}={})=>{const q=rng(sd),got=[];for(let k=0;k<5200;k++){const y=lerp(y0,y1,q()),w=hw(CS,y)*edge-r*1.15,x=(q()*2-1)*w;if(w<0||got.some(g=>Math.hypot((g[0]-x)*.62,(g[1]-y)*1.12)<r*1.52))continue;got.push([x,y])}got.sort((a,b)=>b[1]-a[1]);return got.map(([x,y],i)=>{const o={x:x+bend(y),y,s:r/36*.86,rot:(q()-.5)*56},n=others&&i%9===4?(i%2?beads(o,3):rod({...o,s:o.s*.9})):tiny(o,'tinyL');g.add(n);return n})};
 const C4=crowd(DM.parts.mid,{sd:8,r:40});C4.forEach((q,i)=>q.from(tD+.42+i/C4.length*Math.max(.7,at('b4','one')-tD-.4),{s:0,y:'+=60'},.4,'back').sway({rot:4,x:1.5,y:2,period:2.2+i%5*.3,phase:i*.17}));S.sfx(tO-.1,'pop',.6).sfx(tO+.12,'pop',.5).sfx(tO+.3,'pop',.4);
 const dt=S.tag('dominant in 1',{x:880,y:1284,size:40,color:'gold',z:40});dt.from(at('b4','one')-.05,{s:.5,a:0},.35,'back');S.sfx(at('b4','one')-.05,'tap',.6);

 // =============== b5: with and without a lesion ===============
 const t5=B.b5.t0;
 MI.forEach((g,i)=>g.exit(t5-.26+(i%6)*.012,{x:'-=760',rot:-20},.42,'in'));[n11,of29,dt].forEach(q=>q.exit(t5-.26,{a:0,y:'-=40'},.25,'in'));DM.exit(t5-.22,{x:'+=560',rot:16},.42,'in');S.sfx(t5-.2,'whoosh',.7);
 const tile=(x,les)=>{const g=S.group({x,y:776,z:2}),bn=S.paper(G.rrect(-222,-200,444,404,34),{color:'#e8ca94',to:'#d6ae74',lift:20,thick:5,rough:1,px:0,py:0,paint:spongy(90,-240,240,-215,220,les?61:62,19)}),r=root({x:0,y:0,s:.46,lesion:les,sd:les?3:4});r.parts.beam.k.v[0]={t:-1e9,d:0,a:0,b:0,e:E.lin};r.parts.beam.set(-2,{m:.45});g.add(bn,r);g.r=r;return g};
 const T1=tile(288,false),T2=tile(792,true);T1.from(t5-.02,{x:'-=560',rot:-10},.7,'soft');T2.from(t5+.1,{x:'+=560',rot:10},.7,'soft');S.sfx(t5+.05,'slide',.7);
 const tg1=S.tag('no lesion',{x:-128,y:166,size:36,color:'night',z:3}),tg2=S.tag('lesion',{x:150,y:166,size:36,color:'red',ink:'enamel',z:3});T1.add(tg1);T2.add(tg2);tg1.from(at('b5','2006')-.1,{s:.5,a:0},.35,'back');tg2.from(at('b5','2006')+.08,{s:.5,a:0},.35,'back');
 const tFd=at('b5','found')-.12;
 [T1,T2].forEach((T,k)=>{T.r.parts.beam.to(tFd-.3+k*.1,{v:1},.45,'io');const p=pair({x:4,y:44,s:.86});T.r.parts.mid.add(p);p.from(tFd+.12+k*.1,{s:0},.6,'spring').sway({rot:2,y:3,period:2.6+k*.3,phase:k*.3});T.pp=p});S.sfx(tFd-.25,'slide',.5).sfx(tFd+.15,'pop',.8);
 const MF=mask({x:794,y:788,s:.4,z:30});MF.from(at('b5','just')-.2,{x:'+=120',y:'-=330',rot:30,s:.8},.5,'in').sway({rot:2,y:1.5,period:2.9,phase:.3});S.sfx(at('b5','just')+.28,'tap',.8);
 // one round slot per tooth: a gold pair sits in it when the PCR was positive
 const slot=(o)=>inst('slot',G.ellipse(0,0,22),{color:'#101a33',to:'#1c2a4d',lift:5,thick:2,rough:.4,paint:c=>{c.strokeStyle='rgba(201,211,222,.75)';c.lineWidth=5;c.beginPath();c.arc(0,0,20,0,7);c.stroke()}},o),SL=[],mkSlots=(cx,rows,pos,tIn,tOn,d)=>{const tot=rows.reduce((a,c)=>a+c,0),off=new Set();const r=rng(pos*3+1);while(off.size<tot-pos)off.add(Math.floor(r()*tot));let i=0,k=0;rows.forEach((n,j)=>{for(let a=0;a<n;a++,i++){const g=S.group({x:cx+(a-(n-1)/2)*49,y:1020+j*49,z:6});g.add(slot({}));if(!off.has(i)){const t=tiny({s:.235});g.add(t);t.from(tOn+k/pos*d,{s:0},.35,'back');k++}g.from(tIn+i*.012,{s:0},.35,'back');SL.push(g)}});return k};
 const tW=at('b5','without')-.1,tL=at('b5','with')-.1;
 mkSlots(288,[9,9,9],22,at('b5','2006')+.05,tW,.55);mkSlots(792,[8,8,7],18,at('b5','2006')+.2,tL,.45);S.sfx(at('b5','2006')+.1,'flip',.6).sfx(tW,'pop',.6).sfx(tW+.25,'pop',.5).sfx(tL,'pop',.6).sfx(tL+.2,'pop',.5);
 const pct=(x,v,s,tt,z=20)=>{const a=S.text(v,{x,y:1204,size:112,color:'yellow',z}),b=label(s,{x,y:1290,size:38,z});a.from(tt,{s:.4,a:0},.45,'back');b.from(tt+.12,{y:'+=20',a:0},.35,'soft');return[a,b]};
 const pc=[...pct(288,'81.5%','22 of 27 teeth',tW+.3),...pct(792,'78%','18 of 23 teeth',tL+.15)];S.sfx(tW+.3,'tap',.6).sfx(tL+.15,'tap',.6);
 // the group sizes hold the space until each count is given, then the root fillings answer their word
 [[288,'27 teeth',tW,.08],[792,'23 teeth',tL,.2]].forEach(([x,v,tt,d])=>{const q=label(v,{x,y:1206,size:52,z:20});q.from(at('b5','found')+d,{y:'+=22',a:0},.35,'soft').exit(tt+.02,{a:0,y:'-=18'},.22,'in')});
 const tRF=at('b5','root-filled')-.05;[T1,T2].forEach((T,k)=>{T.r.parts.stub.to(tRF+k*.14,{s:1.16,y:-33},.18,'out').to(tRF+.2+k*.14,{s:1,y:0},.6,'spring');T.pp.to(tRF+k*.14,{y:8},.2,'out').to(tRF+.22+k*.14,{y:44},.5,'bounce')});MF.to(tRF+.14,{y:771},.2,'out').to(tRF+.36,{y:788},.5,'bounce');S.sfx(tRF,'tap',.6).sfx(tRF+.14,'tap',.5);
 const tM=at('b5','one')-.02;MF.to(tM,{rot:26,y:'+=14'},.16,'out').to(tM+.17,{y:1500,rot:150,x:'-=40'},.62,'in').hide(tM+.8);S.sfx(tM,'tick',.8).sfx(tM+.3,'whoosh',.35);
 // =============== b6: root slices, treated against primary (genus level) ===============
 const t6=B.b6.t0;
 T1.exit(t6-.22,{y:'-=60',a:0},.32,'in');T2.exit(t6-.12,{y:'-=60',a:0},.32,'in');pc.forEach(q=>q.exit(t6-.24,{a:0,y:'+=30'},.25,'in'));
 // a slice across the root: cementum, dentin with tubules, canal. Treated slices still hold a crescent of gutta-percha.
 const slicePaint=(R,L,kind,on,fine)=>c=>{const n=fine?150:34;c.lineCap='round';for(let i=0;i<n;i++){const a=i/n*6.283;c.strokeStyle=i%3?'rgba(140,92,42,.20)':'rgba(140,92,42,.36)';c.lineWidth=fine?2.4:1.5;c.beginPath();c.moveTo(Math.cos(a)*L,Math.sin(a)*L);c.quadraticCurveTo(Math.cos(a+.05)*(L+R)/2,Math.sin(a+.05)*(L+R)/2,Math.cos(a)*R,Math.sin(a)*R);c.stroke()}
   c.strokeStyle='rgba(158,108,54,.55)';c.lineWidth=R*.17;c.beginPath();c.arc(0,0,R,0,7);c.stroke();c.strokeStyle='rgba(255,240,206,.75)';c.lineWidth=R*.07;c.beginPath();c.arc(0,0,L+R*.035,0,7);c.stroke();
   if(fine)return;c.fillStyle='#2a1016';c.beginPath();c.arc(0,0,L,0,7);c.fill();if(on){c.fillStyle='rgba(255,206,104,.55)';c.beginPath();c.arc(0,0,L,0,7);c.fill()}
   if(kind){c.save();c.beginPath();c.arc(0,0,L,0,7);c.clip();c.fillStyle='#ef9149';c.beginPath();c.arc(-L*.1,-L*1.08,L*.82,0,7);c.fill();c.restore()}
   c.strokeStyle='rgba(20,6,8,.45)';c.lineWidth=R*.06;c.beginPath();c.arc(0,R*.02,L,Math.PI*1.05,Math.PI*1.95);c.stroke()};
 const disc=(kind,on,o={})=>inst('disc'+kind+on,G.blob(0,0,41,41,{seed:kind?3:6,amp:.03}),{color:on?'#fbe4b2':'#ecd09a',to:on?'#ecc079':'#d3a764',lift:8,thick:3,rough:.6,res:1.7,paint:slicePaint(41,22,kind,on)},o);
 const HIT=[[0,3,6,9,11,12,16,18,21,24],[2,5,9,13,16,19,22]],DS=[[],[]],DB=7;                                  // 10 of 25 = 40%, 7 of 25 = 28%
 const bx=(k,i)=>(k?792:288)+(i%5-2)*90,by=i=>664+Math.floor(i/5)*90,t6f=at('b6','failed')-.1,t6p=at('b6','primary')-.1;
 {let used=0;for(let k=0;k<2;k++)for(let i=0;i<25;i++){const from=SL[k?25+i:i],sx=from.get('x',t6-.1),sy=from.get('y',t6-.1),g=S.group({x:bx(k,i),y:by(i),z:6}),u=t6-.22+(i%5)*.03+Math.floor(i/5)*.05,of=disc(k?0:1,0);g.add(of);g.from(u,{x:sx,y:sy,s:.5},.62,'io').sway({rot:3,period:3+i%4*.4,phase:i*.11});from.hide(u);g.of=of;DS[k].push(g);
   if(HIT[k].includes(i)){const m=HIT[k].indexOf(i),v=(k?t6p:t6f)+m*.05,on=disc(k?0:1,1),gp=tiny({s:.235,y:k?0:7});g.add(on,gp);on.from(v,{s:.6,a:0},.3,'back');gp.from(v+.04,{s:0},.4,'spring');g.to(v,{s:1.12},.14,'out').to(v+.14,{s:1},.4,'spring')}else{const v=(k?t6p:t6f)+.25+(i%6)*.03;of.to(v,{shade:.42},.4,'io')}}}
 S.sfx(t6-.1,'flip',.7).sfx(t6+.15,'flip',.6).sfx(t6f,'pop',.7).sfx(t6f+.25,'pop',.5).sfx(t6p,'pop',.7).sfx(t6p+.2,'pop',.5);
 const st6=(x,v,l,tl,tv)=>{const a=S.text(v,{x,y:1150,size:136,color:'yellow',z:20}),b=label(l,{x,y:1246,size:40,z:20});b.from(tl,{y:'+=24',a:0},.35,'soft');a.from(tv,{s:.4,a:0},.45,'back');return[a,b]};
 const s6=[...st6(288,'40%','treated canals',at('b6','find')-.1,t6f+.3),...st6(792,'28%','primary infections',at('b6','find')+.1,t6p+.25)],gn=label('genus Enterococcus',{x:540,y:1300,size:36,color:'steel',z:20});gn.from(at('b6','find')+.3,{a:0},.3,'out');S.sfx(t6f+.3,'tap',.6).sfx(t6p+.25,'tap',.6);
 // sometimes it dominates: one treated slice swells and is packed
 const t6s=at('b6','sometimes')-.3,t6d=at('b6','dominates')-.1,BD=S.group({x:bx(0,HIT[0][3]),y:by(HIT[0][3]),s:.16,z:26}),R6=256,L6=150;
 BD.add(S.paper(G.blob(0,0,R6,R6,{seed:3,amp:.03}),{color:'#fbe4b2',to:'#e2b06a',lift:34,thick:9,rough:1,px:0,py:0,paint:slicePaint(R6,L6,1,1,true)}),S.paper(G.blob(0,0,L6,L6,{seed:8,amp:.03}),{color:'#3a1318',to:'#200a0e',lift:0,shadow:0,thick:0,rim:-2,rough:1,px:0,py:0}));
 BD.add(S.paper(G.svg('M-128 -78 C-96 -140 -20 -152 40 -145 C96 -136 126 -98 134 -68 C96 -66 72 -98 14 -100 C-44 -102 -84 -62 -128 -78Z'),{color:'#f29c55',to:'#cc6c2d',lift:8,thick:3,rough:1.4,px:0,py:0}));
 {const q=rng(14),got=[];for(let k=0;k<9000;k++){const a=q()*6.283,d=Math.sqrt(q())*(L6-20),x=Math.cos(a)*d,y=Math.sin(a)*d;if(y<-72+Math.abs(x)*.16||got.some(g=>Math.hypot((g[0]-x)*.6,(g[1]-y)*1.06)<30))continue;got.push([x,y])}got.sort((a,b)=>b[1]-a[1]);got.forEach(([x,y],i)=>{const o={x,y,s:.5,rot:(q()-.5)*50},n=i===7||i===19?beads({...o,s:.52},3):tiny(o,'tinyL');BD.add(n);n.from(t6s+.3+i*.017,{s:0},.35,'back').sway({rot:4,x:1.5,y:1.5,period:2.3+i%4*.3,phase:i*.19})})}
 BD.show(t6s).to(t6s,{x:540,y:846,s:.93},.62,'soft').sway({rot:1,y:2,period:3.8});S.sfx(t6s,'whoosh',.7).sfx(t6s+.5,'pop',.5).sfx(t6s+.75,'pop',.4);
 DS.flat().forEach((g,i)=>g.to(t6s+.05,{a:.42},.4,'io'));
 const M6=mask({x:446,y:722,s:.84,rot:-22,z:44});M6.from(t6d-.12,{x:180,y:470,rot:-120,s:.5},.42,'in').to(t6d+.3,{rot:-32},.16,'out').to(t6d+.46,{rot:-22},.6,'spring').sway({rot:2.4,period:2.4});S.sfx(t6d+.28,'tap',.8);

 // =============== b7: the tug of war, then the snapshots ===============
 const t7=B.b7.t0;
 DS.flat().forEach((g,i)=>g.exit(t7-.26+(i%5)*.014,{s:.2,a:0},.28,'in'));[...s6,gn].forEach(q=>q.exit(t7-.26,{a:0,y:'+=30'},.24,'in'));BD.exit(t7-.2,{s:.3,x:262,y:1162,a:.2},.34,'in');S.sfx(t7-.15,'whoosh',.6);
 M6.to(t7-.22,{x:540,y:800,s:.92,rot:0},.6,'io');
 const cardF=(txt,col)=>c=>{c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='rgba(42,84,160,.24)';[[-88,-108,176],[-88,-86,150],[-88,56,176],[-88,78,164],[-88,100,120]].forEach(([x,y,w])=>c.fillRect(x,y,w,9));c.fillStyle=col;c.beginPath();c.roundRect(-104,-56,208,86,14);c.fill();c.fillStyle='#fffaf0';let z=50;while(measure(txt,z,700)>186)z--;c.font=font(z,700);c.fillText(txt,0,-13+z*.36)};
 const photo=(les)=>c=>{c.fillStyle='#141d36';c.fillRect(-96,-122,192,196);c.save();c.beginPath();c.rect(-96,-122,192,196);c.clip();c.fillStyle='#5b6b8d';c.fillRect(-96,-122,192,196);c.translate(-22,-36);c.scale(.2,.215);if(les){c.fillStyle='#1b2338';c.beginPath();c.ellipse(AX,316,150,104,0,0,7);c.fill()}tr(c,full(side(RS))[0],true);c.fillStyle='#c4cfe2';c.fill();tr(c,full(side(CS,.8))[0],true);c.fillStyle='#e9effa';c.fill();c.restore();
   c.save();c.translate(52,30);c.fillStyle='#f6efdd';c.beginPath();c.arc(0,0,33,0,7);c.fill();c.strokeStyle='#14213f';c.lineWidth=5;c.beginPath();c.arc(0,0,33,0,7);c.stroke();c.lineCap='round';c.lineWidth=6;c.beginPath();c.moveTo(0,0);c.lineTo(0,-21);c.moveTo(0,0);c.lineTo(14,8);c.stroke();c.restore()};
 const CD=[],card=(x,y,rot,txt,col,t,dx,i)=>{const g=S.group({x,y,rot,s:.88,z:30+i}),fr=S.paper(G.rrect(-116,-140,232,280,10),{color:'#fbf4e2',to:'#eadfc4',lift:18,thick:4,rough:.8,px:0,py:0,paint:cardF(txt,col)}),bk=S.paper(G.rrect(-116,-140,232,280,10),{color:'#fffdf6',to:'#ece6d8',lift:18,thick:4,rough:.8,px:0,py:0,paint:photo(i<2)});g.add(fr,bk);g.from(t,{x:'+='+dx,rot:rot+Math.sign(dx)*30},.6,'soft').sway({rot:1,y:3,period:3.1+i*.3,phase:i*.27});
  const f=at('b7','snapshots')-.02+[.06,.12,.09,.15][i];fr.to(f,{flip:90},.15,'in').hide(f+.15);bk.set(-1,{flip:-90}).show(f+.15).to(f+.15,{flip:0},.24,'out');g.to(f,{s:.95},.15,'out').to(f+.15,{s:.88},.35,'spring');CD.push(g);return g};
 const tSt=at('b7','studies')-.35;
 card(112,744,-9,'LINK','#b0343a',tSt,-460,0);card(178,884,6,'LINK','#b0343a',tSt+.12,-460,1);card(968,744,9,'NO LINK','#2a54a0',tSt+.06,460,2);card(902,884,-6,'NO LINK','#2a54a0',tSt+.18,460,3);M6.tie(tSt+.25,.01,.25);S.sfx(tSt,'slide',.7).sfx(tSt+.14,'slide',.5);
 // ribbons from the mask to the two camps
 const tDi=at('b7','disagree')-.08,tLk=at('b7','link')-.05,tLs=at('b7','lesions')-.05,tSn=at('b7','snapshots')-.04,tCa=at('b7','cause')-.06;
 const pull=(t,dx,d=.28)=>{M6.to(t,{x:540+dx,rot:dx*.06},d,'back');CD.forEach((g,i)=>{const L=i<2;g.to(t,{x:(i===0?112:i===1?178:i===2?968:902)+(L?(dx<0?-22:16):(dx>0?22:-16))},d,'back')});S.sfx(t,'tear',.25)};
 pull(tDi,-74);pull(tDi+.42,78);pull(tLk+.02,-60);pull(tLk+.42,58);pull(tLs+.1,0,.4);
 S.dyn((c,t)=>{const p=clamp((t-tSt-.35)/.35);const f=1-clamp((t-B.b8.t0+.3)/.14);if(p<=0||f<=0)return;c.globalAlpha*=f;const sl=clamp((t-tSn)/.6),mx=M6.get('x',t),my=M6.get('y',t),a=1;for(const m of[-1,1]){const cx=CD[m<0?1:3].get('x',t)+m*-70,cy=806,ex=mx+m*140*.92+0,ey=my-24,x1=lerp(cx,ex,E.out(p)),y1=lerp(cy,ey,E.out(p)),sag=30+sl*46+Math.sin(t*5)*3;for(const[w,col]of[[22,'rgba(8,12,26,.4)'],[17,'#2a4278'],[9,'#4469b0']]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(cx,cy+(w===22?7:0));c.quadraticCurveTo((cx+x1)/2,(cy+y1)/2+sag*p-14+(w===22?7:0),x1,y1+(w===22?7:0));c.stroke()}}},{z:29});
 M6.to(tSn+.1,{y:812,rot:-3},.6,'sine');
 // bottom line: does the pair cause the lesion? Two round windows and an arrow that never closes
 const port=(x,y,o)=>{const g=S.group({x,y,z:12});g.add(S.paper(G.ellipse(0,0,150),{color:'#dfe8f5',to:'#9fb4d2',lift:20,thick:6,rough:.4,px:0,py:0}),S.paper(G.ellipse(0,0,136),{lift:0,shadow:0,thick:0,rim:-1.4,rough:.3,px:0,py:0,...o}));return g};
 const W1=port(262,1162,{color:'#0f182f',to:'#22335e',paint:c=>{const g=c.createRadialGradient(0,-30,10,0,0,150);g.addColorStop(0,'rgba(255,206,104,.5)');g.addColorStop(1,'rgba(255,206,104,0)');c.fillStyle=g;c.fillRect(-150,-150,300,300)}}),P7=pair({s:.62});W1.add(P7);P7.sway({rot:2.5,y:3,period:2.7});
 const clipR=(()=>{const g=S.group({x:818,y:1162,z:12});const rt=c=>{c.save();c.translate(-6,-34);c.scale(.36,.36);c.fillStyle='#e04d54';c.beginPath();c.ellipse(AX,300,190,116,0,0,7);c.fill();c.fillStyle='#8d2329';c.beginPath();c.ellipse(AX+4,312,120,72,0,0,7);c.fill();tr(c,G.offset(full(side(RS)),12)[0],true);c.fillStyle=PAL.pdl;c.fill();tr(c,full(side(RS))[0],true);c.fillStyle='#eccb90';c.fill();c.lineWidth=40;c.strokeStyle='rgba(172,124,66,.35)';c.stroke();tr(c,full(side(CS))[0],true);c.fillStyle='#101a33';c.fill();c.restore()},bp=spongy(60,-150,150,-150,150,71,17);g.add(S.paper(G.ellipse(0,0,150),{color:'#dfe8f5',to:'#9fb4d2',lift:20,thick:6,rough:.4,px:0,py:0}),S.paper(G.ellipse(0,0,136),{color:'#e8ca94',to:'#d6ae74',lift:0,shadow:0,thick:0,rim:-1.4,rough:.3,res:1.4,px:0,py:0,paint:c=>{bp(c);rt(c)}}));return g})();
 W1.from(t7+.08,{s:.1,a:0},.5,'back');clipR.from(tLk-.05,{s:.1,a:0},.5,'back');S.sfx(t7+.12,'pop',.6).sfx(tLk-.05,'pop',.6);
 const tNo=tSn+.5,tQ=at('b7','none')+.3,QM7=S.text('?',{x:540,y:1164,size:190,color:'enamel',z:34});
 S.dyn((c,t)=>{const p=E.out(clamp((t-tNo)/.45)),r=E.out(clamp((t-tQ)/.25));const f=1-clamp((t-B.b8.t0+.3)/.14);if(p<=0||f<=0)return;c.globalAlpha*=f;const x0=440,x1=lerp(x0,lerp(622,486,r),p);c.lineCap='round';for(const[o,col,w]of[[6,'rgba(6,10,24,.45)',18],[0,'#f4ecdc',14]]){c.strokeStyle=col;c.lineWidth=w;c.setLineDash([26,28]);c.beginPath();c.moveTo(x0,1162+o);c.lineTo(x1,1162+o);c.stroke();c.setLineDash([]);if(r>0){c.globalAlpha=r*f;c.beginPath();c.moveTo(606,1162+o);c.lineTo(636,1162+o);c.stroke();c.globalAlpha=f}const hx=r>0?640:x1+16;c.beginPath();c.moveTo(hx-26,1162-28+o);c.lineTo(hx+4,1162+o);c.lineTo(hx-26,1162+28+o);c.stroke()}},{z:33});
 QM7.from(tQ,{s:.2,rot:-40,a:0},.45,'back').sway({rot:4,period:2.6});S.sfx(tNo,'slide',.5).sfx(tQ,'thud',.8);QM7.to(tCa,{s:1.22},.16,'out').to(tCa+.16,{s:1},.5,'spring');
 // camera flash
 S.dyn((c,t)=>{const p=(t-tSn)/.42;if(p<0||p>1)return;c.fillStyle=`rgba(255,253,244,${.72*(1-p)*(1-p)})`;c.fillRect(-300,-300,1700,2500)},{z:98});S.sfx(tSn,'snip',.9).sfx(tSn+.1,'flip',.7);

 // =============== b8: no detectable bacteria before filling ===============
 const t8=B.b8.t0;
 CD.forEach((g,i)=>g.exit(t8-.26,{x:'+='+(i<2?-460:460)},.36,'in'));M6.exit(t8-.26,{y:'-=300',a:0},.34,'in');W1.exit(t8-.24,{y:'+=420'},.36,'in');clipR.exit(t8-.2,{y:'+=420'},.36,'in');QM7.exit(t8-.26,{y:'+=300',a:0},.32,'in');S.sfx(t8-.2,'whoosh',.7);
 const BN2=S.paper(boneSh,{color:'#e8ca94',to:'#d6ae74',z:-40,lift:0,shadow:0,thick:0,rim:0,res:1});BN2.bake=()=>BN.bake();BN2.from(t8-.2,{y:1010},.75,'out');
 const mk8=(x,dirty)=>{const r=root({x,y:786,s:.62,stub:false,sd:dirty?7:9,z:1});r.parts.beam.k.v[0]={t:-1e9,d:0,a:0,b:0,e:E.lin};r.parts.beam.set(-2,{m:.7});const nb=newBone();r.add(nb);r.kids.splice(1,0,r.kids.pop());r.from(t8-.05+(dirty?.12:0),{y:'-=560'},.75,'soft');
  const fill=inst('gpfull',(()=>{const c=side(CS,.9).filter(p=>p[1]<268);return[bd([...c,...neg([...c].reverse())])]})(),{color:'#f3a25c',to:'#c9682a',lift:7,thick:3,rough:1.2,dir:'up',paint:c=>{c.lineCap='round';for(const[k,w,a]of[[-.5,26,'rgba(255,230,200,.36)'],[.45,30,'rgba(120,52,14,.2)']]){c.strokeStyle=a;c.lineWidth=w;tr(c,bd(side(CS,.9).map(([x,y])=>[x*k,y])));c.stroke()}}});r.parts.mid.add(fill);fill.set(-1,{wipe:0}).to(at('b8','filling')-.12,{wipe:1},.7,'io');r.nb=nb;return r};
 const L8=mk8(280,false),R8=mk8(800,true),tCn=at('b8','canals')-.1,tAny=at('b8','any')-.1;
 L8.parts.beam.to(tCn,{v:1},.7,'io').to(at('b8','filling')+.2,{a:.25},.4,'io');R8.parts.beam.to(tAny-.35,{v:1},.6,'io').to(at('b8','filling')+.2,{a:.25},.4,'io');S.sfx(tCn,'slide',.6).sfx(tAny-.35,'slide',.6);
 [[-150,-180,'b',12],[130,-90,'g',-20],[-116,-10,'r',60],[104,64,'b',-50],[-74,130,'g',34],[52,196,'r',76],[168,-230,'r',-60]].forEach(([x,y,k,rot],i)=>{const o={x:x+bend(y),y,rot,s:.72},n=k==='b'?beads(o,3):k==='g'?tiny({...o,s:.66},'tinyL'):rod(o);R8.parts.mid.add(n);n.from(tAny+.02+i*.07,{s:0},.4,'spring').sway({rot:5,x:2,y:2,period:2.4+i*.2,phase:i*.21})});S.sfx(tAny+.05,'pop',.6).sfx(tAny+.3,'pop',.5);
 S.sfx(at('b8','filling')-.12,'slide',.6);
 const t9x=B.b9.t0-.24,tHe=at('b8','healed')-.1,tMo=at('b8','more')-.05,px8=3.2;                                              // one baseline, 3.2 px per point
 const s79=K.stat(S,{z:38,x:280,y:1312,w:300,h:79*px8,color:'green',label:'none found',value:'79%',size:124}),s45=K.stat(S,{z:38,x:800,y:1312,w:300,h:45*px8,color:'steel',label:'bacteria found',value:'45%',size:88});
 const tgA=S.tag('none found',{x:280,y:1104,size:40,color:'night',z:40}),tgB=S.tag('bacteria found',{x:800,y:1104,size:40,color:'night',z:40}),tgH=S.tag('healed',{x:540,y:1284,size:40,color:'night',z:39});tgA.from(at('b8','detectable')-.05,{s:.5,a:0},.35,'back').exit(tHe+.12,{a:0},.2);tgB.from(tAny+.25,{s:.5,a:0},.35,'back').exit(tMo+.05,{a:0},.2);tgH.from(tHe+.25,{s:.5,a:0},.35,'back').exit(t9x,{y:'+=300'},.36,'in');S.sfx(at('b8','detectable')-.05,'tap',.5);
 s79.from(tHe,{wipe:0},.6,'out');s45.from(tMo,{wipe:0},.5,'out');S.sfx(tHe,'slide',.7).sfx(tMo,'slide',.6);
 L8.parts.les.to(tHe+.05,{s:.12},.85,'io').to(tHe+.8,{a:0},.2,'out');R8.parts.les.to(tMo+.05,{s:.74},.6,'io');
 S.cam.to(t8+.6,{s:1.04,y:-8},3,'sine').to(tHe-.2,{s:1,y:0},.7,'io');

 // =============== b9: unmasked, one of a crowd ===============
 const t9=B.b9.t0;
 s79.exit(t9-.26,{y:'+=420'},.36,'in');s45.exit(t9-.22,{y:'+=420'},.36,'in');L8.exit(t9-.3,{x:'-=560'},.42,'in');R8.exit(t9-.26,{x:'+=560'},.42,'in');S.sfx(t9-.05,'whoosh',.7);
 const T9=root({stub:false,bot:262}),nb9=newBone();T9.add(nb9);T9.kids.splice(1,0,T9.kids.pop());T9.from(t9-.02,{y:'-=900'},.75,'soft');const bm9=T9.parts.beam;bm9.set(-2,{m:.1});
 const tMx=at('b9','mixed')-.15,tTg=at('b9','target')-.15,tWh=at('b9','whole')-.05,tLo=at('b9','load')-.12;
 bm9.to(tMx,{m:1},.7,'io');
 // the cast that was standing in the dark
 {const q=rng(23),got=[[4,54]],spec=[];for(let k=0;k<6000&&spec.length<22;k++){const y=lerp(-292,226,q()),w=hw(CS,y)*.84-(y>170?24:40),x=(q()*2-1)*w;if(w<4||Math.hypot((x-4)*.62,(y-54)*1.0)<84||got.slice(1).some(g=>Math.hypot((g[0]-x)*.8,(g[1]-y)*1.25)<63))continue;got.push([x,y]);spec.push([x,y])}
  const near=(X,Y,no)=>spec.map(([x,y],i)=>[Math.hypot(x-X,y-Y),i]).filter(q=>q[1]!==no&&!(q[1]%9===6)).sort((a,b)=>a[0]-b[0])[0][1],s0=near(96,-70),STAY=[s0,near(-110,-200,s0)];
  spec.forEach(([x,y],i)=>{const kind=['b','r','b','r','b','r','g','b','r'][i%9],n0={x:x+bend(y),y,rot:(q()-.5)*110,s:(.86+q()*.24)*(y>170?.6:1)},n=kind==='b'?beads(n0,y>150?3:4):kind==='r'?rod(n0):tiny({...n0,s:.62*n0.s},'tinyL');T9.parts.mid.add(n);n.set(-1,{a:.13}).to(tMx+.1+Math.abs(x)/260*.35,{a:1},.35,'io').to(tMx+.1+Math.abs(x)/260*.35,{s:n0.s*1.15},.15,'out').to(tMx+.25+Math.abs(x)/260*.35,{s:n0.s},.4,'spring').sway({rot:6,x:4,y:4,period:2.3+i%5*.3,phase:i*.17});
   const stay=i===STAY[0]||i===STAY[1];const u=tTg+.35+clamp((y+400)/660)*.75;if(!stay)n.to(u,{y:'-=760',x:x*.55,rot:'+=200'},.85+q()*.2,'in').hide(u+1.05);else n.to(u,{s:n0.s*.66,rot:'+=60',y:'+='+(i===s0?46:30)},.6,'io')})}
 S.sfx(tMx,'slide',.6).sfx(tMx+.25,'pop',.5).sfx(tMx+.5,'pop',.4);
 const P9=pair({x:4,y:54,s:.78});T9.parts.mid.add(P9);P9.sway({rot:2.2,y:4,period:2.7});P9.to(at('b9','hardy')-.05,{s:.88},.18,'out').to(at('b9','hardy')+.13,{s:.78},.6,'spring').to(tMx+.1,{s:.6},.6,'io').to(tTg+.8,{s:.3,x:-46,y:150,rot:-22},.75,'io');S.sfx(at('b9','hardy')-.05,'tap',.5);
 // the mask ends up lying on the bone, on nobody
 const M9=mask({x:186,y:1240,s:.62,rot:-13,z:30,lift:4});M9.from(at('b9','call')-.2,{y:'-=760',x:'+=70',rot:160},.75,'bounce').sway({rot:.8,period:4});S.sfx(at('b9','call')+.12,'tap',.8);
 // side-vented needle and a sheet of irrigant going down, then back up with the load
 const ND=S.group({x:6,y:-720});T9.parts.mid.add(ND);ND.add(S.paper([G.svg('M-17 -420 L17 -420 L17 262 C17 278 8 286 0 286 C-8 286 -17 278 -17 262Z')[0],G.rrect(-2,214,13,46,6)[0]],{color:'#dfe7f2',to:'#93a6c2',lift:16,thick:4,rough:.3,px:0,py:0}));ND.to(tTg-.25,{y:-190},.6,'out').to(tTg+.4,{y:-60},.7,'io').to(tLo-.35,{y:-820},.5,'in').hide(tLo+.2);S.sfx(tTg-.2,'slide',.6);
 T9.parts.mid.add(S.dyn((c,t)=>{const p=clamp((t-tTg-.15)/.7),f=1-clamp((t-tLo+.35)/.7);if(p<=0||f<=0)return;const y1=lerp(-400,270,E.io(p)),pts=[];c.save();tr(c,full(side(CS,.95))[0],true);c.clip();const g=c.createLinearGradient(0,-400,0,280);g.addColorStop(0,`rgba(214,234,255,${.30*f})`);g.addColorStop(1,`rgba(150,196,248,${.52*f})`);c.fillStyle=g;c.beginPath();c.moveTo(-300,-420);for(let x=-300;x<=300;x+=20)c.lineTo(x,y1+12*Math.sin(x/38+t*9));c.lineTo(300,-420);c.fill();c.strokeStyle=`rgba(244,250,255,${.85*f})`;c.lineWidth=6;c.beginPath();for(let x=-300;x<=300;x+=20)c.lineTo(x,y1+12*Math.sin(x/38+t*9));c.stroke();
   for(let i=0;i<34;i++){const u=(i*.37+t*(.9+i%5*.14))%1,y=lerp(250,-400,u);if(y>y1)continue;const x=Math.sin(i*4.1+t*2)*hw(CS,y)*.74+bend(y);c.strokeStyle=`rgba(255,255,255,${.7*f})`;c.lineWidth=3;c.beginPath();c.arc(x,y,4+i%4*2.6,0,7);c.stroke()}c.restore()},{}));S.sfx(tTg+.15,'whoosh',.8).sfx(tTg+.7,'whoosh',.5);
 T9.parts.les.to(tLo,{s:.5},.95,'io');bm9.to(tLo-.2,{m:.86},.6,'io');S.sfx(tLo,'slide',.4);
 S.cam.to(tMx-.1,{s:1.05,y:10},1.2,'io').to(tTg+.2,{s:1,y:0},1.2,'io').to(tLo+.1,{s:1.03,y:16},1.6,'sine');
 S.coverAt=at('b1','blamed')+.32;
};
