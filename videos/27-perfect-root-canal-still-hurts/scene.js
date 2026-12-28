// Perfect root canal, still hurts. Hero: a pain compass. Its red needle points at whatever the evidence says is the source.
module.exports=(S,{K,G,D,E,PAL,mix,lerp,clamp,measure,rng})=>{
 const B=S.B,A=(b,w,n=0,l=.1)=>S.at(b,w,n)-l,RAD=Math.PI/180,P=c=>PAL[c]||c;
 const flat={lift:0,thick:0,rim:0,shadow:0};
 S.world('house');S.dust({n:12});
 S.headline('b1',{sub:'The needle points to the source'});

 // ---------- helpers ----------
 const trace=(c,s)=>{c.beginPath();for(const p of s){p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}};
 const fill=(c,s,col,a=1)=>{c.save();c.globalAlpha=a;c.fillStyle=P(col);trace(c,s);c.fill('evenodd');c.restore()};
 const bonePaint=(x0,y0,x1,y1,n,k=1,seed=6)=>c=>{const r=rng(seed);for(let i=0;i<n;i++){const X=lerp(x0,x1,r()),Y=lerp(y0,y1,r()),R=(4+r()*9)*k,q=r();c.fillStyle=q>.5?'rgba(176,132,74,.8)':'rgba(196,154,94,.7)';c.beginPath();c.ellipse(X,Y,R*(.8+q*.7),R*(1.1-q*.4),q*3,0,7);c.fill();c.fillStyle='rgba(120,82,40,.32)';c.beginPath();c.ellipse(X-R*.12,Y-R*.2,R*(.6+q*.5),R*.45,q*3,0,7);c.fill()}};
 // red rings that spread from a sore spot: ts = start times
 const waves=(x,y,ts,{r0=20,r1=150,d=.9,col='255,84,70',w=9,order=44,end=1e9}={})=>S.dyn((c,t)=>{if(t<end)for(const u of ts)for(let k=0;k<2;k++){const p=(t-u-k*.2)/d;if(p<=0||p>=1)continue;c.strokeStyle=`rgba(${col},${(1-p)*.85})`;c.lineWidth=w*(1-p*.6);c.beginPath();c.arc(x,y,lerp(r0,r1,E.out(p)),0,7);c.stroke()}},{order});
 // dashed line from the needle tip to the thing it points at, with a ring on the target
 const aim=(a,b,t0,t1,{r=30,col='gold',order=43}={})=>S.dyn((c,t)=>{const p=E.out(clamp((t-t0)/.35)),f=clamp((t1-t)/.2);if(p<=0||f<=0)return;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,M=(L-r)*p;c.globalAlpha=f;c.lineCap='round';for(const[cc,ww,o]of[['rgba(8,12,28,.55)',12,3],[P(col),8,0]]){c.strokeStyle=cc;c.lineWidth=ww;for(let q=6;q<M;q+=27){const e=Math.min(M,q+12);c.beginPath();c.moveTo(a[0]+ux*q,a[1]+uy*q+o);c.lineTo(a[0]+ux*e,a[1]+uy*e+o);c.stroke()}
   const k=clamp((t-t0-.25)/.3);if(k>0&&r){c.globalAlpha=f*k;c.lineWidth=ww-1;c.beginPath();c.arc(b[0],b[1]+o,r*(1.6-.6*E.out(k)),0,7);c.stroke();c.globalAlpha=f}}},{order});
 const label=(txt,x,y,t0,t1,o={})=>{const n=S.text(txt,{size:38,color:'enamel',weight:600,ls:-.01,lift:5,x,y,...o});n.from(t0,{y:'+=26',a:0},.35,'soft');if(t1!==undefined)n.exit(t1,{a:0,y:'-=20'},.25);return n};
 const big=(txt,x,y,t0,t1,o={})=>{const n=S.text(txt,{size:170,color:'yellow',ls:-.04,lift:12,thick:4,x,y,order:60,...o});n.from(t0,{s:.45,a:0,rot:-7},.5,'back').sfx(t0,'thud',.7);if(t1!==undefined)n.exit(t1,{a:0,y:'-=40'},.28);return n};

 // ---------- a muscle: overlapping bundles. F(u,v): u across the belly 0..1, v along the fibres 0 (origin) to 1 (insertion) ----------
 const muscle=(F,{n=6,res,base='#7a2628',cols=['#b8433d','#cb5a50','#a93a37'],tend=[.13,.1],lines=9,lw=2.4,taper=.3,o={}}={})=>{const m=F(.5,.5),g=S.group({px:m[0],py:m[1],...o});
  const band=(u0,u1,v0=0,v1=1,taper=.3)=>{const a=[],b=[];for(let i=0;i<=26;i++){const v=lerp(v0,v1,i/26),c=(u0+u1)/2,h=(u1-u0)/2*(1-taper+taper*Math.pow(Math.sin(Math.PI*clamp(v,.015,.985)),.55));a.push(F(c-h,v));b.unshift(F(c+h,v))}const cap=(v,h,d)=>[1,2,3,4,5,6,7].map(k=>F((u0+u1)/2+d*h*(1-k/4),v)),hh=v=>(u1-u0)/2*(1-taper+taper*Math.pow(Math.sin(Math.PI*clamp(v,.015,.985)),.55));return[[...a,...cap(v1,hh(v1),-1),...b,...cap(v0,hh(v0),1)]]};
  const line=(c,u,v0,v1)=>{c.beginPath();for(let i=0;i<=20;i++){const[x,y]=F(u,lerp(v0,v1,i/20));i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()};
  const ink=(sd,al=1)=>c=>{const r=rng(sd);c.lineCap='round';for(let i=0;i<lines*n;i++){const u=r(),a=r()*.5,b=a+.25+r()*.4;c.strokeStyle=r()>.5?`rgba(255,196,180,${.26*al})`:`rgba(70,10,18,${.26*al})`;c.lineWidth=lw*(.5+r()*.8);line(c,u,a,Math.min(1,b))}
   for(let i=0;i<=n*7;i++){const u=i/(n*7);c.strokeStyle=`rgba(250,232,208,${.5*al})`;c.lineWidth=lw*1.9;line(c,u,0,tend[0]*(.55+r()*.7));line(c,u,1-tend[1]*(.5+r()*.7),1)}};
  g.add(S.paper(band(-.035,1.035,0,1,.12),{color:base,to:mix(base,'night',.3),lift:16,thick:5,res}));
  g.strips=[];for(let i=0;i<n;i++){const s=S.paper(band(i/n+.004,(i+1)/n-.004,0,1,taper),{color:cols[i%cols.length],to:mix(cols[i%cols.length],'#5d1a20',.35),lift:4,thick:2,res,paint:ink(40+i)});g.strips.push(s);g.add(s)}
  g.hot=S.paper(band(-.02,1.02,0,1,.14),{color:'#ff6a56',to:'#f0423f',...flat,res,a:0,paint:ink(77,.9)});g.add(g.hot);
  g.flush=(t,a=.62,d=.35)=>{g.hot.to(t,{a},d,'out');return g};g.bunch=t=>{g.to(t,{sx:1.13,sy:.955},.22,'out').to(t+.26,{sx:1,sy:1},.7,'spring');return g};
  return g};
 const quad=(tl,tr,bl,br,bulge)=>(u,v)=>{const x0=lerp(tl[0],tr[0],u),y0=lerp(tl[1],tr[1],u),x1=lerp(bl[0],br[0],u),y1=lerp(bl[1],br[1],u);return[lerp(x0,x1,v)+(u-.5)*2*bulge*Math.sin(Math.PI*v),lerp(y0,y1,v)]};

 // ---------- teeth ----------
 const core='M-46 -268 C-24 -280 14 -278 52 -260 C54 -214 58 -172 62 -130 C78 -128 86 -108 82 -76 L74 -42 C40 -46 -40 -46 -76 -42 L-82 -76 C-88 -106 -78 -126 -58 -126 C-52 -170 -48 -220 -46 -268Z';
 // the treated molar: sealed access, gutta-percha to both tips
 const treated=(o={})=>{const g=K.tooth(S,{pulp:'orange',...o});g.core=S.paper(core,{color:'#eef2f6',to:'#c3cfdd',lift:2,thick:0,rim:1.4,rough:.6});g.hot=S.paper(D.lowerMolar,{color:'#ff5648',...flat,a:0});g.add(g.core,g.hot);return g};
 const throb=(g,t,s0,k=1.05)=>{g.to(t,{s:s0*k},.13,'out').to(t+.14,{s:s0},.5,'spring');g.hot&&g.hot.to(t,{a:.5},.12,'out').to(t+.16,{a:0},.6,'sine')};
 const vital=(kind,x,y,s,pulp='pulp')=>{const g=S.group({x,y,s});if(kind==='premolar'){const inner=G.tf(G.svg(D.premolar),{sx:.8,sy:.89,x:0,y:-3}),pu='M-26 -80 C-34 -110 -44 -140 -40 -172 C-26 -158 -14 -152 0 -152 C14 -152 28 -158 40 -170 C44 -140 34 -110 26 -80 C28 0 24 90 14 180 C10 230 2 270 -4 296 C-12 260 -18 200 -24 120 C-28 50 -28 -10 -26 -80Z';
   g.parts={outer:S.paper(D.premolar,{color:'enamel',to:mix('enamel','dentin',.28),lift:18,thick:4,paint:c=>{c.fillStyle=mix('dentin','marrow',.42);c.beginPath();c.moveTo(-160,-40);c.quadraticCurveTo(0,-96,160,-40);c.lineTo(160,400);c.lineTo(-160,400);c.fill()}}),dentin:S.paper(inner,{color:'dentin',to:mix('dentin','marrow',.3),lift:2,thick:0,rim:-1}),pulp:S.paper(pu,{color:pulp,to:mix(pulp,'pdl',.25),lift:2,thick:0,rim:-1})};
   g.hot=S.paper(pu,{color:'#ff4a3c',...flat,a:0});g.add(g.parts.outer,g.parts.dentin,g.parts.pulp,g.hot)}else{const t=K.tooth(S,{x:0,y:0,s:1,pulp});g.add(t);g.parts=t.parts;g.hot=S.paper(D.lowerMolarPulp,{color:'#ff4a3c',...flat,a:0});g.add(g.hot)}return g};
 const lesionAt=(x,y,r,seed=3)=>{const g=S.group({x,y});g.add(S.glow({x:0,y:0,r:r*2.4,color:'#ff5a3c',a:.45}),S.paper(G.blob(0,0,r,r*.9,{seed,amp:.14}),{color:'#a02a30',to:'#6f1a26',lift:3,thick:0,rim:-1}),S.paper(G.blob(0,0,r*.66,r*.58,{seed:seed+3,amp:.18}),{color:'red',to:'#c03a40',lift:2,thick:0,rim:.6}));return g};

 // ---------- the compass (one for the whole video). Needle angle: 0 up, 90 right, 180 down ----------
 const dial=S.group({x:395,y:746,s:.88,order:40}),needle=S.group({x:0,y:0,rot:180});
 dial.add(S.paper(G.ellipse(0,0,128),{color:'gold',to:'gold2',lift:26,thick:7}),S.paper(G.ellipse(0,0,110),{color:'cream',to:'#e2d4b4',lift:2,thick:0,rim:-1.4,paint:c=>{c.save();for(let i=0;i<32;i++){c.save();c.rotate(i*Math.PI/16);const m=i%8===0?0:i%4===0?1:2;c.fillStyle=m===0?PAL.navy:m===1?'rgba(20,33,63,.75)':'rgba(20,33,63,.38)';c.fillRect(-(m===0?4:m===1?3:2),-101,m===0?8:m===1?6:4,m===0?26:m===1?18:11);c.restore()}
   for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);const L=i%2?38:62;c.fillStyle='rgba(42,84,160,.20)';c.beginPath();c.moveTo(0,-L);c.lineTo(10,-12);c.lineTo(0,0);c.fill();c.fillStyle='rgba(42,84,160,.38)';c.beginPath();c.moveTo(0,-L);c.lineTo(-10,-12);c.lineTo(0,0);c.fill();c.restore()}c.restore()}}));
 needle.add(S.paper('M0 100 L17 22 L15 0 L-15 0 L-17 22Z',{color:'#8fa0b8',to:'#6d809c',lift:9,thick:3,px:0,py:0,paint:c=>{c.fillStyle='rgba(16,26,52,.26)';c.fillRect(0,-10,40,130)}}),
  S.paper('M0 -166 L20 -26 L16 6 L-16 6 L-20 -26Z',{color:'#ee4a44',to:'#d23a38',lift:12,thick:4,px:0,py:0,paint:c=>{c.fillStyle='rgba(90,8,16,.34)';c.fillRect(0,-190,40,220)}}));
 dial.add(needle,S.paper(G.ellipse(0,0,23),{color:'gold',to:'bronze',lift:8,thick:4}),S.paper(G.ellipse(-3,-4,9),{color:'#ffe9a8',lift:0,thick:0,rim:0}));
 needle.sway({rot:1.4,period:1.9});
 const point=(t,r,d=1,e='spring')=>needle.to(t,{rot:r},d,e);

 // =====================================================================================================
 // THE MAP: beats 1 and 10
 // =====================================================================================================
 const map=S.group({order:0}),MS=.62,MY=1058,MS2=.585,X1=395,X2=625,XP=201,XC=50;
 const crest=[];{const cs=[[-90,0],[XC-80,0],[XP-80,0],[(XP+X1)/2-20,0],[(X1+X2)/2+3,0],[X2+116,0]];for(let x=-120;x<=770;x+=14){let k=0;for(const[c]of cs)k=Math.max(k,Math.exp(-Math.pow((x-c)/26,2)));crest.push([x,MY+20-24*k])}}
 // body of the mandible, ramus and coronoid as one sheet
 map.add(S.paper([[...crest,[790,1046],[806,985],[818,920],[838,850],[862,806],[886,812],[904,856],[950,880],[990,868],[1006,838],[1026,812],[1052,796],[1084,789],[1130,790],[1200,1560],[-160,1560]]],{color:'bone',to:mix('bone','marrow',.35),lift:16,thick:5,paint:c=>{bonePaint(-120,MY+34,1100,1420,230,.9)(c);
  // mandibular canal, faint
  c.strokeStyle='rgba(110,70,34,.28)';c.lineWidth=16;c.lineCap='round';c.beginPath();c.moveTo(-60,1352);c.bezierCurveTo(300,1372,620,1350,900,1130);c.stroke()}}));
 const mapLes=lesionAt(X1+117*MS,MY+326*MS+2,31,4);map.add(mapLes);
 const sock=(shape,x,s,d=7)=>map.add(S.paper([G.offset(G.tf(typeof shape==='string'?G.svg(shape):shape,{x,y:MY,s}),d)[0].map(([a,b])=>[a,Math.max(b,MY+14)])],{color:'pdl',...flat,rough:.6}));
 sock(D.premolar,XC,MS);sock(D.premolar,XP,MS);sock(D.lowerMolar,X1,MS,6);sock(D.lowerMolar,X2,MS2);
 // gum: scallops up between the teeth
 {const top=[],tc=[[XC,56],[XP,56],[X1,92],[X2,86]],pap=[-28,(XP+XC)/2,(XP+X1)/2-21,(X1+X2)/2+3,X2+118];for(let x=-120;x<=812;x+=10){let k=0;for(const p of pap)k=Math.max(k,Math.exp(-Math.pow((x-p)/19,2)));top.push([x,MY-20-66*k-(x>740?(x-740)*.5:0)])}const bot=[];for(let x=812;x>=-120;x-=14)bot.push([x,MY+40+7*Math.sin(x/47)-(x>740?(x-740)*.5:0)]);map.add(S.paper([[...top,...bot]],{color:'gum',to:mix('gum','pulp',.22),lift:10,thick:4}))}
 const mc=vital('premolar',XC,MY,MS),mp=vital('premolar',XP,MY,MS),m2=vital('molar',X2,MY,MS2),m1=treated({x:X1,y:MY,s:MS});map.add(mc,mp,m2,m1);
 // masseter, hung from the zygomatic arch and running down and back to the angle
 const mm=muscle(quad([742,692],[986,682],[856,1296],[1094,1282],30),{n:7,lines:8});map.add(mm);
 map.add(S.paper('M600 520 C636 600 650 660 700 700 C760 742 860 736 960 716 L1160 690 L1160 622 L1000 640 C900 656 830 664 788 640 C752 618 742 570 736 520Z',{color:'bone',to:mix('bone','marrow',.3),lift:20,thick:6,paint:bonePaint(620,540,1160,740,46,.7,9)}));
 map.py=0;map.px=0;

 // ---------- beat 1 ----------
 {const t0=-.6,th=A('b1','hurts'),tc=A('b1','cause'),tm=A('b1','muscle'),tj=A('b1','jaw');
  map.from(t0,{y:'+=120'},1.1,'soft');dial.from(t0,{y:'-=70'},1.1,'soft');
  mapLes.set(-2,{a:0});
  // quiver on the tooth
  needle.set(-2,{rot:-420}).to(-.75,{rot:180},1.5,'soft');for(let t=.95,k=0;t<tc-.4;t+=.42,k++)needle.to(t,{rot:180+(k%2?7:-7)},.36,'sine');S.sfx(.55,'tick',.7);
  // glint along the fillings on "perfect-looking"
  const tp=A('b1','perfect-looking');
  const gl=S.dyn((c,t)=>{const p=(t-tp)/1.05;if(p<=0||p>=1)return;c.save();trace(c,G.svg(D.lowerMolar));c.clip();const y=lerp(-420,460,p),g=c.createLinearGradient(-40,y-120,40,y+120);g.addColorStop(0,'rgba(255,248,214,0)');g.addColorStop(.42,'rgba(255,248,214,.8)');g.addColorStop(.58,'rgba(255,248,214,.8)');g.addColorStop(1,'rgba(255,248,214,0)');c.fillStyle=g;c.fillRect(-260,y-170,520,340);c.restore()});m1.add(gl);
  // two gold sparkles: it does look perfect
  [[X1-112,MY-196,46,.12],[X1+118,MY-150,34,.34],[X1+96,MY+190,30,.62]].forEach(([x,y,q,d])=>{const n=S.paper(G.star(0,0,q*.22,q,4),{x,y,color:'#ffe08a',to:'gold',lift:9,thick:3,order:42});n.from(tp+d,{s:0,rot:-80},.4,'back').sfx(tp+d,'tick',.45);n.sway({rot:9,period:2.2,phase:d});n.exit(th-.02,{s:0,rot:60},.22,'in')});
  throb(m1,th,MS);throb(m1,th+.62,MS);S.sfx(th,'thud',.6);waves(X1,MY-90,[th,th+.6],{r0:70,r1:230,w:11});
  // the needle breaks away and finds the muscle
  point(tc,196,.22,'out');needle.to(tc+.24,{rot:106},tj-tc-.1,'io').to(tj+.16,{rot:111.5},.6,'spring');
  S.sfx(tc+.2,'whoosh',.6);S.sfx(tm,'thud',.8);
  mm.bunch(tm);mm.flush(tm,.6,.3);
  aim([553,808],[838,918],tj+.12,B.b2.t0-.12,{r:44});
  S.cam.to(tc,{s:1.05,x:22,y:0},tm-tc+.9,'sine').to(B.b2.t0-.2,{s:1,x:0,y:0},.8,'io');
 }

 // =====================================================================================================
 // BEAT 2: twenty treated teeth around the dial
 // =====================================================================================================
 const CX=360,CY=966;
 {const t0=B.b2.t0,out=t0-.1;
  map.to(out,{y:900},.6,'in').set(out+.62,{a:0});mm.hot.set(out+.7,{a:0});S.sfx(out,'slide',.7);
  dial.to(out,{x:CX,y:CY,s:1.22},.75,'soft');
  const R=264,ts=A('b2','1'),gone=B.b3.t0-.12,rfPaint=c=>{c.strokeStyle=PAL.orange;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-12,-20);c.quadraticCurveTo(-24,16,-20,52);c.moveTo(12,-20);c.quadraticCurveTo(24,16,20,52);c.stroke();c.fillStyle=PAL.orange;c.beginPath();c.roundRect(-17,-30,34,15,6);c.fill()};
  const tEnd=A('b2','20',0,0)+.1;
  for(let i=0;i<20;i++){const q=i*18*RAD,x=CX+R*Math.sin(q),y=CY-R*Math.cos(q),n=S.paper(D.mini,{x,y,rot:i*18,s:.66,color:'steel',to:'#a9b6c6',lift:9,thick:4,res:1.4,px:0,py:0,order:30,paint:rfPaint});
   n.from(lerp(ts,tEnd,i/19),{s:0,rot:i*18-60},.4,'back');if(i%4===0)S.sfx(lerp(ts,tEnd,i/19),'tick',.4);
   if(i!==5)n.exit(gone+((i*7)%20)*.012,{y:'+=700',rot:i*18+90},.55,'in');else n.hide(B.b3.t0+.1)}
  // the needle sweeps the ring and brakes on one tooth
  const th=A('b2','hurt');point(ts+.1,110+0,.01,'lin');needle.to(ts+.12,{rot:450+14},th-ts-.12,'io').to(th,{rot:450},.55,'spring');
  const rx=CX+R,red=S.paper(D.mini,{x:rx,y:CY,rot:90,s:.66,color:'red',to:'#b9343c',lift:14,thick:4,res:1.6,px:0,py:0,order:31,paint:c=>rfPaint(c)});
  red.show(th).set(th-.01,{s:.4}).to(th,{s:.82},.4,'back');for(let t=th+.7;t<B.b3.t0-.5;t+=.62)red.to(t,{s:.92},.14,'out').to(t+.15,{s:.82},.4,'spring');red.hide(B.b3.t0+.1);S.sfx(th,'pop',.8);
  waves(rx,CY,[th,th+.65,th+1.3],{r0:30,r1:105,w:8,order:32});
  big('5%',872,872,th+.12,B.b3.t0-.25,{size:210});
  label('still hurt,\nany cause',872,1030,th+.35,B.b3.t0-.25,{size:42});
  const cal=K.calendar(S,{x:872,y:1190,s:.36,z:0,label:'0',sub:'MONTHS'});cal.o.order=33;const t6=A('b2','six');cal.from(A('b2','after'),{s:0,rot:-14},.4,'back');cal.page(t6,'6+','MONTHS',.3);cal.exit(B.b3.t0-.25,{a:0,y:'-=30'},.25);
 }

 // =====================================================================================================
 // BEATS 3 and 6: the same ring, opposite answer. Right side = the tooth (gold), left side = no dental source (steel)
 // =====================================================================================================
 // n blocks, one per case; `gold` run clockwise from 12 o'clock, the rest run the other way
 const ring=(n,gold,t0,tGold,dGold,tSteel,dSteel,t1)=>{const dl=360/n,h=dl/2-.62,sh=G.arc(0,0,224,288,-90-h,-90+h),mk=(col,to,lift)=>{const p=S.paper(sh,{color:col,to,lift,thick:3,rough:.5,res:1.2});p.show(1e8);return p},pr={base:mk('#33425f','#2a3853',5),gold:mk('yellow','#e2a838',9),steel:mk('steel','#aebccd',9)};
  const put=(kind,th,order)=>{const m=S.paper(sh,{x:CX,y:CY,rot:th,px:0,py:0,order});m.bake=()=>pr[kind].bake();return m};
  for(let i=0;i<n;i++){const isG=i<gold,k=isG?i:i-gold,th=isG?(k+.5)*dl:-(k+.5)*dl,b=put('base',th,24),ti=t0+((i*13)%n)/n*.4;b.from(ti,{s:.7,a:0},.35,'back');
   const N=isG?gold:n-gold,tt=(isG?tGold:tSteel)+k/N*(isG?dGold:dSteel),c=put(isG?'gold':'steel',th,25);c.show(tt).set(tt-.01,{s:1.13}).to(tt,{s:1},.3,'soft');b.hide(tt+.2);
   c.exit(t1+((i*7)%n)/n*.18,{s:1.5,a:0},.4,'in')}
 };
 const count=(txt,deg,t0,t1,col)=>{const q=deg*RAD,n=S.tag(txt,{x:CX+256*Math.sin(q),y:CY-256*Math.cos(q),size:46,color:'night',ink:col,order:28,r:16});n.from(t0,{s:.4,a:0},.4,'back');n.exit(t1,{a:0},.2);return n};
 // the painful tooth in its own window of bone
 const WX=862,WY=1108,win=S.group({x:WX,y:WY,order:35});let winTooth,winLes;
 {const w=316,h=404,cr=[];for(let x=-w/2;x<=w/2;x+=8)cr.push([x,-6-26*Math.pow(Math.abs(x)/(w/2),3)]);
  win.add(S.paper(G.rrect(-w/2-12,-h/2-12,w+24,h+24,34),{color:'#e9dcc0',to:'#cbb88f',lift:24,thick:6}),S.paper(G.rrect(-w/2,-h/2,w,h,24),{color:'#1a2238',to:'#24365c',lift:0,thick:0,rim:-1}));
  const rc=G.rrect(-w/2,-h/2,w,h,24)[0].filter(p=>p[1]>40).sort((a,b)=>b[0]-a[0]);
  win.add(S.paper([[...cr,...rc]],{color:'bone',to:mix('bone','marrow',.35),lift:5,thick:2,paint:bonePaint(-w/2,20,w/2,h/2,60,.8,12)}));
  winLes=lesionAt(117*.5+2,-18+326*.5+4,29,5);win.add(winLes);winLes.set(-2,{a:0});
  win.add(S.paper([G.offset(G.tf(G.svg(D.lowerMolar),{y:-18,s:.5}),6)[0].map(([a,b])=>[a,Math.max(b,0)])],{color:'pdl',...flat,rough:.5}));
  const gt=[],gb=[];for(let x=-w/2;x<=w/2;x+=8){gt.push([x,-36-34*Math.pow(Math.abs(x)/(w/2),3)]);gb.unshift([x,12+4*Math.sin(x/30)])}win.add(S.paper([[...gt,...gb]],{color:'gum',to:mix('gum','pulp',.2),lift:7,thick:3}));
  winTooth=treated({x:0,y:-18,s:.5});win.add(winTooth)}
 {const t0=B.b3.t0,tr=A('b3','retreat'),tn=A('b3','no'),to=A('b3','over'),end=B.b4.t0-.18;
  // the red tooth from the ring grows into its window
  win.from(t0-.1,{x:CX+264,y:CY,s:.16,rot:40},.75,'soft').sfx(t0-.1,'whoosh',.6);winTooth.hot.set(t0-.2,{a:.75}).to(t0+.6,{a:0},.8,'sine');
  needle.to(t0,{rot:450+22},.7,'spring');
  dial.to(t0,{s:1.16},.5,'io');
  for(const d of[1.15,1.75])throb(winTooth,t0+d,.5);
  // the file darts in and stops short of the crown
  const f=K.file(S,{x:WX+4,y:918,s:.6,rot:5});f.o.order=36;f.from(tr-.28,{y:'-=520',x:'+=70',rot:18},.42,'soft');f.to(tr+.3,{y:'-=26'},.3,'sine').to(tr+.62,{y:'+=26'},.3,'sine').to(tr+.95,{y:'-=26'},.3,'sine').to(tr+1.27,{y:'+=26'},.3,'sine');S.sfx(tr-.25,'slide',.7);f.exit(tn-.35,{y:'-=620',x:'+=60',rot:16},.5,'in');
  ring(78,34,A('b3','Yet'),A('b3','painful'),.7,tn,Math.max(.8,to-tn+.35),end);
  S.sfx(tn,'flip',.6);
  needle.to(tn+.1,{rot:360+258.5+4},1.25,'io').to(tn+1.35,{rot:360+258.5},.6,'spring');
  big('56%',WX,714,to+.05,end,{size:172,color:'steel'});label('of 78 painful cases',WX,826,to+.3,end,{size:36});
  count('44',-101.5,to+.35,end,'steel');count('34',78.5,A('b3','painful')+.6,end,'yellow');
  win.to(end,{x:1500,rot:12},.5,'in').set(end+.55,{a:0});
 }

 // =====================================================================================================
 // BEATS 4 and 5: nineteen people, sorted
 // =====================================================================================================
 const PX=540,PY=950,PR=268;
 {const t0=B.b4.t0,t2=A('b4','two'),tx=A('b4','examined'),t19=A('b4','19'),tp=S.at('b4','patients')+.35,tt=A('b4','treated'),t4=A('b4','4'),t5=B.b5.t0,tr=A('b5','rest'),tj=A('b5','jaw'),tmu=A('b5','muscle'),td=A('b5','next'),end=B.b6.t0-.12;
  dial.to(t0-.1,{x:PX,y:PY,s:1.62},.7,'soft');needle.to(t0+.05,{s:.74},.5,'io');
  // people: dim until a lens passes, then steel, then gold when a source is found
  const people=[...Array(19)].map((_,i)=>{const th=i*360/19,q=th*RAD,x=PX+PR*Math.sin(q),y=PY-PR*Math.cos(q)+4,g=S.group({x,y,s:.29,order:46}),mk=(c,to)=>S.paper(D.person,{color:c,to,lift:9,thick:5,px:0,py:0,res:1});g.o.order=42;g.dim=mk('#5b6e90','#4a5c7e');g.lit=mk('steel','#a9b8ca');g.on=mk('yellow','#e0a338');g.add(g.dim,g.lit,g.on);g.on.show(1e8);g.th=th;
   g.from(t0+.12+((i*8)%19)/19*.6,{s:0,y:'+=30'},.4,'back');return g});
  // two lenses circle the group; each person lights up as the first lens passes
  const T0=tx+.2,D0=Math.max(1.2,tp-T0),lens=(a0,rim,hand,from)=>{const o=S.group({x:PX,y:PY,order:48}),l=S.group({x:0,y:-PR,s:.46});l.add(S.paper(G.rrect(-26,-430,52,250,24),{color:hand,to:mix(hand,'night',.3),lift:18,thick:7}),S.paper(G.ellipse(0,0,150),{color:'#dbe9ff',a:.2,lift:0,thick:0,rim:0,shadow:0}),S.paper(G.add(G.ellipse(0,0,186),G.ellipse(0,0,148)),{color:rim,to:mix(rim,'night',.25),lift:22,thick:8}));o.add(l);o.set(-1,{rot:a0});o.from(t2,{x:from},.6,'soft');o.to(T0,{rot:a0+360},D0,'sine');o.exit(T0+D0+.02,{x:from,a:0},.45,'in');return o};
  lens(270,'gold','#a9701f',-260);lens(90,'sky','#33599c',1340);S.sfx(t2,'whoosh',.6);
  const inv=y=>Math.acos(1-2*clamp(y))/Math.PI; // inverse of the sine ease
  people.forEach(g=>{const d=Math.min(((g.th-270)%360+360)%360,((g.th-90)%360+360)%360),t=T0+D0*inv(d/360);g.lit.show(t).set(t-.01,{s:.8}).to(t,{s:1},.3,'back');g.to(t,{s:.33},.12,'out').to(t+.13,{s:.29},.3,'spring')});
  for(const[tx1,x,c,a]of[['Endodontist',176,'gold',-1],['Orofacial pain',898,'sky',1]]){const n=S.tag(tx1,{x,y:668,size:36,color:c,order:49});n.from(t2+(a>0?.18:.05),{x:x+a*400},.55,'soft');n.exit(tt-.15,{a:0,y:'-=30'},.25)}
  // the needle follows the lens, then gives way to the tooth
  needle.to(T0,{rot:360+258.5+371.5},D0,'sine');needle.to(tt-.05,{s:0},.25,'in');
  const ct=treated({x:PX,y:PY-4,s:.44});ct.o.order=41;ct.from(tt+.1,{s:.02},.5,'back');S.sfx(tt+.1,'pop',.7);throb(ct,tt+.75,.44,1.06);
  // four walk in to the treated tooth
  const four=[0,9,11,17],spot=[[104,-62],[112,46],[-112,46],[-104,-62]];
  const go=(g,t,x,y,s=.28)=>{g.to(t,{x},.6,'io');g.to(t,{y:'-=46'},.26,'out').to(t+.26,{y},.36,'in').to(t+.62,{s:s*1.08},.08,'out').to(t+.7,{s},.25,'spring');g.on.show(t).set(t-.01,{s:.7}).to(t,{s:1},.3,'back')};
  four.forEach((i,k)=>go(people[i],t4-.32+k*.09,PX+spot[k][0],PY+spot[k][1],.25));S.sfx(t4-.2,'tap',.6);
  const n4=big('4',944,876,t4,t5+.5,{size:230}),l4=label('of 19',944,1022,t4+.2,t5+.5,{size:64,weight:700});label('treated\ntooth alone',944,1118,t4+.35,t5+.5,{size:36});
  // beat 5: the rest shift their feet, then go to the muscle or next door
  const seven=[2,3,4,5,6,7,8],three=[13,14,15],left=[1,10,12,16,18];
  // "most of the rest": ten of the fifteen step forward, the other five stay back
  const tmo=A('b5','most');[...seven,...three].forEach((i,k)=>{const g=people[i],q=g.th*RAD,t=tmo+k*.05;g.to(t,{x:'+='+(20*Math.sin(q)),s:.305},.3,'back');g.to(t,{y:'-=26'},.14,'out').to(t+.15,{y:'+='+(26-20*Math.cos(q))},.2,'in')});S.sfx(tmo,'tap',.4);left.forEach(i=>people[i].to(tr,{a:.55},.5,'sine'));
  const bm=muscle(quad([862,664],[1022,656],[884,1192],[1036,1186],16),{n:5,lines:7,o:{order:38}});bm.from(tj-.05,{x:'+=330'},.55,'soft').sfx(tj-.05,'slide',.6);bm.bunch(tmu);bm.flush(tmu,.42,.3);
  needle.set(tj-.1,{rot:1080}).to(tj-.05,{s:1.03},.4,'back');needle.to(tj+.1,{rot:1080+90},.9,'spring');S.sfx(tmu,'thud',.6);
  seven.forEach((i,k)=>go(people[i],tmu+.02+k*.07,k<4?914:988,k<4?736+k*92:782+(k-4)*92,.27));
  const n7=S.text('7',{size:118,color:'yellow',ls:-.04,lift:10,x:952,y:1256,order:60});n7.from(tmu+.5,{s:.4,a:0},.4,'back');
  const bp=vital('premolar',128,840,.62);bp.o.order=38;bp.from(td-.3,{x:'-=330'},.5,'soft').sfx(td-.3,'slide',.6);bp.hot.to(td+.25,{a:.9},.3,'out').to(td+.7,{a:.45},.4,'sine').to(td+1.1,{a:.95},.4,'sine');
  needle.to(td-.12,{rot:1080+270},.95,'spring');S.sfx(td+.1,'thud',.6);
  three.forEach((i,k)=>go(people[i],td+.1+k*.09,66+k*62,1128,.27));
  const n3=S.text('3',{size:118,color:'yellow',ls:-.04,lift:10,x:128,y:1256,order:60});n3.from(td+.5,{s:.4,a:0},.4,'back');
  // clear
  people.forEach((g,i)=>g.exit(end-.06+(i%7)*.015,{s:0},.24,'in'));bm.exit(end,{x:'+=360'},.45,'in');bp.exit(end,{x:'-=360'},.45,'in');for(const n of[n7,n3])n.exit(end,{a:0},.2);ct.exit(end,{s:.02},.3,'in');
 }

 // =====================================================================================================
 // BEAT 6: the ring again, colours the other way round
 // =====================================================================================================
 {const t0=B.b6.t0,to=A('b6','over'),ts=A('b6','signs'),td=A('b6','disease'),end=B.b7.t0-.15;
  dial.to(t0-.05,{x:CX,y:CY,s:1.16},.65,'soft');needle.to(t0,{s:1},.4,'io').to(t0,{rot:1080+258.5},.7,'soft');
  win.set(t0-.06,{a:1,x:1500,y:WY,rot:12}).to(t0+.05,{x:WX,rot:0},.7,'soft');S.sfx(t0,'slide',.6);
  ring(53,30,t0+.05,to,.95,ts-.1,.7,end);S.sfx(to,'flip',.7);
  needle.to(to+.15,{rot:1080+360+102-20},.9,'io').to(ts-.05,{rot:1080+360+106},.6,'spring');
  big('57%',WX,714,to+.3,end,{size:172,color:'yellow'});label('of 53 painful teeth',WX,826,to+.55,end,{size:36});
  count('30',102-34,to+.95,end,'yellow');count('23',-78,ts+.6,end,'steel');
  winLes.set(td-.35,{a:1,s:.1}).to(td-.3,{s:1},.5,'spring');S.sfx(td-.3,'pop',.8);waves(WX+60,WY+149,[td-.2,td+.45],{r0:24,r1:95,w:8,order:37,end:end+.05});throb(winTooth,td-.05,.5);
 }

 // =====================================================================================================
 // BEAT 7: one picture, looked at twice. Film, then a CBCT slice
 // =====================================================================================================
 {const t0=B.b7.t0,FX=362,FY=976,w=604,h=644,O=[0,-326],SC=1.5,tf=A('b7','film'),th=A('b7','healed'),tc=A('b7','CBCT'),tl=A('b7','lesion'),end=B.b8.t0-.3,TIP=[117*SC,326*SC+O[1]];
  const T=d=>G.tf(G.svg(d),{x:O[0],y:O[1],s:SC}),out=T(D.lowerMolar),den=T(D.lowerMolarDentin),pul=T(D.lowerMolarPulp);
  const pic=cb=>c=>{const r=rng(cb?31:21);let g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,cb?'#0b1220':'#22324f');g.addColorStop(.2,cb?'#3b4966':'#5a7099');g.addColorStop(1,cb?'#27334c':'#465c86');c.fillStyle=g;c.fillRect(-w,-h,w*2,h*2);
   // trabecular bone
   {const st=cb?30:27,cols=Math.ceil(w/st)+3,rows=Math.ceil((h/2+290)/st)+2,P2=[...Array(rows)].map((_,j)=>[...Array(cols)].map((_,i)=>[-w/2-st+i*st+(j%2?st/2:0)+(r()-.5)*st*.8,-290+j*st*.92+(r()-.5)*st*.8]));
    for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const p=P2[j][i];g=c.createRadialGradient(p[0]+st*.5,p[1]+st*.5,1,p[0]+st*.5,p[1]+st*.5,st*.62);g.addColorStop(0,`rgba(10,18,40,${(cb?.5:.24)*(.5+r()*.6)})`);g.addColorStop(1,'rgba(10,18,40,0)');c.fillStyle=g;c.fillRect(p[0]-st*.2,p[1]-st*.2,st*1.4,st*1.4)}
    // struts are drawn in four weights, each as a single path so the joints do not light up
    const W4=[[],[],[],[]];for(let j=0;j<rows-1;j++)for(let i=1;i<cols-1;i++){const p=P2[j][i];for(const q of[P2[j][i+1],P2[j+1][i],P2[j+1][i+(j%2?1:-1)]])if(q&&r()>.24)W4[Math.floor(r()*4)].push([p,[(p[0]+q[0])/2+(r()-.5)*12,(p[1]+q[1])/2+(r()-.5)*12],q])}
    c.save();c.lineCap='round';c.filter=`blur(${cb?.9:1.5}px)`;W4.forEach((L,k)=>{c.strokeStyle=`rgba(200,216,242,${(cb?[.16,.24,.32,.4]:[.1,.15,.2,.25])[k]})`;c.lineWidth=(cb?[3,4,3,5]:[4,5,4,6])[k];c.beginPath();for(const[p,m,q]of L){c.moveTo(...p);c.quadraticCurveTo(...m,...q)}c.stroke()});c.restore()}
   // soft tissue above the crest
   c.fillStyle=cb?'#0b1220':'#1d2a45';c.beginPath();c.moveTo(-w,-h);c.lineTo(w,-h);c.lineTo(w,-300);c.quadraticCurveTo(200,-262,150,-262);c.lineTo(-150,-262);c.quadraticCurveTo(-200,-262,-w,-300);c.fill();
   if(cb){const[x,y]=[TIP[0]+3,TIP[1]+20];g=c.createRadialGradient(x,y,8,x,y,56);g.addColorStop(0,'#050a16');g.addColorStop(.7,'#0a1222');g.addColorStop(.86,'rgba(14,24,44,.75)');g.addColorStop(1,'rgba(14,24,44,0)');c.fillStyle=g;fill(c,G.blob(x,y,58,52,{seed:9,amp:.14}),g)}
   // lamina dura, ligament space, root, canal filling
   fill(c,G.offset(out,13),cb?'#93a4c2':'#b7c6de',cb?.7:.85);if(cb){const[x,y]=[TIP[0]+3,TIP[1]+22];fill(c,G.blob(x,y,45,41,{seed:9,amp:.14}),'#060b18')}
   fill(c,G.offset(out,8),cb?'#0c1426':'#1b2947');g=c.createLinearGradient(-260,0,260,0);const lo=cb?'#8f9db4':'#93a7c8',hi=cb?'#c9d2df':'#c4d2e8';for(const[o,q]of[[0,lo],[.22,hi],[.42,lo],[.58,lo],[.8,hi],[1,lo]])g.addColorStop(o,q);fill(c,out,g);fill(c,den,cb?'#dfe5ee':'#d8e2f1',.38);
   fill(c,G.offset(pul,3),cb?'#5d6c88':'#8397ba',.7);fill(c,pul,'#fffdf5');
   if(cb){c.save();c.globalAlpha=.1;c.strokeStyle='#fff';c.lineWidth=3;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(-w/2,-40+k*62);c.lineTo(w/2,-70+k*62);c.stroke()}c.restore();c.strokeStyle='rgba(143,179,230,.55)';c.lineWidth=2;c.setLineDash([14,10]);c.beginPath();c.moveTo(-w/2,TIP[1]+22);c.lineTo(w/2,TIP[1]+22);c.moveTo(TIP[0]+3,-h/2);c.lineTo(TIP[0]+3,h/2);c.stroke();c.setLineDash([])}
   else{g=c.createRadialGradient(-80,-120,80,0,0,520);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(8,14,32,.42)');c.fillStyle=g;c.fillRect(-w,-h,w*2,h*2)}};
  // the bone window flips over into the film
  win.to(t0-.12,{x:FX,y:FY,s:1.45,flip:88},.4,'in').set(t0+.29,{a:0});
  const card=S.group({x:FX,y:FY,order:34}),frame=S.paper(G.rrect(-w/2-20,-h/2-20,w+40,h+40,34),{color:'pale',to:'#a9bfe0',lift:26,thick:6}),ct=S.paper(G.rrect(-w/2,-h/2,w,h,20),{color:'#27334c',lift:0,thick:0,rim:-1,lit:.2,tex:.25,rough:0,paint:pic(true)}),film=S.paper(G.rrect(-w/2,-h/2,w,h,20),{color:'#465c86',lift:0,thick:0,rim:-1,lit:.3,tex:.35,rough:0,dir:'left',paint:pic(false)});
  card.add(frame,ct,film);card.from(t0+.28,{flip:-88,s:.86},.4,'out').sfx(t0+.2,'flip',.8);
  // scan bar turns the film into the slice, right after "CBCT"
  const scan=1.0,bar=S.group({x:-w/2-10,y:0});bar.add(S.glow({x:0,y:0,r:210,color:'sky',a:.55}),S.paper(G.rrect(-9,-h/2-34,18,h+68,9),{color:'#dcebff',to:'sky',lift:14,thick:3}));card.add(bar);bar.show(tc);bar.to(tc,{x:w/2+10},scan,'io').exit(tc+scan,{a:0},.2);film.to(tc,{wipe:0},scan,'io');S.sfx(tc,'whoosh',.7);
  const tag=(txt,c,a,b)=>{const n=S.tag(txt,{x:FX-w/2+22,y:FY-h/2+48,size:42,color:c,align:'left',order:39});n.from(a,{s:.5,a:0},.35,'back');n.exit(b,{a:0},.2);return n};
  tag('Film','cream',Math.max(t0+.6,tf),tc+.12);tag('CBCT','sky',tc+.3,end);
  // the same ring stays on the same root tip: clean on film, a lesion on the slice
  const lx=FX+TIP[0]+3,ly=FY+TIP[1]+20,rg=S.paper(G.add(G.ellipse(0,0,83),G.ellipse(0,0,73)),{x:lx,y:ly,color:'gold',lift:10,thick:3,rough:.4,order:39});rg.from(th-.1,{s:1.7,a:0},.4,'soft').sfx(th-.1,'tick',.7);rg.to(tl,{s:1.16},.14,'out').to(tl+.15,{s:1},.5,'spring');rg.exit(end,{a:0},.2);
  waves(lx,ly,[tl],{r0:80,r1:150,w:8,order:38.5,end});
  // the compass drifts, then snaps to it
  const dx=884,dy=742;dial.to(t0-.05,{x:dx,y:dy,s:.82},.65,'soft');const an=1800+Math.atan2(lx-dx,-(ly-dy))/RAD-360*0;
  const base=needle.get('rot',t0+.0);needle.to(t0,{rot:1700},.8,'io').to(t0+.85,{rot:1770},.8,'sine').to(t0+1.7,{rot:1690},Math.max(.5,tc-t0-1.6),'sine').to(tc+.2,{rot:1745},.9,'sine');
  const aa=((Math.atan2(lx-dx,-(ly-dy))/RAD)+360)%360,fin=1440+aa;needle.to(tl-.12,{rot:fin},.6,'spring');S.sfx(tl,'thud',.7);
  const u=[Math.sin(aa*RAD),-Math.cos(aa*RAD)];aim([dx+u[0]*150,dy+u[1]*150],[lx,ly],tl+.05,end,{r:83,order:39});
  // 5 of 8, as eight teeth
  const t5=tl-.35;big('5 of 8',884,962,t5,end,{size:112});label('healed on film,\nCBCT finding',884,1062,t5+.2,end,{size:35});
  for(let i=0;i<8;i++){const x=884+(i%4-1.5)*78,y=1160+Math.floor(i/4)*94,n=S.paper(D.mini,{x,y,s:.62,color:i<5?'yellow':'steel',to:i<5?'#dda030':'#a9b6c6',lift:8,thick:4,res:1.3,px:0,py:0,order:36});n.from(t5+.12+i*.05,{s:0,rot:-40},.35,'back');n.exit(end,{a:0},.2)}
  card.exit(end,{y:'+=900',rot:-7},.42,'in');S.cam.to(tl-.2,{s:1.03,x:-8,y:10},1.2,'sine').to(end,{s:1,x:0,y:0},.7,'io');
 }

 // =====================================================================================================
 // BEAT 8: tap the tooth, then pull back to the whole face and press the muscles
 // =====================================================================================================
 {const t0=B.b8.t0,tpz=A('b8','percussion',0,.05),tw=A('b8',"won't"),tIf=A('b8','If'),tpr=A('b8','pressing'),tma=A('b8','masseter'),tte=A('b8','temporalis'),trp=A('b8','reproduces'),tpa=A('b8','pain'),tsu=A('b8','suspect'),end=B.b9.t0-.15;
  const CR=1100,TS=.125,TX=352,TYf=CR-30*TS,Z=3.1,zx=430-Z*TX,zy=1130-Z*TYf,face=S.group({x:zx,y:zy,s:Z,order:10,px:0,py:0});
  const skin='#dfa47c',skin2='#b97a58';
  const add=(sh,o)=>{const n=S.paper(sh,{lift:8,thick:3,...o});face.add(n);return n};
  // head and neck, looking left
  const head=G.smooth([[520,372],[380,400],[282,486],[232,592],[208,690],[204,762],[196,812],[214,852],[204,892],[172,944],[132,988],[136,1012],[178,1024],[196,1034],[186,1050],[166,1070],[176,1090],[198,1098],[180,1110],[176,1132],[204,1156],[190,1186],[186,1228],[212,1274],[272,1296],[350,1296],[412,1304],[446,1360],[448,1480],[452,1640],[930,1640],[920,1420],[912,1250],[948,1120],[1004,980],[1022,800],[984,610],[890,470],[720,384]]);
  add(head,{color:skin,to:skin2,lift:30,thick:8,res:1});
  add(G.smooth([[520,350],[372,384],[286,470],[262,548],[330,574],[420,590],[520,640],[600,730],[640,820],[660,890],[700,860],[770,880],[800,960],[790,1050],[830,1150],[930,1190],[1000,1030],[1044,800],[1000,590],[900,440],[720,356]]),{color:'#3a2c30',to:'#1f1a26',lift:10,thick:5,res:1,paint:c=>{const r=rng(4);c.lineCap='round';for(let i=0;i<130;i++){const a=r()*2.1-.3,R=300+r()*260;c.strokeStyle=r()>.5?'rgba(255,220,190,.09)':'rgba(0,0,0,.2)';c.lineWidth=3+r()*4;c.beginPath();c.arc(560,900,R,-Math.PI/2+a,-Math.PI/2+a+.2+r()*.35);c.stroke()}}});
  // eye, brow, nostril, lips
  const brow=add('M214 806 C240 780 290 776 334 798 C300 794 252 800 222 824Z',{color:'#3a2c30',lift:4,thick:2,res:1.6});
  add('M232 874 C254 852 292 852 318 876 C292 892 258 894 232 874Z',{color:'#c98a66',lift:2,thick:0,rim:-.6,res:1.6});
  add('M228 872 C254 892 294 894 322 874 C300 906 252 908 228 872Z',{color:'#3a2c30',lift:2,thick:0,rim:0,res:1.6});
  add('M168 1002 C180 990 198 992 202 1006 C194 1012 178 1014 168 1002Z',{color:'#7d4632',...flat,res:1.6});
  add('M197 1036 C186 1046 162 1062 166 1072 C172 1086 204 1088 262 1096 C240 1064 214 1044 197 1036Z',{color:'#c0605a',lift:3,thick:2,res:1.8});
  add('M262 1096 C214 1094 190 1096 182 1106 C172 1122 178 1134 190 1138 C218 1136 242 1118 262 1096Z',{color:'#cf726a',lift:3,thick:2,res:1.8});
  // ear
  add(G.smooth([[668,862],[694,836],[738,838],[766,876],[764,930],[742,976],[720,1018],[692,1026],[676,996],[664,946]]),{color:mix(skin,skin2,.25),to:skin2,lift:9,thick:4,res:1.2,paint:c=>{c.strokeStyle='rgba(110,54,34,.55)';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(690,880);c.bezierCurveTo(716,852,748,876,744,924);c.bezierCurveTo(740,956,722,972,712,990);c.stroke();c.lineWidth=12;c.beginPath();c.moveTo(690,934);c.quadraticCurveTo(712,926,712,952);c.stroke()}});
  // mandible: body, angle, ramus, coronoid and condyle
  const mand=[...G.smooth([[214,1106],[206,1140],[204,1190],[216,1240],[262,1256],[350,1246],[452,1222],[548,1192],[602,1140],[626,1050],[646,970],[656,926],[640,904],[614,908],[606,944],[578,976],[550,966],[528,924],[506,922],[494,966],[488,1030],[470,1084]],false)[0]];const cr2=[];for(let x=462;x>=216;x-=6)cr2.push([x,CR+3-4*Math.abs(Math.sin((x-216)/14))]);
  add([[...mand,...cr2]],{color:'bone',to:mix('bone','marrow',.35),lift:7,thick:3,res:2,paint:bonePaint(200,CR+6,640,1260,150,.42,15)});
  const fsock=(d,x,s)=>add([G.offset(G.tf(G.svg(d),{x,y:TYf,s}),1.6)[0].map(([a,b])=>[a,Math.max(b,CR)])],{color:'pdl',...flat,rough:.2,res:2.6});
  const row=[[D.incisor,226,.105,'incisor'],[D.incisor,250,.115,'incisor'],[D.premolar,277,TS],[D.premolar,309,TS],[D.lowerMolar,TX,TS],[D.lowerMolar,403,TS*.96]];row.forEach(([d,x,s])=>fsock(d,x,s));
  {const a=[],b=[],pp=[212,238,263,293,326,379,430,470];for(let x=206;x<=474;x+=3){let k=0;for(const p of pp)k=Math.max(k,Math.exp(-Math.pow((x-p)/4.6,2)));a.push([x,CR-7-11*k]);b.unshift([x,CR+8+1.5*Math.sin(x/9)])}add([[...a,...b]],{color:'gum',to:mix('gum','pulp',.22),lift:3,thick:1,rough:.4,res:3})}
  let ft;row.forEach(([d,x,s,k])=>{let t;if(x===TX){t=ft=treated({x,y:TYf,s})}else if(k){t=K.tooth(S,{kind:'incisor',x,y:TYf,s})}else t=vital(d===D.premolar?'premolar':'molar',x,TYf,s);face.add(t);const low=n=>{n.k.lift=undefined;delete n.k.lift;if(n.o)n.k.lift=[{t:-1e9,d:0,a:Math.min(4,n.o.lift??4),b:Math.min(4,n.o.lift??4),e:E.lin}];(n.kids||[]).forEach(low)};low(t)});
  // temporalis fan, down to the coronoid
  const temp=muscle((u,v)=>{const a=lerp(-172,-28,u)*RAD,ox=560+215*Math.cos(a)*1.02,oy=842+236*Math.sin(a),ix=lerp(490,540,u),iy=950;const k=Math.pow(v,.86);return[lerp(ox,ix,k)+Math.sin(Math.PI*v)*(u-.5)*46,lerp(oy,iy,k)]},{n:9,lines:6,lw:2,res:1.3,tend:[.07,.2],taper:.02});face.add(temp);
  // masseter
  const ms=muscle(quad([436,926],[586,912],[498,1196],[622,1160],15),{n:5,lines:8,lw:1.6,res:2});face.add(ms);
  // zygomatic arch over both
  add('M330 900 C352 884 384 884 410 898 C470 908 560 900 664 884 L668 914 C570 938 480 944 420 940 C384 948 346 944 330 900Z',{color:'bone',to:mix('bone','marrow',.3),lift:8,thick:3,res:2,paint:bonePaint(330,890,668,944,40,.4,8)});

  // enter close up; the compass rides on the cheek above the treated molar, exactly as on the opening map
  const D1=[TX,970],ds=.57;face.from(t0-.08,{y:'+=950'},.52,'soft');S.sfx(t0-.08,'slide',.6);
  dial.to(t0-.1,{x:zx+Z*D1[0],y:zy+Z*D1[1],s:1.24},.6,'soft');
  const zt=tIf-.05,zd=Math.max(.7,Math.min(1.05,tma-tIf-.05));face.to(zt,{x:0,y:0,s:1},zd,'io');dial.to(zt,{x:D1[0],y:D1[1],s:ds},zd,'io');S.sfx(zt,'whoosh',.7);
  // percussion: the end of a mirror handle taps the crown twice, and the needle can't decide
  const rod=S.group({x:408,y:1012,rot:-54,order:44});rod.add(S.paper(G.rrect(-13,-400,26,400,13),{color:'#dfe7f1',to:'#93a6c0',lift:16,thick:5,paint:c=>{c.fillStyle='rgba(40,60,100,.3)';for(let k=0;k<9;k++)c.fillRect(-13,-300+k*16,26,5)}}));
  const back={x:'-=66',y:'-=48'},fwd={x:'+=66',y:'+=48'};rod.from(Math.max(t0+.12,tpz-.05),{x:'-=380',y:'-=276'},.3,'out');const hits=[Math.max(t0+.5,tpz+.46),Math.max(t0+.5,tpz+.46)+.46];rod.to(hits[0]-.02,back,.2,'out').to(hits[0]+.22,fwd,.22,'in').to(hits[1]+.02,back,.24,'out');rod.exit(hits[1]+.3,{x:'-=460',y:'-=330'},.4,'in');
  for(const h of hits){S.sfx(h,'tap',1);ft.to(h,{y:'+=2.4'},.06,'out').to(h+.07,{y:'-=2.4'},.35,'spring')}
  waves(430,1040,hits,{r0:16,r1:110,w:7,d:.5,col:'255,240,205',order:44});
  const n0=1800+0;needle.to(t0-.05,{rot:1800-180+0},.3,'io');// down, at the tooth
  const c0=1620;hits.forEach((h,k)=>needle.to(h,{rot:c0+(k?-34:34)},.16,'out').to(h+.18,{rot:c0+(k?22:-22)},.2,'sine'));needle.to(tw,{rot:c0+58},.34,'sine').to(tw+.36,{rot:c0-52},.4,'sine').to(tw+.78,{rot:c0+88},.55,'sine');needle.to(zt+.1,{rot:c0+66},zd,'sine');

  // gloved hand: fingertips at 0,0
  const hand=S.group({x:1240,y:1380,rot:24,order:43}),gl='#4a86d8',gl2='#2f62b4',hp=(sh,o)=>hand.add(S.paper(sh,{color:gl,to:gl2,lift:14,thick:5,...o}));
  hp(G.smooth([[330,-92],[430,-84],[700,-104],[700,150],[430,120],[340,132],[230,128],[176,84],[168,-20],[190,-70],[250,-94]]),{lift:22});
  hp(G.rrect(420,-100,34,232,14),{color:'#6fa3e8',to:gl2,lift:5});
  hp(G.rrect(150,64,150,58,29),{lift:9});hp(G.rrect(136,28,160,56,28),{lift:9});
  hp(G.smooth([[0,22],[8,0],[36,-6],[130,-14],[250,-34],[262,28],[140,40],[36,48],[8,44]]),{lift:12});
  hp(G.smooth([[8,-34],[16,-56],[44,-62],[140,-78],[270,-92],[280,-28],[146,-22],[44,-10],[16,-14]]),{lift:12});
  const M1=[548,1046],T1=[590,752];hand.from(tpr-.05,{x:'+=160',y:'+=160'},.01,'lin');hand.to(tpr,{x:M1[0]+44,y:M1[1]+16},Math.max(.45,tma-tpr-.05),'soft');
  const press=(t,g,at)=>{hand.to(t,{x:at[0],y:at[1],s:.96},.16,'out');g.to(t,{sx:.95,sy:.975},.16,'out').to(t+.24,{sx:1,sy:1},.6,'spring');g.flush(t,.62,.25);S.sfx(t,'thud',.6)};
  press(tma+.05,ms,M1);waves(M1[0]-10,M1[1],[tma+.05],{r0:30,r1:120,w:8});
  hand.to(tte-.24,{x:T1[0]+34,y:T1[1]+14,s:1},.3,'io');ms.flush(tte-.2,.25,.3);press(tte+.1,temp,T1);waves(T1[0]-10,T1[1],[tte+.1],{r0:30,r1:130,w:8});
  hand.to(trp-.24,{x:M1[0]+34,y:M1[1]+14,s:1},.3,'io');temp.flush(trp-.2,.22,.3);press(trp+.1,ms,M1);
  // referral: red beads run from the muscle to the treated tooth, which lights up
  const a0=[506,1100],b0=[TX+16,CR+52];S.dyn((c,t)=>{if(t<trp+.1||t>end)return;for(let k=0;k<6;k++){const p=((t-trp-.1)*1.1-k*.2);if(p<=0)continue;const q=p%1.2;if(q>1)continue;const x=lerp(a0[0],b0[0],q),y=lerp(a0[1],b0[1],q)+58*Math.sin(Math.PI*q),r=6*Math.sin(Math.PI*clamp(q,.06,.94))+5;c.fillStyle='rgba(120,8,14,.55)';c.beginPath();c.arc(x+1,y+3,r+2,0,7);c.fill();c.fillStyle='#ff4a3c';c.beginPath();c.arc(x,y,r,0,7);c.fill()}},{order:41});
  ft.hot.to(trp+.75,{a:.7},.3,'out').to(tpa+.35,{a:.35},.4,'sine').to(tpa+.8,{a:.65},.4,'sine');waves(TX,CR,[tpa-.05,tpa+.55],{r0:26,r1:96,w:7});brow.to(tpa-.1,{rot:-9,y:'+=8'},.25,'out');
  needle.to(tsu,{rot:1440+113+8},.42,'io').to(tsu+.42,{rot:1440+113},.5,'spring');S.sfx(tsu+.3,'thud',.7);ms.bunch(tsu+.38);ms.flush(tsu+.35,.7,.25);
  hand.exit(end-.1,{x:'+=600',y:'+=420'},.4,'in');face.exit(end,{y:'+=1000',rot:3},.5,'in');
 }

 // =====================================================================================================
 // BEAT 9: small studies, and an empty comparison
 // =====================================================================================================
 {const t0=B.b9.t0,ts=A('b9','small'),tn=A('b9','none'),tr=A('b9','retreatment'),tw=A('b9','waiting'),end=B.b10.t0-.22;
  [['78','cases'],['19','patients'],['53','teeth'],['8','teeth']].forEach(([n,l],i)=>{const x=168+i*248,g=S.paper(G.rrect(-108,-118,216,236,20),{x,y:930,color:'cream',to:'#e3d6b6',lift:20,thick:5,px:0,py:0,order:30,rot:[-3,2,-2,3][i],paint:c=>{c.fillStyle=PAL.blue;c.fillRect(-140,-130,280,38);c.textAlign='center';c.fillStyle=PAL.navy;c.font='104px Int700';c.fillText(n,0,40);c.font='38px Int600';c.fillText(l,0,90)}});
   g.from(t0+.02+i*.13,{y:'+=560',rot:18},.55,'soft').sfx(t0+.02+i*.13,'slide',.35);g.to(ts,{s:.66,y:700},.55,'back');g.exit(end+i*.03,{y:'-=60',a:0},.25);
   // none of the four made the comparison
   const no=S.paper(D.cross,{x:x+70,y:782,s:.23,color:'red',to:'#b9343c',lift:10,thick:5,res:1,order:34});no.from(tn+.05+i*.1,{s:0,rot:-60},.35,'back').sfx(tn+.05+i*.1,'tick',.4);no.exit(end+i*.03,{y:'-=60',a:0},.25)});
  dial.to(t0-.12,{x:540,y:1210,s:.7},.6,'soft').to(ts+.05,{y:1090,s:.98},.6,'soft');needle.to(t0,{rot:1440},.8,'io');
  const block=(x,t)=>{const w=300,h=250,g=S.group({x,y:1244,order:28}),d=S.dyn((c,t)=>{c.setLineDash([22,16]);c.lineWidth=7;c.lineCap='round';c.strokeStyle='rgba(8,12,28,.5)';c.beginPath();c.roundRect(-w/2,-h+4,w,h,18);c.stroke();c.strokeStyle=PAL.cream;c.beginPath();c.roundRect(-w/2,-h,w,h,18);c.stroke();c.setLineDash([])});g.add(d);g.from(t,{y:'-=420',a:0},.5,'bounce').sfx(t+.18,'tap',.6);g.exit(end,{a:0},.25);return g};
  const tte=A('b9','tested');block(198,tte-.05);block(882,tte+.12);
  const tg=(s,x,t)=>{const n=S.tag(s,{x,y:1284,size:40,color:'cream',order:32});n.from(t,{s:.5,a:0},.35,'back');n.exit(end,{a:0},.25)};tg('Retreat',198,tr+.15);tg('Wait',882,tw+.12);
  const f=K.file(S,{x:322,y:966,s:.46,rot:-89});f.o.order=33;f.from(tr-.05,{x:'-=460',y:'-=60'},.5,'soft').sfx(tr-.05,'slide',.5);f.exit(end,{a:0},.25);
  const cl=K.calendar(S,{x:882,y:900,s:.33,label:'?',sub:'MONTHS'});cl.o.order=33;cl.from(tw-.1,{x:'+=420'},.5,'soft').sfx(tw-.1,'slide',.5);cl.exit(end,{a:0},.25);
  // the needle swings from one to the other and never settles
  needle.to(tn,{rot:1440-90},.5,'io');let t=tn+.5,k=0;for(;t<end-.1;k++){const d=.62+k*.08;needle.to(t,{rot:1440+(k%2?-90:90)*(1-k*.05)},d,'sine');t+=d}
 }

 // =====================================================================================================
 // BEAT 10: back on the map. Check every suspect, then let the findings point
 // =====================================================================================================
 {const t0=B.b10.t0,tn=A('b10','neighbors'),tm=A('b10','muscles'),tr=A('b10','Retreat'),tf=A('b10','findings'),tp=A('b10','point'),tt=A('b10','tooth');
  map.set(t0-.02,{a:1,y:900}).to(t0,{y:0},.62,'soft');S.sfx(t0,'slide',.6);dial.to(t0+.02,{x:395,y:746,s:.88},.6,'soft');
  needle.to(t0-.15,{rot:1440},.4,'io');mm.hot.set(t0-.1,{a:0});
  const nod=(g,t,s)=>g.to(t,{s:s*1.07,rot:-3},.14,'out').to(t+.15,{s,rot:0},.5,'spring');
  const tick=(x,y,t,k=1)=>{const g=S.group({x,y,s:k,order:42});g.add(S.paper(G.ellipse(0,0,36),{color:'green',to:'#4fa65c',lift:12,thick:4}),S.paper(G.tf(G.svg(D.check),{s:.19,y:3}),{color:'white',...flat}));g.from(t,{s:0,rot:-50},.4,'back').sfx(t,'tick',.7);return g};
  needle.to(tn-.1,{rot:1440-138},.4,'soft');nod(mp,tn+.14,MS);tick(XP,985,tn+.16);
  const tn2=Math.max(tn+.5,Math.min(tn+.62,tm-.45));needle.to(tn2-.12,{rot:1440+133},.42,'soft');nod(m2,tn2+.14,MS2);tick(X2+1,985,tn2+.16);
  needle.to(tm-.05,{rot:1440+110},.45,'soft');mm.bunch(tm+.15);mm.flush(tm+.1,.35,.25);tick(914,935,tm+.22,1.2);mm.flush(tm+.9,0,.6);
  // the file waits above the tooth
  const f=K.file(S,{x:322,y:858,s:.52,rot:-44});f.o.order=39;f.from(tr-.1,{x:'-=330',y:'-=330'},.55,'soft').sfx(tr-.1,'slide',.6);
  // the finding shows at one root tip
  mapLes.set(tf-.12,{a:1,s:.1}).to(tf-.08,{s:1},.55,'spring');S.sfx(tf-.05,'pop',.8);const lx=X1+117*MS,ly=MY+326*MS+2;
  waves(lx,ly,[tf,tf+.7],{r0:26,r1:100,w:8});
  const rg=S.paper(G.add(G.ellipse(0,0,56),G.ellipse(0,0,48)),{x:lx,y:ly,color:'gold',lift:10,thick:3,rough:.4,order:43});rg.from(tf+.12,{s:1.8,a:0},.4,'soft');
  needle.to(tr,{rot:1440+142},.4,'sine').to(tr+.42,{rot:1440+118},.45,'sine');needle.to(tp-.1,{rot:1440+186},.32,'io').to(tp+.22,{rot:1440+180},.6,'spring');S.sfx(tp+.1,'thud',.8);
  throb(m1,tp+.2,MS,1.03);
  f.to(tt,{x:'+=17',y:'+=19'},.35,'back').sfx(tt+.2,'tap',.8);f.sway({rot:.6,period:4});
  S.cam.to(tr,{s:1.04,x:-22,y:-4},S.dur-tr-.3,'sine');
 }

 S.coverAt=B.b2.t0-.35;S.coverCam={s:1.08,x:-10,y:50};
};
